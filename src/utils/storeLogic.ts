import { CURRENCY_META, DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import {
  ArticleSlot,
  CartItem,
  Language,
  SiteConfig,
  ThemePalette,
} from '../types/store';

export function isArticlePopulated(article: ArticleSlot): boolean {
  return Boolean(
    article.name.fr.trim() ||
      article.name.ar.trim() ||
      article.description.fr.trim() ||
      article.description.ar.trim() ||
      article.price.trim() ||
      article.imageUrl.trim() ||
      (article.gallery && article.gallery.length > 0) ||
      article.category.fr.trim() ||
      article.category.ar.trim(),
  );
}

export function getArticleGallery(article: ArticleSlot): string[] {
  const unique: string[] = [];
  const add = (url?: string) => {
    const clean = url?.trim();
    if (clean && isSafeUrl(clean) && !unique.includes(clean)) {
      unique.push(clean);
    }
  };
  add(article.imageUrl);
  for (const img of article.gallery || []) {
    add(img);
  }
  return unique;
}

export function parsePriceValue(raw: string): number {
  const normalized = raw.replace(/\s+/g, '').replace(',', '.');
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function formatPrice(
  value: number | string,
  currency: SiteConfig['currency'],
  lang: Language,
): string {
  const numeric = typeof value === 'string' ? parsePriceValue(value) : value;
  const meta = CURRENCY_META[currency];
  const locale = lang === 'ar' ? 'ar-u-nu-latn' : 'fr-FR';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: numeric % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(numeric);

  return meta.position === 'before'
    ? `${meta.symbol}${formatted}`
    : `${formatted} ${meta.symbol}`;
}

export function getLocalizedText(
  text: { fr: string; ar: string },
  lang: Language,
  fallback = '',
): string {
  const preferred = text[lang]?.trim();
  if (preferred) return preferred;
  const other = lang === 'fr' ? text.ar?.trim() : text.fr?.trim();
  return other || fallback;
}

export function isSafeUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value) return true;
  if (value.startsWith('/') || value.startsWith('#')) {
    return !value.startsWith('//');
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    );
  } catch {
    return false;
  }
}

export function isValidHexColor(color: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim());
}

export function makeCartKey(articleId: string, size: string, color = ''): string {
  const s = size.trim().toUpperCase() || 'UNIQUE';
  const c = color.trim().toUpperCase() || 'DEFAULT';
  return `${articleId}::${s}::${c}`;
}

export function addToCart(
  items: CartItem[],
  article: ArticleSlot,
  size: string,
  quantity = 1,
  color = '',
): CartItem[] {
  const cleanQty = Math.max(1, Math.floor(quantity));
  const chosenSize = size.trim() || article.sizes[0] || '';
  const chosenColor = color.trim() || article.colors?.[0] || '';
  const key = makeCartKey(article.id, chosenSize, chosenColor);
  const price = parsePriceValue(article.price);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return items.map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + cleanQty } : item,
    );
  }

  return [
    ...items,
    {
      key,
      articleId: article.id,
      name: {
        fr: article.name.fr || article.labelFr,
        ar: article.name.ar || article.labelAr,
      },
      imageUrl: article.imageUrl || article.gallery?.[0] || '',
      price,
      size: chosenSize,
      color: chosenColor,
      quantity: cleanQty,
    },
  ];
}

export function updateCartQuantity(
  items: CartItem[],
  key: string,
  delta: number,
): CartItem[] {
  return items
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item,
    )
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(items: CartItem[], key: string): CartItem[] {
  return items.filter((item) => item.key !== key);
}

export function calculateCartTotals(items: CartItem[]): {
  count: number;
  subtotal: number;
} {
  return items.reduce(
    (acc, item) => ({
      count: acc.count + item.quantity,
      subtotal: Number((acc.subtotal + item.price * item.quantity).toFixed(2)),
    }),
    { count: 0, subtotal: 0 },
  );
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function validateContactForm(
  data: { name: string; email: string; message: string },
  lang: Language,
): ContactValidationErrors {
  const errors: ContactValidationErrors = {};
  const isFr = lang === 'fr';

  if (data.name.trim().length < 2) {
    errors.name = isFr
      ? 'Veuillez indiquer votre nom.'
      : 'يرجى إدخال الاسم.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = isFr
      ? 'Veuillez saisir une adresse email valide.'
      : 'يرجى إدخال بريد إلكتروني صحيح.';
  }

  if (data.message.trim().length < 8) {
    errors.message = isFr
      ? 'Votre message doit contenir au moins 8 caractères.'
      : 'يجب أن تحتوي الرسالة على 8 أحرف على الأقل.';
  }

  return errors;
}

export interface CheckoutValidationErrors {
  customerName?: string;
  phone?: string;
  address?: string;
  city?: string;
  size?: string;
}

export function validateCheckoutForm(
  data: {
    customerName: string;
    phone: string;
    address: string;
    city: string;
    size?: string;
    requireSize?: boolean;
  },
  lang: Language,
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  const isFr = lang === 'fr';

  if (data.customerName.trim().length < 2) {
    errors.customerName = isFr ? 'Nom complet requis.' : 'الاسم الكامل مطلوب.';
  }
  if (data.phone.trim().length < 6) {
    errors.phone = isFr ? 'Numéro de téléphone requis.' : 'رقم الهاتف مطلوب.';
  }
  if (data.city.trim().length < 2) {
    errors.city = isFr ? 'Ville requise.' : 'المدينة مطلوبة.';
  }
  if (data.address.trim().length < 5) {
    errors.address = isFr ? 'Adresse de livraison requise.' : 'عنوان التوصيل مطلوب.';
  }
  if (data.requireSize && !data.size?.trim()) {
    errors.size = isFr ? 'Veuillez choisir une taille.' : 'يرجى اختيار المقاس.';
  }

  return errors;
}

export function clearArticleSlot(article: ArticleSlot): ArticleSlot {
  return {
    ...article,
    name: { fr: '', ar: '' },
    category: { fr: '', ar: '' },
    description: { fr: '', ar: '' },
    price: '',
    badge: { fr: '', ar: '' },
    imageUrl: '',
    gallery: [],
    sizes: [],
    colors: [],
  };
}

export function sanitizeTheme(theme?: Partial<ThemePalette>): ThemePalette {
  const d = DEFAULT_SITE_CONFIG.theme;
  return {
    id: theme?.id || d.id,
    nameFr: theme?.nameFr || d.nameFr,
    nameAr: theme?.nameAr || d.nameAr,
    background: theme?.background && isValidHexColor(theme.background) ? theme.background : d.background,
    surface: theme?.surface && isValidHexColor(theme.surface) ? theme.surface : d.surface,
    beige: theme?.beige && isValidHexColor(theme.beige) ? theme.beige : d.beige,
    text: theme?.text && isValidHexColor(theme.text) ? theme.text : d.text,
    muted: theme?.muted && isValidHexColor(theme.muted) ? theme.muted : d.muted,
    accent: theme?.accent && isValidHexColor(theme.accent) ? theme.accent : d.accent,
    accentText: theme?.accentText && isValidHexColor(theme.accentText) ? theme.accentText : d.accentText,
    border: theme?.border && isValidHexColor(theme.border) ? theme.border : d.border,
    sand: theme?.sand && isValidHexColor(theme.sand) ? theme.sand : d.sand,
  };
}

export function parseImportedConfig(rawJson: string): {
  config: SiteConfig | null;
  error: string | null;
} {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') {
      return { config: null, error: 'Format JSON invalide.' };
    }

    const d = DEFAULT_SITE_CONFIG;
    const rawArticles = Array.isArray(parsed.articles) ? parsed.articles : [];
    const targetCount = rawArticles.length > 0 ? Math.min(rawArticles.length, 8) : d.articles.length;
    const normalizedArticles: ArticleSlot[] = Array.from({ length: targetCount }, (_, idx) => {
      const fallback = d.articles[idx] || {
        id: `article-0${idx + 1}`,
        slotIndex: idx + 1,
        labelFr: `Article 0${idx + 1}`,
        labelAr: `مقال 0${idx + 1}`,
        name: { fr: '', ar: '' },
        category: { fr: '', ar: '' },
        description: { fr: '', ar: '' },
        price: '',
        badge: { fr: '', ar: '' },
        imageUrl: '',
        gallery: [],
        sizes: [],
        colors: [],
      };
      const candidate = rawArticles[idx];
      if (!candidate || typeof candidate !== 'object') return fallback;
      const img =
        typeof candidate.imageUrl === 'string' && isSafeUrl(candidate.imageUrl)
          ? candidate.imageUrl
          : '';
      return {
        id: typeof candidate.id === 'string' && candidate.id.trim() ? candidate.id : fallback.id,
        slotIndex: idx + 1,
        labelFr:
          typeof candidate.labelFr === 'string' && candidate.labelFr.trim()
            ? candidate.labelFr
            : fallback.labelFr,
        labelAr:
          typeof candidate.labelAr === 'string' && candidate.labelAr.trim()
            ? candidate.labelAr
            : fallback.labelAr,
        name: {
          fr: typeof candidate.name?.fr === 'string' ? candidate.name.fr : '',
          ar: typeof candidate.name?.ar === 'string' ? candidate.name.ar : '',
        },
        category: {
          fr: typeof candidate.category?.fr === 'string' ? candidate.category.fr : '',
          ar: typeof candidate.category?.ar === 'string' ? candidate.category.ar : '',
        },
        description: {
          fr: typeof candidate.description?.fr === 'string' ? candidate.description.fr : '',
          ar: typeof candidate.description?.ar === 'string' ? candidate.description.ar : '',
        },
        price: typeof candidate.price === 'string' ? candidate.price : String(candidate.price ?? ''),
        badge: {
          fr: typeof candidate.badge?.fr === 'string' ? candidate.badge.fr : '',
          ar: typeof candidate.badge?.ar === 'string' ? candidate.badge.ar : '',
        },
        imageUrl: img,
        gallery: Array.isArray(candidate.gallery)
          ? candidate.gallery.filter((u: unknown) => typeof u === 'string' && isSafeUrl(u))
          : [],
        sizes: Array.isArray(candidate.sizes)
          ? candidate.sizes.filter((s: unknown) => typeof s === 'string' && s.trim().length > 0)
          : [],
        colors: Array.isArray(candidate.colors)
          ? candidate.colors.filter((c: unknown) => typeof c === 'string' && c.trim().length > 0)
          : [],
      };
    });

    const currency =
      parsed.currency === 'EUR' ||
      parsed.currency === 'MAD' ||
      parsed.currency === 'USD' ||
      parsed.currency === 'DZD'
        ? parsed.currency
        : d.currency;

    const merged: SiteConfig = {
      brandName: typeof parsed.brandName === 'string' && parsed.brandName.trim() ? parsed.brandName : d.brandName,
      currency,
      hero: {
        title: typeof parsed.hero?.title === 'string' ? parsed.hero.title : d.hero.title,
        subtitleFr: typeof parsed.hero?.subtitleFr === 'string' ? parsed.hero.subtitleFr : d.hero.subtitleFr,
        subtitleAr: typeof parsed.hero?.subtitleAr === 'string' ? parsed.hero.subtitleAr : d.hero.subtitleAr,
        ctaLabel: {
          fr: typeof parsed.hero?.ctaLabel?.fr === 'string' ? parsed.hero.ctaLabel.fr : d.hero.ctaLabel.fr,
          ar: typeof parsed.hero?.ctaLabel?.ar === 'string' ? parsed.hero.ctaLabel.ar : d.hero.ctaLabel.ar,
        },
        imageUrl:
          typeof parsed.hero?.imageUrl === 'string' && isSafeUrl(parsed.hero.imageUrl)
            ? parsed.hero.imageUrl
            : d.hero.imageUrl,
      },
      collectionTitle: {
        fr: typeof parsed.collectionTitle?.fr === 'string' ? parsed.collectionTitle.fr : d.collectionTitle.fr,
        ar: typeof parsed.collectionTitle?.ar === 'string' ? parsed.collectionTitle.ar : d.collectionTitle.ar,
      },
      collectionSubtitle: {
        fr: typeof parsed.collectionSubtitle?.fr === 'string' ? parsed.collectionSubtitle.fr : d.collectionSubtitle.fr,
        ar: typeof parsed.collectionSubtitle?.ar === 'string' ? parsed.collectionSubtitle.ar : d.collectionSubtitle.ar,
      },
      articles: normalizedArticles,
      nouveautes: {
        eyebrow: {
          fr: typeof parsed.nouveautes?.eyebrow?.fr === 'string' ? parsed.nouveautes.eyebrow.fr : d.nouveautes.eyebrow.fr,
          ar: typeof parsed.nouveautes?.eyebrow?.ar === 'string' ? parsed.nouveautes.eyebrow.ar : d.nouveautes.eyebrow.ar,
        },
        title: {
          fr: typeof parsed.nouveautes?.title?.fr === 'string' ? parsed.nouveautes.title.fr : d.nouveautes.title.fr,
          ar: typeof parsed.nouveautes?.title?.ar === 'string' ? parsed.nouveautes.title.ar : d.nouveautes.title.ar,
        },
        subtitle: {
          fr: typeof parsed.nouveautes?.subtitle?.fr === 'string' ? parsed.nouveautes.subtitle.fr : d.nouveautes.subtitle.fr,
          ar: typeof parsed.nouveautes?.subtitle?.ar === 'string' ? parsed.nouveautes.subtitle.ar : d.nouveautes.subtitle.ar,
        },
        ctaLabel: {
          fr: typeof parsed.nouveautes?.ctaLabel?.fr === 'string' ? parsed.nouveautes.ctaLabel.fr : d.nouveautes.ctaLabel.fr,
          ar: typeof parsed.nouveautes?.ctaLabel?.ar === 'string' ? parsed.nouveautes.ctaLabel.ar : d.nouveautes.ctaLabel.ar,
        },
        imageUrl:
          typeof parsed.nouveautes?.imageUrl === 'string' && isSafeUrl(parsed.nouveautes.imageUrl)
            ? parsed.nouveautes.imageUrl
            : d.nouveautes.imageUrl,
      },
      about: {
        title: {
          fr: typeof parsed.about?.title?.fr === 'string' ? parsed.about.title.fr : d.about.title.fr,
          ar: typeof parsed.about?.title?.ar === 'string' ? parsed.about.title.ar : d.about.title.ar,
        },
        lead: {
          fr: typeof parsed.about?.lead?.fr === 'string' ? parsed.about.lead.fr : d.about.lead.fr,
          ar: typeof parsed.about?.lead?.ar === 'string' ? parsed.about.lead.ar : d.about.lead.ar,
        },
        body: {
          fr: typeof parsed.about?.body?.fr === 'string' ? parsed.about.body.fr : d.about.body.fr,
          ar: typeof parsed.about?.body?.ar === 'string' ? parsed.about.body.ar : d.about.body.ar,
        },
        imageUrl:
          typeof parsed.about?.imageUrl === 'string' && isSafeUrl(parsed.about.imageUrl)
            ? parsed.about.imageUrl
            : d.about.imageUrl,
        pillars: Array.isArray(parsed.about?.pillars) && parsed.about.pillars.length > 0
          ? parsed.about.pillars.slice(0, 4).map((p: { title?: { fr?: string; ar?: string }; body?: { fr?: string; ar?: string } }, i: number) => ({
              title: {
                fr: typeof p?.title?.fr === 'string' ? p.title.fr : d.about.pillars[i]?.title.fr || '',
                ar: typeof p?.title?.ar === 'string' ? p.title.ar : d.about.pillars[i]?.title.ar || '',
              },
              body: {
                fr: typeof p?.body?.fr === 'string' ? p.body.fr : d.about.pillars[i]?.body.fr || '',
                ar: typeof p?.body?.ar === 'string' ? p.body.ar : d.about.pillars[i]?.body.ar || '',
              },
            }))
          : d.about.pillars,
      },
      contact: {
        email: typeof parsed.contact?.email === 'string' ? parsed.contact.email : d.contact.email,
        phone: typeof parsed.contact?.phone === 'string' ? parsed.contact.phone : d.contact.phone,
        address: {
          fr: typeof parsed.contact?.address?.fr === 'string' ? parsed.contact.address.fr : d.contact.address.fr,
          ar: typeof parsed.contact?.address?.ar === 'string' ? parsed.contact.address.ar : d.contact.address.ar,
        },
        hours: {
          fr: typeof parsed.contact?.hours?.fr === 'string' ? parsed.contact.hours.fr : d.contact.hours.fr,
          ar: typeof parsed.contact?.hours?.ar === 'string' ? parsed.contact.hours.ar : d.contact.hours.ar,
        },
        socials: {
          instagram:
            typeof parsed.contact?.socials?.instagram === 'string' &&
            isSafeUrl(parsed.contact.socials.instagram)
              ? parsed.contact.socials.instagram
              : d.contact.socials.instagram,
          tiktok:
            typeof parsed.contact?.socials?.tiktok === 'string' &&
            isSafeUrl(parsed.contact.socials.tiktok)
              ? parsed.contact.socials.tiktok
              : d.contact.socials.tiktok,
          facebook:
            typeof parsed.contact?.socials?.facebook === 'string' &&
            isSafeUrl(parsed.contact.socials.facebook)
              ? parsed.contact.socials.facebook
              : d.contact.socials.facebook,
          whatsapp:
            typeof parsed.contact?.socials?.whatsapp === 'string' &&
            isSafeUrl(parsed.contact.socials.whatsapp)
              ? parsed.contact.socials.whatsapp
              : d.contact.socials.whatsapp,
        },
      },
      footerCopyright: {
        fr:
          typeof parsed.footerCopyright?.fr === 'string'
            ? parsed.footerCopyright.fr
            : d.footerCopyright.fr,
        ar:
          typeof parsed.footerCopyright?.ar === 'string'
            ? parsed.footerCopyright.ar
            : d.footerCopyright.ar,
      },
      theme: sanitizeTheme(parsed.theme),
    };

    return { config: merged, error: null };
  } catch {
    return { config: null, error: 'Impossible de lire ce fichier JSON.' };
  }
}

export function buildOrderReference(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MCH-${num}`;
}
