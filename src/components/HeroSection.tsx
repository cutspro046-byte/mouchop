import { ArrowDown, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { HeroContent, Language } from '../types/store';
import { getLocalizedText } from '../utils/storeLogic';

interface HeroSectionProps {
  hero: HeroContent;
  lang: Language;
}

export function HeroSection({ hero, lang }: HeroSectionProps) {
  const ctaLabel = getLocalizedText(hero.ctaLabel, lang, 'Découvrir la collection');
  const isRtl = lang === 'ar';

  return (
    <section
      id="accueil"
      className="relative flex min-h-[72svh] lg:min-h-[82svh] w-full items-center justify-center overflow-hidden border-b"
      style={{
        backgroundColor: 'var(--mouchap-bg)',
        borderColor: 'var(--mouchap-border)',
      }}
    >
      {/* Subtle ambient champagne-gold glow — pure CSS, zero imagery */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 45%, color-mix(in srgb, var(--mouchap-accent) 16%, transparent) 0%, color-mix(in srgb, var(--mouchap-accent) 5%, transparent) 44%, transparent 74%)',
        }}
      />

      {/* Delicate architectural outer hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-8 lg:inset-12 border opacity-45"
        style={{ borderColor: 'var(--mouchap-border)' }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[920px] flex-col items-center px-6 py-24 text-center sm:px-10 lg:py-32">
        <p
          className="text-[11px] sm:text-[12px] font-medium tracking-[0.26em] uppercase"
          style={{ color: 'var(--mouchap-accent)' }}
        >
          Mouchap · Casablanca
        </p>

        <div
          aria-hidden="true"
          className="mt-6 h-px w-14 opacity-80"
          style={{ backgroundColor: 'var(--mouchap-accent)' }}
        />

        <h1
          className="mt-7 font-display font-normal leading-[1.08] tracking-[-0.015em] text-[var(--mouchap-text)]"
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 5rem)',
            textWrap: 'balance',
          }}
        >
          {hero.title}
        </h1>

        <div className="mt-6 flex flex-col items-center gap-2">
          {lang === 'fr' ? (
            <>
              <p className="text-base sm:text-lg lg:text-[21px] font-light leading-relaxed text-[var(--mouchap-text)]/90">
                {hero.subtitleFr}
              </p>
              <p
                dir="rtl"
                className="text-sm sm:text-base font-normal leading-relaxed text-[var(--mouchap-accent)]"
                style={{ fontFamily: 'var(--font-body-ar)' }}
              >
                {hero.subtitleAr}
              </p>
            </>
          ) : (
            <>
              <p className="text-lg sm:text-xl lg:text-2xl font-normal leading-relaxed text-[var(--mouchap-text)]/90">
                {hero.subtitleAr}
              </p>
              <p
                dir="ltr"
                className="text-sm sm:text-base font-light leading-relaxed text-[var(--mouchap-accent)]"
                style={{ fontFamily: 'var(--font-body-latin)' }}
              >
                {hero.subtitleFr}
              </p>
            </>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
          <a
            href="#boutique"
            className="inline-flex min-h-[50px] items-center gap-3 px-8 py-3 text-[13px] font-semibold tracking-[0.06em] uppercase transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--mouchap-accent)',
              color: 'var(--mouchap-accent-text)',
            }}
          >
            <span>{ctaLabel}</span>
            {isRtl ? (
              <ArrowUpLeft className="h-4 w-4" strokeWidth={1.8} />
            ) : (
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            )}
          </a>

          <a
            href="#a-propos"
            className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium text-[var(--mouchap-muted)] transition-colors hover:text-[var(--mouchap-accent)] underline underline-offset-8 decoration-[var(--mouchap-border)] hover:decoration-[var(--mouchap-accent)] whitespace-nowrap shrink-0"
          >
            <span>{lang === 'fr' ? 'À propos de Mouchap' : 'عن موشاب'}</span>
            <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.6} />
          </a>
        </div>
      </div>
    </section>
  );
}
