import { Eye, EyeOff, Lock, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Language } from '../types/store';

interface AdminLoginModalProps {
  open: boolean;
  mode: 'login' | 'setup';
  lang: Language;
  onClose: () => void;
  onSuccess: (token: string, email: string) => void;
}

export function AdminLoginModal({
  open,
  mode,
  lang,
  onClose,
  onSuccess,
}: AdminLoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const isFr = lang === 'fr';
  const isSetup = mode === 'setup';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError(
        isFr
          ? 'Veuillez remplir le Gmail et le mot de passe.'
          : 'يرجى إدخال البريد الإلكتروني وكلمة المرور.',
      );
      return;
    }

    if (isSetup && password.length < 8) {
      setError(
        isFr
          ? 'Le mot de passe doit contenir au moins 8 caractères.'
          : 'كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token) {
        setError(
          data?.error ||
            (isFr ? 'Gmail ou mot de passe incorrect.' : 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'),
        );
        return;
      }

      setPassword('');
      onSuccess(data.token, data.email || cleanEmail);
    } catch {
      setError(
        isFr
          ? 'Impossible de contacter le serveur. Réessayez.'
          : 'تعذر الاتصال بالخادم. حاول مرة أخرى.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin"
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="relative w-full max-w-[420px] border p-6 sm:p-8 shadow-2xl"
        style={{
          backgroundColor: 'var(--mouchap-surface)',
          borderColor: 'var(--mouchap-border)',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={isFr ? 'Fermer' : 'إغلاق'}
          className="absolute top-4 end-4 inline-flex h-9 w-9 items-center justify-center border text-[var(--mouchap-muted)] transition-colors hover:text-[var(--mouchap-text)] cursor-pointer"
          style={{ borderColor: 'var(--mouchap-border)' }}
        >
          <X className="h-4 w-4" strokeWidth={1.6} />
        </button>

        <div className="flex items-center gap-2.5 text-[var(--mouchap-accent)]">
          <Lock className="h-4 w-4" strokeWidth={1.7} />
          <span className="text-[11px] font-medium tracking-[0.2em] uppercase">
            Mouchap · Admin
          </span>
        </div>

        <h2 className="mt-3 font-display text-3xl font-normal text-[var(--mouchap-text)]">
          {isSetup
            ? isFr
              ? 'Activer l’accès Admin'
              : 'تفعيل حساب Admin'
            : isFr
              ? 'Connexion Admin'
              : 'تسجيل دخول Admin'}
        </h2>

        <p className="mt-2 text-[13px] leading-relaxed text-[var(--mouchap-muted)]">
          {isSetup
            ? isFr
              ? 'Première ouverture : définissez votre Gmail et mot de passe administrateur pour verrouiller la gestion du site et des commandes.'
              : 'أول تشغيل: أدخل Gmail وكلمة المرور الخاصة بك لتفعيل وحماية لوحة التحكم والطلبات.'
            : isFr
              ? 'Entrez vos identifiants pour gérer la boutique et consulter les commandes.'
              : 'أدخل معلومات الدخول للتحكم في الموقع ومشاهدة الطلبات.'}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-login-email"
              className="text-[12px] font-medium text-[var(--mouchap-text)]"
            >
              Gmail
            </label>
            <input
              id="admin-login-email"
              type="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="exemple@gmail.com"
              className="min-h-[44px] w-full border px-3.5 text-[14px] text-[var(--mouchap-text)] placeholder:text-[var(--mouchap-muted)]/55 focus:outline-none focus:border-[var(--mouchap-accent)] transition-colors"
              style={{
                backgroundColor: 'var(--mouchap-bg)',
                borderColor: 'var(--mouchap-border)',
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-login-password"
              className="text-[12px] font-medium text-[var(--mouchap-text)]"
            >
              {isFr ? 'Mot de passe' : 'كلمة المرور'}
            </label>
            <div className="relative">
              <input
                id="admin-login-password"
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="••••••••••••"
                className="min-h-[44px] w-full border px-3.5 pe-11 text-[14px] text-[var(--mouchap-text)] placeholder:text-[var(--mouchap-muted)]/55 focus:outline-none focus:border-[var(--mouchap-accent)] transition-colors"
                style={{
                  backgroundColor: 'var(--mouchap-bg)',
                  borderColor: 'var(--mouchap-border)',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? isFr
                      ? 'Masquer le mot de passe'
                      : 'إخفاء كلمة المرور'
                    : isFr
                      ? 'Afficher le mot de passe'
                      : 'إظهار كلمة المرور'
                }
                className="absolute inset-y-0 end-0 inline-flex w-10 items-center justify-center text-[var(--mouchap-muted)] hover:text-[var(--mouchap-text)] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.6} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.6} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="border border-[#B34040]/50 bg-[#B34040]/12 px-3 py-2 text-[12.5px] text-[#F2B8B5]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 inline-flex min-h-[46px] w-full items-center justify-center text-[13px] font-semibold tracking-[0.06em] uppercase transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{
              backgroundColor: 'var(--mouchap-accent)',
              color: 'var(--mouchap-accent-text)',
            }}
          >
            {submitting
              ? isFr
                ? 'Vérification...'
                : 'جاري التحقق...'
              : isSetup
                ? isFr
                  ? 'Activer et entrer'
                  : 'تفعيل والدخول'
                : isFr
                  ? 'Se connecter'
                  : 'دخول'}
          </button>
        </form>
      </div>
    </div>
  );
}
