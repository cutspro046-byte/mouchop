import { Menu, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { UI_COPY } from '../data/defaultSiteConfig';
import { Language } from '../types/store';

interface HeaderProps {
  brandName: string;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  isAdminMode: boolean;
}

export function Header({
  brandName,
  lang,
  onChangeLang,
  cartCount,
  onOpenCart,
  onOpenAdmin,
  isAdminMode,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const copy = UI_COPY[lang];

  const navItems = [
    { href: '#accueil', label: copy.nav.home },
    { href: '#boutique', label: copy.nav.shop },
    { href: '#nouveautes', label: copy.nav.newArrivals },
    { href: '#a-propos', label: copy.nav.about },
    { href: '#contact', label: copy.nav.contact },
  ];

  const handleCloseMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <header
        className="sticky top-0 z-40 h-16 lg:h-[72px] w-full border-b transition-colors duration-200"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--mouchap-bg) 92%, transparent)',
          borderColor: 'var(--mouchap-border)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }}
      >
        <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-2 sm:gap-6 px-4 sm:px-8 lg:px-12">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#accueil"
            className={`whitespace-nowrap shrink-0 text-[var(--mouchap-text)] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 ${
              lang === 'ar'
                ? 'font-display text-[22px] sm:text-2xl font-medium tracking-[0.06em]'
                : 'font-display text-[20px] sm:text-[26px] font-medium tracking-[0.11em] sm:tracking-[0.14em] uppercase'
            }`}
          >
            {brandName}
          </a>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label={lang === 'fr' ? 'Navigation principale' : 'التنقل الرئيسي'}
            className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-[0.02em] text-[var(--mouchap-muted)]"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mouchap-nav-link whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--mouchap-text)] focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Language toggle, Cart, Admin toggle */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label={lang === 'fr' ? 'Sélecteur de langue' : 'اختيار اللغة'}
              className="flex items-center gap-0.5 sm:gap-1 text-[11px] sm:text-[12px] font-medium tracking-[0.05em]"
            >
              <button
                type="button"
                onClick={() => onChangeLang('fr')}
                aria-pressed={lang === 'fr'}
                className={`min-h-[36px] px-1 sm:px-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer ${
                  lang === 'fr'
                    ? 'text-[var(--mouchap-text)] underline underline-offset-4 decoration-1'
                    : 'text-[var(--mouchap-muted)] hover:text-[var(--mouchap-text)]'
                }`}
              >
                FR
              </button>
              <span aria-hidden="true" className="text-[var(--mouchap-border)] select-none">
                /
              </span>
              <button
                type="button"
                onClick={() => onChangeLang('ar')}
                aria-pressed={lang === 'ar'}
                className={`min-h-[36px] px-1 sm:px-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer ${
                  lang === 'ar'
                    ? 'text-[var(--mouchap-text)] underline underline-offset-4 decoration-1'
                    : 'text-[var(--mouchap-muted)] hover:text-[var(--mouchap-text)]'
                }`}
              >
                AR
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${copy.actions.cart} (${cartCount})`}
              className="relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-[var(--mouchap-text)] transition-colors hover:bg-[var(--mouchap-beige)] focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
            >
              <ShoppingBag className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.6} />
              {cartCount > 0 && (
                <span
                  data-testid="cart-badge"
                  className="absolute -top-0.5 -end-0.5 flex h-[18px] min-w-[18px] items-center justify-center px-1 text-[10px] font-semibold tabular-nums leading-none"
                  style={{
                    backgroundColor: 'var(--mouchap-accent)',
                    color: 'var(--mouchap-accent-text)',
                  }}
                >
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              data-testid="header-admin-btn"
              aria-label="Admin"
              className={`inline-flex h-8 sm:h-9 items-center justify-center border px-2.5 sm:px-3 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer whitespace-nowrap shrink-0 ${
                isAdminMode
                  ? 'border-[var(--mouchap-accent)] bg-[var(--mouchap-accent)] text-[var(--mouchap-accent-text)]'
                  : 'border-[var(--mouchap-accent)]/55 text-[var(--mouchap-accent)] hover:bg-[var(--mouchap-accent)] hover:text-[var(--mouchap-accent-text)]'
              }`}
            >
              Admin
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={copy.actions.menu}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-[var(--mouchap-text)] transition-colors hover:bg-[var(--mouchap-beige)] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={copy.actions.menu}>
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={handleCloseMenu}
            aria-hidden="true"
          />
          <div
            className="absolute inset-y-0 end-0 flex w-[min(84vw,320px)] flex-col justify-between border-s p-6 shadow-2xl"
            style={{
              backgroundColor: 'var(--mouchap-surface)',
              borderColor: 'var(--mouchap-border)',
            }}
          >
            <div>
              <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--mouchap-border)' }}>
                <span
                  className={`text-[var(--mouchap-text)] ${
                    lang === 'ar'
                      ? 'font-display text-xl font-bold'
                      : 'font-display text-xl font-medium tracking-[0.14em] uppercase'
                  }`}
                >
                  {brandName}
                </span>
                <button
                  type="button"
                  onClick={handleCloseMenu}
                  aria-label={copy.actions.close}
                  className="inline-flex h-10 w-10 items-center justify-center text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)] cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.6} />
                </button>
              </div>

              <nav className="mt-6 flex flex-col">
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={handleCloseMenu}
                    className="flex min-h-[48px] items-center border-b text-[15px] font-medium text-[var(--mouchap-text)] transition-colors hover:text-[var(--mouchap-muted)]"
                    style={{ borderColor: 'var(--mouchap-border)' }}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="flex flex-col gap-3 pt-6">
              <button
                type="button"
                onClick={() => {
                  handleCloseMenu();
                  onOpenAdmin();
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 border px-4 text-sm font-medium transition-colors cursor-pointer"
                style={{
                  borderColor: 'var(--mouchap-border)',
                  color: 'var(--mouchap-text)',
                }}
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.6} />
                <span>{copy.actions.customize}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
