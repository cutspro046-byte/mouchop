import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { UI_COPY } from '../data/defaultSiteConfig';
import { ArticleSlot, BilingualText, Language, SiteConfig } from '../types/store';
import {
  formatPrice,
  getArticleGallery,
  getLocalizedText,
  isArticlePopulated,
} from '../utils/storeLogic';

interface CollectionSectionProps {
  title: BilingualText;
  subtitle: BilingualText;
  articles: ArticleSlot[];
  currency: SiteConfig['currency'];
  lang: Language;
  isAdminMode: boolean;
  onEditSlot: (slotId: string) => void;
  onSelectArticle: (article: ArticleSlot) => void;
  onOrderArticle: (article: ArticleSlot) => void;
}

function ArticleCardImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="flex h-full w-full items-center justify-center p-4 text-center"
        style={{ backgroundColor: 'var(--mouchap-beige)' }}
      >
        <span className="font-display text-sm sm:text-lg tracking-wide text-[var(--mouchap-muted)]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      decoding="async"
      fetchPriority="high"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  );
}

export function CollectionSection({
  title,
  subtitle,
  articles,
  currency,
  lang,
  isAdminMode,
  onEditSlot,
  onSelectArticle,
  onOrderArticle,
}: CollectionSectionProps) {
  const copy = UI_COPY[lang];
  const visibleCount = String(articles.length).padStart(2, '0');
  const gridColsClass =
    articles.length === 1
      ? 'grid-cols-1 max-w-[460px] mx-auto'
      : articles.length === 2
        ? 'grid-cols-2 gap-3 sm:gap-8 lg:gap-10 max-w-[960px] mx-auto'
        : articles.length === 3
          ? 'grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6'
          : 'grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5';

  return (
    <section
      id="boutique"
      className="mx-auto w-full max-w-[1120px] px-4 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <div
        className="mb-8 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between border-b pb-5 sm:pb-7"
        style={{ borderColor: 'var(--mouchap-border)' }}
      >
        <div className="max-w-xl">
          <h2
            className="font-display font-normal leading-[1.12] tracking-[-0.01em] text-[var(--mouchap-text)]"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.65rem)' }}
          >
            {getLocalizedText(title, lang)}
          </h2>
          <p className="mt-2 text-[13px] sm:text-[15px] leading-relaxed text-[var(--mouchap-muted)]">
            {getLocalizedText(subtitle, lang)}
          </p>
        </div>

        <p className="text-[12px] sm:text-[13px] tabular-nums text-[var(--mouchap-muted)] whitespace-nowrap shrink-0">
          {lang === 'fr' ? `${visibleCount} articles` : `${visibleCount} قطع`}
        </p>
      </div>

      <div
        data-testid="article-grid"
        className={`grid ${gridColsClass} items-stretch`}
      >
        {articles.map((article) => {
          const populated = isArticlePopulated(article);
          const slotLabel = lang === 'ar' ? article.labelAr : article.labelFr;

          if (!populated) {
            return (
              <article
                key={article.id}
                data-testid={`empty-${article.id}`}
                className="group relative flex flex-col min-w-0"
              >
                <div
                  className="mouchap-grain-panel relative flex aspect-[4/5] w-full flex-col items-center justify-center border p-4 sm:p-6 text-center transition-colors duration-200 hover:border-[var(--mouchap-sand)]"
                  style={{
                    backgroundColor: 'var(--mouchap-beige)',
                    borderColor: 'var(--mouchap-border)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 sm:inset-3.5 border transition-opacity duration-200 group-hover:opacity-100 opacity-65"
                    style={{ borderColor: 'var(--mouchap-border)' }}
                  />

                  <h3 className="font-display text-[15px] sm:text-[22px] font-normal leading-tight tracking-[0.01em] lining-nums tabular-nums text-[var(--mouchap-text)]">
                    {slotLabel}
                  </h3>

                  {isAdminMode && (
                    <button
                      type="button"
                      onClick={() => onEditSlot(article.id)}
                      className="mt-4 inline-flex min-h-[34px] items-center justify-center gap-1.5 border px-3 py-1 text-[11px] font-medium tracking-[0.02em] transition-colors cursor-pointer"
                      style={{
                        borderColor: 'var(--mouchap-accent)',
                        backgroundColor: 'var(--mouchap-surface)',
                        color: 'var(--mouchap-text)',
                      }}
                    >
                      <SlidersHorizontal className="h-3 w-3" strokeWidth={1.6} />
                      <span>{copy.actions.configureSlot}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          }

          // Display French title as requested (with AR fallback if FR empty)
          const displayName =
            lang === 'ar'
              ? article.name.ar.trim() || article.name.fr.trim() || slotLabel
              : article.name.fr.trim() || article.name.ar.trim() || slotLabel;
          const displayCategory = getLocalizedText(article.category, lang);
          const displayBadge = getLocalizedText(article.badge, lang);
          const gallery = getArticleGallery(article);
          const hasPrice = Boolean(article.price.trim());

          return (
            <article
              key={article.id}
              data-testid={`filled-${article.id}`}
              className="group flex h-full flex-col min-w-0 border transition-colors duration-200 hover:border-[var(--mouchap-sand)]"
              style={{
                backgroundColor: 'var(--mouchap-surface)',
                borderColor: 'var(--mouchap-border)',
              }}
            >
              <div
                className="relative aspect-[4/5] w-full overflow-hidden border-b"
                style={{
                  backgroundColor: 'var(--mouchap-beige)',
                  borderColor: 'var(--mouchap-border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  aria-label={`${copy.actions.viewDetails}: ${displayName}`}
                  className="block h-full w-full cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                >
                  <ArticleCardImage src={gallery[0] || article.imageUrl} alt={displayName} />
                </button>

                {displayBadge && (
                  <span
                    className="pointer-events-none absolute top-2 start-2 sm:top-3 sm:start-3 px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.04em]"
                    style={{
                      backgroundColor: 'var(--mouchap-accent)',
                      color: 'var(--mouchap-accent-text)',
                    }}
                  >
                    {displayBadge}
                  </span>
                )}

                {gallery.length > 1 && (
                  <span className="pointer-events-none absolute bottom-2 end-2 sm:bottom-3 sm:end-3 bg-black/70 px-2 py-0.5 text-[10px] font-medium tabular-nums text-[#F6F1E7] border border-white/15">
                    {gallery.length} photos
                  </span>
                )}

                {isAdminMode && (
                  <button
                    type="button"
                    onClick={() => onEditSlot(article.id)}
                    aria-label={`${copy.actions.configureSlot} ${slotLabel}`}
                    className="absolute top-2 end-2 sm:top-3 sm:end-3 inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--mouchap-surface)',
                      borderColor: 'var(--mouchap-accent)',
                      color: 'var(--mouchap-accent)',
                    }}
                  >
                    <SlidersHorizontal className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={1.6} />
                  </button>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2.5 sm:gap-3.5 p-3 sm:p-5 lg:p-6">
                <div className="min-w-0">
                  {displayCategory && (
                    <p
                      className="hidden sm:block text-[11px] tracking-[0.08em] uppercase truncate"
                      style={{ color: 'var(--mouchap-accent)' }}
                    >
                      {displayCategory}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="mt-1 block w-full text-start font-display text-[15px] sm:text-[21px] lg:text-[23px] font-normal leading-snug text-[var(--mouchap-text)] transition-colors hover:text-[var(--mouchap-accent)] cursor-pointer"
                  >
                    {displayName}
                  </button>

                  {hasPrice ? (
                    <p
                      className="mt-1 sm:mt-1.5 text-[13px] sm:text-[16px] font-semibold tabular-nums"
                      style={{ color: 'var(--mouchap-accent)' }}
                    >
                      {formatPrice(article.price, currency, lang)}
                    </p>
                  ) : (
                    <p className="mt-1 sm:mt-1.5 text-[11px] sm:text-[13px] font-medium text-[var(--mouchap-muted)]">
                      {lang === 'fr' ? 'Prix sur demande' : 'السعر عند الطلب'}
                    </p>
                  )}
                </div>

                {article.colors && article.colors.length > 0 && (
                  <p className="hidden sm:block text-[11.5px] text-[var(--mouchap-muted)]">
                    <span className="font-medium text-[var(--mouchap-text)]">
                      {copy.cart.colorLabel} :
                    </span>{' '}
                    {article.colors.join(' · ')}
                  </p>
                )}

                <div className="mt-auto pt-1 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onOrderArticle(article)}
                    className="inline-flex min-h-[36px] sm:min-h-[42px] w-full flex-1 items-center justify-center px-2.5 sm:px-4 py-2 text-[11px] sm:text-[12.5px] font-medium tracking-[0.04em] transition-opacity hover:opacity-90 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--mouchap-accent)',
                      color: 'var(--mouchap-accent-text)',
                    }}
                  >
                    <span className="truncate">{copy.actions.orderNow}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="hidden sm:inline-flex min-h-[42px] items-center justify-center border px-4 py-2 text-[12px] font-medium tracking-[0.02em] text-[var(--mouchap-text)] transition-colors hover:bg-[var(--mouchap-beige)] cursor-pointer whitespace-nowrap"
                    style={{ borderColor: 'var(--mouchap-border)' }}
                  >
                    {lang === 'fr' ? 'Détails' : 'التفاصيل'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
