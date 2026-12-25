import { Language, NouveautesContent } from '../types/store';
import { getLocalizedText } from '../utils/storeLogic';

interface NouveautesBannerProps {
  content: NouveautesContent;
  lang: Language;
}

export function NouveautesBanner({ content, lang }: NouveautesBannerProps) {
  return (
    <section
      id="nouveautes"
      className="relative w-full border-y py-20 sm:py-24 lg:py-28"
      style={{
        backgroundColor: 'var(--mouchap-surface)',
        borderColor: 'var(--mouchap-border)',
      }}
    >
      <div className="mx-auto flex max-w-[920px] flex-col items-center px-5 text-center sm:px-8 lg:px-12">
        <p
          className="text-[11px] sm:text-[12px] font-medium tracking-[0.2em] uppercase"
          style={{ color: 'var(--mouchap-accent)' }}
        >
          {getLocalizedText(content.eyebrow, lang)}
        </p>

        <div
          aria-hidden="true"
          className="mt-5 h-px w-12 opacity-75"
          style={{ backgroundColor: 'var(--mouchap-accent)' }}
        />

        <h2
          className="mt-6 max-w-2xl font-display font-normal leading-[1.12] text-[var(--mouchap-text)]"
          style={{
            fontSize: 'clamp(2rem, 4vw, 3.35rem)',
            textWrap: 'balance',
          }}
        >
          {getLocalizedText(content.title, lang)}
        </h2>

        <p className="mt-5 max-w-lg text-[14.5px] sm:text-[15.5px] leading-[1.75] text-[var(--mouchap-muted)]">
          {getLocalizedText(content.subtitle, lang)}
        </p>

        <a
          href="#boutique"
          className="mt-9 inline-flex min-h-[46px] items-center justify-center border px-8 py-2.5 text-[12.5px] font-medium tracking-[0.06em] uppercase transition-colors duration-200 hover:bg-[var(--mouchap-accent)] hover:text-[var(--mouchap-accent-text)] whitespace-nowrap shrink-0"
          style={{
            borderColor: 'var(--mouchap-accent)',
            color: 'var(--mouchap-accent)',
          }}
        >
          {getLocalizedText(content.ctaLabel, lang)}
        </a>
      </div>
    </section>
  );
}
