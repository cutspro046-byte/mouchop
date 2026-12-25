import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'mouchap-data')
  : path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'mouchap-data.json');

interface AdminHashRecord {
  email: string;
  salt: string;
  hash: string;
}

interface StoredOrder {
  id: string;
  customerName: string;
  phone: string;
  city: string;
  address?: string;
  items: unknown[];
  total: number;
  currency: string;
  createdAt: string;
}

interface StoredMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

interface PersistedData {
  admin: AdminHashRecord | null;
  config: Record<string, unknown> | null;
  orders: StoredOrder[];
  messages: StoredMessage[];
}

function loadPersistedData(): PersistedData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      return {
        admin:
          parsed?.admin &&
          typeof parsed.admin.email === 'string' &&
          typeof parsed.admin.salt === 'string' &&
          typeof parsed.admin.hash === 'string'
            ? parsed.admin
            : null,
        config: parsed?.config && typeof parsed.config === 'object' ? parsed.config : null,
        orders: Array.isArray(parsed?.orders) ? parsed.orders : [],
        messages: Array.isArray(parsed?.messages) ? parsed.messages : [],
      };
    }
  } catch {
    // Fall back to empty state cleanly if file is unreadable
  }
  return { admin: null, config: null, orders: [], messages: [] };
}

function savePersistedData(data: PersistedData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

const store: PersistedData = loadPersistedData();

// Session tokens kept strictly in server memory (Bearer auth — no cookies or localStorage tokens)
interface SessionEntry {
  email: string;
  expiresAt: number;
}
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessions = new Map<string, SessionEntry>();

// Simple in-memory rate limit for login/setup attempts per IP
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const attemptLog = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = attemptLog.get(ip);
  if (!entry || now > entry.resetAt) {
    attemptLog.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return true;
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPasswordHash(password: string, record: AdminHashRecord): boolean {
  const derived = crypto.scryptSync(password, record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const envEmail = process.env.ADMIN_EMAIL?.trim() || '';
  const envPassword = process.env.ADMIN_PASSWORD || '';
  if (envEmail && envPassword) {
    return { email: normalizeEmail(envEmail), password: envPassword };
  }
  return null;
}

function issueSession(email: string): string {
  const token = crypto.randomBytes(32).toString('base64url');
  sessions.set(token, { email, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

function getAuthenticatedSession(req: Request): SessionEntry | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const entry = sessions.get(token);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return entry;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = getAuthenticatedSession(req);
  if (!session) {
    res.status(401).json({ error: 'Accès non autorisé.' });
    return;
  }
  next();
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));

// --- Admin Auth Routes ---

app.get('/api/admin/status', (req: Request, res: Response) => {
  const envCreds = getEnvAdminCredentials();
  const configured = Boolean(envCreds || store.admin);
  const session = getAuthenticatedSession(req);
  res.json({
    configured,
    source: envCreds ? 'env' : store.admin ? 'claimed' : 'none',
    authenticated: Boolean(session),
    email: session?.email || null,
  });
});

app.post('/api/admin/setup', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Trop de tentatives. Réessayez plus tard.' });
    return;
  }

  // Never allow setup if env credentials or claimed hash already exist
  if (getEnvAdminCredentials() || store.admin) {
    res.status(409).json({ error: 'Le compte administrateur est déjà configuré.' });
    return;
  }

  const email = normalizeEmail(typeof req.body?.email === 'string' ? req.body.email : '');
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Adresse Gmail / Email invalide.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  store.admin = { email, salt, hash };
  savePersistedData(store);

  const token = issueSession(email);
  res.status(201).json({ token, email });
});

app.post('/api/admin/login', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
    return;
  }

  const email = normalizeEmail(typeof req.body?.email === 'string' ? req.body.email : '');
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Veuillez saisir votre Gmail et mot de passe.' });
    return;
  }

  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    // Configured environment secrets always override any claimed hash
    const emailOk = safeEqualText(email, envCreds.email);
    const passOk = safeEqualText(password, envCreds.password);
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Gmail ou mot de passe incorrect.' });
      return;
    }
    const token = issueSession(envCreds.email);
    res.json({ token, email: envCreds.email });
    return;
  }

  if (!store.admin) {
    res.status(403).json({ error: 'Compte administrateur non configuré.' });
    return;
  }

  const emailOk = safeEqualText(email, store.admin.email);
  const passOk = verifyPasswordHash(password, store.admin);
  if (!emailOk || !passOk) {
    res.status(401).json({ error: 'Gmail ou mot de passe incorrect.' });
    return;
  }

  const token = issueSession(store.admin.email);
  res.json({ token, email: store.admin.email });
});

app.post('/api/admin/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

// --- Site Config Routes ---

app.get('/api/config', (_req: Request, res: Response) => {
  res.json({ config: store.config });
});

app.put('/api/config', requireAdmin, (req: Request, res: Response) => {
  const incoming = req.body?.config;
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    res.status(400).json({ error: 'Configuration invalide.' });
    return;
  }
  store.config = incoming as Record<string, unknown>;
  savePersistedData(store);
  res.json({ ok: true, config: store.config });
});

app.delete('/api/config', requireAdmin, (_req: Request, res: Response) => {
  store.config = null;
  savePersistedData(store);
  res.json({ ok: true });
});

// --- Orders Routes ---

app.post('/api/orders', (req: Request, res: Response) => {
  const body = req.body;
  const customerName = sanitizeString(body?.customerName, 120);
  const phone = sanitizeString(body?.phone, 40);
  const city = sanitizeString(body?.city, 80);
  const address = sanitizeString(body?.address, 260);
  const currency = sanitizeString(body?.currency, 8) || 'MAD';
  const items = Array.isArray(body?.items) ? body.items.slice(0, 30) : [];
  const totalNum = Number(body?.total);
  const total = Number.isFinite(totalNum) && totalNum >= 0 ? Number(totalNum.toFixed(2)) : 0;

  if (customerName.length < 2 || phone.length < 6 || city.length < 2 || address.length < 5) {
    res.status(400).json({ error: 'Informations de commande incomplètes.' });
    return;
  }

  const id =
    typeof body?.id === 'string' && /^MCH-\d{4,6}$/.test(body.id)
      ? body.id
      : `MCH-${Math.floor(1000 + Math.random() * 9000)}`;

  const order: StoredOrder = {
    id,
    customerName,
    phone,
    city,
    address,
    items,
    total,
    currency,
    createdAt: new Date().toISOString(),
  };

  store.orders.unshift(order);
  savePersistedData(store);
  res.status(201).json({ order: { id: order.id, createdAt: order.createdAt } });
});

app.get('/api/orders', requireAdmin, (_req: Request, res: Response) => {
  res.json({ orders: store.orders });
});

app.delete('/api/orders/:id', requireAdmin, (req: Request, res: Response) => {
  const targetId = sanitizeString(req.params.id, 40);
  store.orders = store.orders.filter((o) => o.id !== targetId);
  savePersistedData(store);
  res.json({ ok: true });
});

// --- Contact Messages Routes ---

app.post('/api/messages', (req: Request, res: Response) => {
  const body = req.body;
  const name = sanitizeString(body?.name, 100);
  const email = sanitizeString(body?.email, 140);
  const message = sanitizeString(body?.message, 2000);

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 8) {
    res.status(400).json({ error: 'Formulaire de contact invalide.' });
    return;
  }

  const record: StoredMessage = {
    id: `MSG-${Date.now()}`,
    name,
    email,
    message,
    createdAt: new Date().toISOString(),
  };

  store.messages.unshift(record);
  savePersistedData(store);
  res.status(201).json({ message: { id: record.id, createdAt: record.createdAt } });
});

app.get('/api/messages', requireAdmin, (_req: Request, res: Response) => {
  res.json({ messages: store.messages });
});

app.delete('/api/messages', requireAdmin, (_req: Request, res: Response) => {
  store.messages = [];
  savePersistedData(store);
  res.json({ ok: true });
});

async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mouchap server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
