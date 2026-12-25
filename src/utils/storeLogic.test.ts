import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import {
  addToCart,
  calculateCartTotals,
  clearArticleSlot,
  formatPrice,
  isArticlePopulated,
  isSafeUrl,
  parseImportedConfig,
  removeFromCart,
  updateCartQuantity,
  validateCheckoutForm,
  validateContactForm,
} from './storeLogic';

test('default config ships with 2 populated articles, photo-free lower sections, and Casablanca contact details', () => {
  assert.equal(DEFAULT_SITE_CONFIG.articles.length, 2);
  assert.equal(DEFAULT_SITE_CONFIG.currency, 'MAD');

  const [a1, a2] = DEFAULT_SITE_CONFIG.articles;
  assert.equal(isArticlePopulated(a1), true);
  assert.equal(a1.price, '299');
  assert.ok((a1.gallery?.length || 0) >= 5);
  assert.ok(a1.description.ar.length > 20);

  assert.equal(isArticlePopulated(a2), true);
  assert.equal(a2.labelFr, 'Article 02');
  assert.ok((a2.gallery?.length || 0) >= 10);
  assert.ok(a2.name.fr.length > 5);
  assert.ok(a2.description.ar.length > 20);

  assert.equal(DEFAULT_SITE_CONFIG.hero.imageUrl, '');
  assert.equal(DEFAULT_SITE_CONFIG.nouveautes.imageUrl, '');
  assert.equal(DEFAULT_SITE_CONFIG.about.imageUrl, '');
  assert.equal(DEFAULT_SITE_CONFIG.theme.id, 'noir-or');
  assert.equal(DEFAULT_SITE_CONFIG.theme.background, '#0B0B0A');
  assert.equal(DEFAULT_SITE_CONFIG.theme.accent, '#D4AF37');

  assert.equal(DEFAULT_SITE_CONFIG.contact.email, 'hmoukabil@gmail.com');
  assert.equal(DEFAULT_SITE_CONFIG.contact.phone, '212789952859');
  assert.equal(DEFAULT_SITE_CONFIG.contact.address.fr, 'Casablanca');
  assert.equal(DEFAULT_SITE_CONFIG.contact.socials.instagram, 'https://instagram.com/mouchap.official');
  assert.equal(DEFAULT_SITE_CONFIG.contact.socials.tiktok, '');
  assert.equal(DEFAULT_SITE_CONFIG.contact.socials.facebook, '');
});

test('isArticlePopulated detects populated vs cleared cards accurately', () => {
  const filled = DEFAULT_SITE_CONFIG.articles[1];
  assert.equal(isArticlePopulated(filled), true);
  assert.equal(isArticlePopulated(clearArticleSlot(filled)), false);
});

test('cart add, increment, decrement, remove, and totals work reliably', () => {
  const product = {
    ...DEFAULT_SITE_CONFIG.articles[0],
    name: { fr: 'Veste Lin', ar: 'سترة كتان' },
    price: '89.50',
    sizes: ['S', 'M', 'L'],
  };

  let items = addToCart([], product, 'M', 1);
  assert.equal(items.length, 1);
  items = addToCart(items, product, 'M', 2);
  assert.equal(items[0].quantity, 3);

  items = addToCart(items, product, 'L', 1);
  assert.equal(items.length, 2);

  let totals = calculateCartTotals(items);
  assert.equal(totals.count, 4);
  assert.equal(totals.subtotal, 358);

  items = updateCartQuantity(items, items[1].key, -1);
  assert.equal(items.length, 1);

  totals = calculateCartTotals(items);
  assert.equal(totals.count, 3);

  items = removeFromCart(items, items[0].key);
  assert.equal(items.length, 0);
});

test('formatPrice handles currencies and locales cleanly', () => {
  assert.match(formatPrice(120, 'EUR', 'fr'), /120.*€/);
  assert.match(formatPrice(95, 'USD', 'fr'), /\$95/);
  assert.match(formatPrice(450, 'MAD', 'ar'), /450.*DH/);
});

test('isSafeUrl blocks javascript and html data URIs while allowing valid links', () => {
  assert.equal(isSafeUrl('https://example.com/img.jpg'), true);
  assert.equal(isSafeUrl('/src/assets/images/hero.jpg'), true);
  assert.equal(isSafeUrl('data:image/webp;base64,abcd1234'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('//evil.example/script.js'), false);
});

test('contact and checkout validators reject invalid input and pass valid input', () => {
  const badContact = validateContactForm({ name: 'A', email: 'bad', message: 'Hi' }, 'fr');
  assert.ok(badContact.name);
  assert.ok(badContact.email);
  assert.ok(badContact.message);

  const okContact = validateContactForm(
    { name: 'Amine', email: 'amine@example.com', message: 'Bonjour Mouchap, super site.' },
    'fr',
  );
  assert.deepEqual(okContact, {});

  const badCheckout = validateCheckoutForm(
    { customerName: '', phone: '12', city: '', address: '1' },
    'ar',
  );
  assert.ok(badCheckout.customerName);
  assert.ok(badCheckout.phone);
  assert.ok(badCheckout.city);
  assert.ok(badCheckout.address);
});

test('parseImportedConfig preserves imported articles and sanitizes unsafe URLs and colors', () => {
  const invalidJson = parseImportedConfig('{not valid');
  assert.equal(invalidJson.config, null);
  assert.ok(invalidJson.error);

  const payload = JSON.stringify({
    brandName: 'Mouchap Test',
    currency: 'MAD',
    theme: { background: 'red', accent: '#222222' },
    articles: [
      {
        name: { fr: 'Robe Sable', ar: 'فستان رملي' },
        price: '390',
        imageUrl: 'javascript:alert(1)',
      },
      {
        name: { fr: 'Ensemble Lin', ar: 'طقم كتان' },
        price: '299',
        imageUrl: 'https://example.com/item.jpg',
      },
    ],
  });

  const parsed = parseImportedConfig(payload);
  assert.equal(parsed.error, null);
  assert.ok(parsed.config);
  assert.equal(parsed.config.articles.length, 2);
  assert.equal(parsed.config.articles[0].imageUrl, '');
  assert.equal(parsed.config.articles[0].name.fr, 'Robe Sable');
  assert.equal(parsed.config.articles[1].name.fr, 'Ensemble Lin');
  assert.equal(parsed.config.theme.background, DEFAULT_SITE_CONFIG.theme.background);
  assert.equal(parsed.config.theme.accent, '#222222');
});
