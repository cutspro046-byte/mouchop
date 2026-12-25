import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDrawer } from './components/AdminDrawer';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CartDrawer } from './components/CartDrawer';
import { CollectionSection } from './components/CollectionSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { NouveautesBanner } from './components/NouveautesBanner';
import { ProductModal } from './components/ProductModal';
import { DEFAULT_SITE_CONFIG } from './data/defaultSiteConfig';
import { usePersistentState } from './hooks/usePersistentState';
import {
  ArticleSlot,
  CartItem,
  ContactMessage,
  Language,
  OrderRecord,
  SiteConfig,
} from './types/store';
import {
  addToCart,
  calculateCartTotals,
  removeFromCart,
  updateCartQuantity,
} from './utils/storeLogic';

export default function App() {
  const [lang, setLang] = usePersistentState<Language>('mouchap_lang', 'fr');
  const [config, setConfig] = usePersistentState<SiteConfig>(
    'mouchap_config_v5',
    DEFAULT_SITE_CONFIG,
  );
  const [cart, setCart] = usePersistentState<CartItem[]>('mouchap_cart_v1', []);

  // Admin auth token & privileged data kept strictly in React state memory (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<'login' | 'setup'>('login');
  const [pendingSlotId, setPendingSlotId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminSlotId, setAdminSlotId] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleSlot | null>(null);
  const [productModalMode, setProductModalMode] = useState<'details' | 'order'>('details');
  const [toast, setToast] = useState<string | null>(null);

  // Hydrate public storefront config from backend when saved by admin
  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config && typeof data.config === 'object') {
          setConfig(data.config as SiteConfig);
        }
      })
      .catch(() => {
        // Keep local default config seamlessly
      });
    return () => {
      active = false;
    };
  }, [setConfig]);

  // Sync document language and RTL direction cleanly
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${config.brandName} — ${
      lang === 'ar' ? 'اكتشف أسلوبك' : 'Discover Your Style'
    }`;
  }, [lang, config.brandName]);

  // Bind live editable color palette to CSS custom properties
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--mouchap-bg', config.theme.background);
    root.setProperty('--mouchap-surface', config.theme.surface);
    root.setProperty('--mouchap-beige', config.theme.beige);
    root.setProperty('--mouchap-text', config.theme.text);
    root.setProperty('--mouchap-muted', config.theme.muted);
    root.setProperty('--mouchap-accent', config.theme.accent);
    root.setProperty('--mouchap-accent-text', config.theme.accentText);
    root.setProperty('--mouchap-border', config.theme.border);
    root.setProperty('--mouchap-sand', config.theme.sand);
  }, [config.theme]);

  // Quiet auto-dismiss notification
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadAdminInbox = useCallback(async (token: string) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [ordersRes, msgsRes] = await Promise.all([
        fetch('/api/orders', { headers }),
        fetch('/api/messages', { headers }),
      ]);
      if (ordersRes.status === 401 || msgsRes.status === 401) {
        setAdminToken(null);
        setAdminEmail(null);
        setAdminOpen(false);
        setIsAdminMode(false);
        return;
      }
      if (ordersRes.ok) {
        const d = await ordersRes.json();
        if (Array.isArray(d?.orders)) setOrders(d.orders);
      }
      if (msgsRes.ok) {
        const d = await msgsRes.json();
        if (Array.isArray(d?.messages)) setMessages(d.messages);
      }
    } catch {
      // Non-fatal network interruption
    }
  }, []);

  const handleOpenAdmin = async (slotId?: string) => {
    if (adminToken) {
      setAdminSlotId(slotId || null);
      setAdminOpen(true);
      await loadAdminInbox(adminToken);
      return;
    }

    setPendingSlotId(slotId || null);
    try {
      const res = await fetch('/api/admin/status');
      const data = res.ok ? await res.json() : { configured: true };
      setLoginMode(data?.configured ? 'login' : 'setup');
    } catch {
      setLoginMode('login');
    }
    setLoginModalOpen(true);
  };

  const handleLoginSuccess = async (token: string, email: string) => {
    setAdminToken(token);
    setAdminEmail(email);
    setLoginModalOpen(false);
    setAdminSlotId(pendingSlotId);
    setPendingSlotId(null);
    setAdminOpen(true);
    await loadAdminInbox(token);
    setToast(lang === 'fr' ? 'Connecté en tant qu’Admin.' : 'تم تسجيل الدخول بنجاح.');
  };

  const handleLogout = async () => {
    if (adminToken) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
    setAdminEmail(null);
    setAdminOpen(false);
    setIsAdminMode(false);
    setOrders([]);
    setMessages([]);
    setToast(lang === 'fr' ? 'Session Admin fermée.' : 'تم تسجيل الخروج.');
  };

  const handleUpdateConfig = (next: SiteConfig) => {
    setConfig(next);
    if (!adminToken) return;
    fetch('/api/config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ config: next }),
    }).catch(() => {});
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_SITE_CONFIG);
    setCart([]);
    if (!adminToken) return;
    fetch('/api/config', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    }).catch(() => {});
  };

  const { count: cartCount } = calculateCartTotals(cart);

  const handleAddToCart = (article: ArticleSlot, size = '', color = '') => {
    setCart((prev) => addToCart(prev, article, size, 1, color));
    setToast(
      lang === 'fr' ? 'Article ajouté au panier.' : 'تمت إضافة المنتج إلى السلة.',
    );
  };

  const handleSubmitMessage = (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => {
    fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (adminToken && data?.message) {
          setMessages((prev) => [
            { ...msg, id: data.message.id, createdAt: data.message.createdAt },
            ...prev,
          ]);
        }
      })
      .catch(() => {});
  };

  const submitOrderToServer = (order: OrderRecord) => {
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (adminToken) {
          setOrders((prev) => [
            {
              ...order,
              id: data?.order?.id || order.id,
              createdAt: data?.order?.createdAt || order.createdAt,
            },
            ...prev,
          ]);
        }
      })
      .catch(() => {});
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    submitOrderToServer(order);
    setCart([]);
  };

  const handleDirectOrder = (order: OrderRecord) => {
    submitOrderToServer(order);
    setToast(
      lang === 'fr'
        ? `Commande ${order.id} enregistrée.`
        : `تم تسجيل الطلب ${order.id}.`,
    );
  };

  const handleClearMessages = () => {
    if (!adminToken) return;
    fetch('/api/messages', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    }).catch(() => {});
    setMessages([]);
  };

  const handleDeleteOrder = (orderId: string) => {
    if (!adminToken) return;
    fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    }).catch(() => {});
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  return (
    <div
      className="min-h-screen w-full transition-colors duration-200"
      style={{
        backgroundColor: 'var(--mouchap-bg)',
        color: 'var(--mouchap-text)',
      }}
    >
      <Header
        brandName={config.brandName}
        lang={lang}
        onChangeLang={setLang}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAdmin={() => handleOpenAdmin()}
        isAdminMode={Boolean(adminToken) && (isAdminMode || adminOpen)}
      />

      <main>
        <HeroSection hero={config.hero} lang={lang} />

        <CollectionSection
          title={config.collectionTitle}
          subtitle={config.collectionSubtitle}
          articles={config.articles}
          currency={config.currency}
          lang={lang}
          isAdminMode={Boolean(adminToken) && isAdminMode}
          onEditSlot={(slotId) => handleOpenAdmin(slotId)}
          onSelectArticle={(article) => {
            setProductModalMode('details');
            setSelectedArticle(article);
          }}
          onOrderArticle={(article) => {
            setProductModalMode('order');
            setSelectedArticle(article);
          }}
        />

        <NouveautesBanner content={config.nouveautes} lang={lang} />

        <AboutSection about={config.about} lang={lang} />

        <ContactSection
          contact={config.contact}
          lang={lang}
          onSubmitMessage={handleSubmitMessage}
        />
      </main>

      <Footer
        brandName={config.brandName}
        contact={config.contact}
        copyright={config.footerCopyright}
        lang={lang}
        onOpenAdmin={() => handleOpenAdmin()}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        currency={config.currency}
        lang={lang}
        onUpdateQty={(key, delta) =>
          setCart((prev) => updateCartQuantity(prev, key, delta))
        }
        onRemoveItem={(key) => setCart((prev) => removeFromCart(prev, key))}
        onPlaceOrder={handlePlaceOrder}
      />

      <ProductModal
        article={selectedArticle}
        initialMode={productModalMode}
        currency={config.currency}
        lang={lang}
        onClose={() => setSelectedArticle(null)}
        onAddToCart={handleAddToCart}
        onPlaceOrder={handleDirectOrder}
      />

      <AdminLoginModal
        open={loginModalOpen}
        mode={loginMode}
        lang={lang}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={handleLoginSuccess}
      />

      {adminToken && (
        <AdminDrawer
          open={adminOpen}
          initialSlotId={adminSlotId}
          onClose={() => setAdminOpen(false)}
          config={config}
          onUpdateConfig={handleUpdateConfig}
          onResetConfig={handleResetConfig}
          lang={lang}
          onChangeLang={setLang}
          isAdminMode={isAdminMode}
          onToggleAdminMode={setIsAdminMode}
          messages={messages}
          orders={orders}
          adminEmail={adminEmail}
          onLogout={handleLogout}
          onDeleteOrder={handleDeleteOrder}
          onClearMessages={handleClearMessages}
          onNotify={(msg) => setToast(msg)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 start-1/2 z-[60] -translate-x-1/2 rtl:translate-x-1/2 px-5 py-3 text-[13px] font-medium shadow-lg whitespace-nowrap"
          style={{
            backgroundColor: 'var(--mouchap-accent)',
            color: 'var(--mouchap-accent-text)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
