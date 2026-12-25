import { Instagram, MessageCircle, SlidersHorizontal } from 'lucide-react';
import { UI_COPY } from '../data/defaultSiteConfig';
import { BilingualText, ContactInfo, Language } from '../types/store';
import { getLocalizedText, isSafeUrl } from '../utils/storeLogic';

interface FooterProps {
  brandName: string;
  contact: ContactInfo;
  copyright: BilingualText;
  lang: Language;
  onOpenAdmin: () => void;
}

export function Footer({
  brandName,
  contact,
  copyright,
  lang,
  onOpenAdmin,
}: FooterProps) {
  const copy = UI_COPY[lang];

  const navItems = [
    { href: '#accueil', label: copy.nav.home },
    { href: '#boutique', label: copy.nav.shop },
    { href: '#nouveautes', label: copy.nav.newArrivals },
    { href: '#a-propos', label: copy.nav.about },
    { href: '#contact', label: copy.nav.contact },
  ];

  const socials = [
    { name: 'Instagram', display: 'mouchap.official', href: contact.socials.instagram },
    { name: 'WhatsApp', display: 'WhatsApp', href: contact.socials.whatsapp },
  ].filter((s) => s.href.trim() && isSafeUrl(s.href));

  return (
    <footer
      className="w-full border-t"
      style={{
        backgroundColor: 'var(--mouchap-bg)',
        borderColor: 'var(--mouchap-border)',
      }}
    >
      <div className="mx-auto max-w-[1360px] px-5 pt-16 pb-10 sm:px-8 lg:px-12 lg:pt-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 pb-14 border-b" style={{ borderColor: 'var(--mouchap-border)' }}>
          <div className="lg:col-span-5">
            <a
              href="#accueil"
              className={`inline-block text-[var(--mouchap-text)] ${
                lang === 'ar'
                  ? 'font-display text-3xl font-bold'
                  : 'font-display text-3xl font-medium tracking-[0.14em] uppercase'
              }`}
            >
              {brandName}
            </a>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[var(--mouchap-muted)]">
              {lang === 'fr'
                ? 'La mode qui révèle votre personnalité.'
                : 'اكتشف أسلوبك مع Mouchap'}
            </p>
            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-5">
                {socials.map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    className="inline-flex items-center gap-1.5 text-[13px] text-[var(--mouchap-muted)] transition-colors hover:text-[var(--mouchap-text)]"
                  >
                    {s.name === 'Instagram' && <Instagram className="h-4 w-4" strokeWidth={1.6} />}
                    {s.name === 'WhatsApp' && <MessageCircle className="h-4 w-4" strokeWidth={1.6} />}
                    <span dir="ltr">{s.display}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[12px] font-medium tracking-[0.08em] text-[var(--mouchap-muted)]">
              {copy.footer.navHeading}
            </h3>
            <ul className="mt-4 flex flex-col gap-3">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[14px] text-[var(--mouchap-text)] transition-colors hover:text-[var(--mouchap-muted)]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-[12px] font-medium tracking-[0.08em] text-[var(--mouchap-muted)]">
              {copy.footer.contactHeading}
            </h3>
            <div className="mt-4 flex flex-col gap-2.5 text-[14px] text-[var(--mouchap-text)]">
              <a href={`mailto:${contact.email}`} className="w-fit hover:underline underline-offset-4">
                {contact.email}
              </a>
              <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="w-fit tabular-nums hover:underline underline-offset-4" dir="ltr">
                {contact.phone}
              </a>
              <p className="text-[var(--mouchap-muted)]">{getLocalizedText(contact.address, lang)}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-8 text-[13px] text-[var(--mouchap-muted)] sm:flex-row sm:items-center">
          <p>{getLocalizedText(copyright, lang)}</p>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex min-h-[36px] items-center gap-2 text-[13px] font-medium text-[var(--mouchap-text)] transition-colors hover:text-[var(--mouchap-muted)] cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>{copy.footer.adminLink}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
