import { AboutContent, Language } from '../types/store';
import { getLocalizedText } from '../utils/storeLogic';

interface AboutSectionProps {
  about: AboutContent;
  lang: Language;
}

export function AboutSection({ about, lang }: AboutSectionProps) {
  return (
    <section
      id="a-propos"
      className="mx-auto w-full max-w-[1120px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <p
          className="text-[11px] sm:text-[12px] font-medium tracking-[0.2em] uppercase"
          style={{ color: 'var(--mouchap-accent)' }}
        >
          Mouchap · Casablanca
        </p>

        <h2
          className="mt-4 font-display font-normal leading-[1.12] tracking-[-0.01em] text-[var(--mouchap-text)]"
          style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.2rem)' }}
        >
          {getLocalizedText(about.title, lang)}
        </h2>

        <p className="mt-6 font-display text-[21px] sm:text-[26px] font-normal leading-[1.38] text-[var(--mouchap-text)]">
          {getLocalizedText(about.lead, lang)}
        </p>

        <p className="mt-5 max-w-2xl text-[14.5px] sm:text-[15.5px] leading-[1.8] text-[var(--mouchap-muted)]">
          {getLocalizedText(about.body, lang)}
        </p>
      </div>

      <div
        className="mt-14 grid grid-cols-1 gap-8 border-t pt-10 sm:grid-cols-3 sm:gap-10"
        style={{ borderColor: 'var(--mouchap-border)' }}
      >
        {about.pillars.map((pillar, idx) => (
          <div key={idx} className="flex flex-col items-start gap-2.5 sm:items-center sm:text-center">
            <span
              className="font-display text-[16px] lining-nums tabular-nums"
              style={{ color: 'var(--mouchap-accent)' }}
            >
              0{idx + 1}
            </span>
            <h3 className="text-[15px] font-medium tracking-[0.01em] text-[var(--mouchap-text)]">
              {getLocalizedText(pillar.title, lang)}
            </h3>
            <p className="max-w-xs text-[13px] leading-[1.7] text-[var(--mouchap-muted)]">
              {getLocalizedText(pillar.body, lang)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
