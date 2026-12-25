export type Language = 'fr' | 'ar';

export interface BilingualText {
  fr: string;
  ar: string;
}

export interface ArticleSlot {
  id: string;
  slotIndex: number;
  labelFr: string;
  labelAr: string;
  name: BilingualText;
  category: BilingualText;
  description: BilingualText;
  price: string;
  badge: BilingualText;
  imageUrl: string;
  gallery?: string[];
  sizes: string[];
  colors?: string[];
}

export interface ThemePalette {
  id: string;
  nameFr: string;
  nameAr: string;
  background: string;
  surface: string;
  beige: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  border: string;
  sand: string;
}

export interface SocialLinks {
  instagram: string;
  tiktok: string;
  facebook: string;
  whatsapp: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: BilingualText;
  hours: BilingualText;
  socials: SocialLinks;
}

export interface HeroContent {
  title: string;
  subtitleFr: string;
  subtitleAr: string;
  ctaLabel: BilingualText;
  imageUrl: string;
}

export interface NouveautesContent {
  eyebrow: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  ctaLabel: BilingualText;
  imageUrl: string;
}

export interface AboutPillar {
  title: BilingualText;
  body: BilingualText;
}

export interface AboutContent {
  title: BilingualText;
  lead: BilingualText;
  body: BilingualText;
  imageUrl: string;
  pillars: AboutPillar[];
}

export interface SiteConfig {
  brandName: string;
  currency: 'EUR' | 'MAD' | 'USD' | 'DZD';
  hero: HeroContent;
  collectionTitle: BilingualText;
  collectionSubtitle: BilingualText;
  articles: ArticleSlot[];
  nouveautes: NouveautesContent;
  about: AboutContent;
  contact: ContactInfo;
  footerCopyright: BilingualText;
  theme: ThemePalette;
}

export interface CartItem {
  key: string;
  articleId: string;
  name: BilingualText;
  imageUrl: string;
  price: number;
  size: string;
  color?: string;
  quantity: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  items: CartItem[];
  total: number;
  currency: SiteConfig['currency'];
  createdAt: string;
}
