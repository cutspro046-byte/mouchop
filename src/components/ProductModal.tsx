import { Check, ChevronLeft, ChevronRight, ShoppingBag, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { UI_COPY } from '../data/defaultSiteConfig';
import { ArticleSlot, Language, OrderRecord, SiteConfig } from '../types/store';
import {
  buildOrderReference,
  CheckoutValidationErrors,
  formatPrice,
  getArticleGallery,
  getLocalizedText,
  parsePriceValue,
  validateCheckoutForm,
} from '../utils/storeLogic';

interface ProductModalProps {
  article: ArticleSlot | null;
  initialMode?: 'details' | 'order';
  currency: SiteConfig['currency'];
  lang: Language;
  onClose: () => void;
  onAddToCart: (article: ArticleSlot, size: string, color?: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

export function ProductModal({
  article,
  initialMode = 'details',
  currency,
  lang,
  onClose,
  onAddToCart,
  onPlaceOrder,
}: ProductModalProps) {
  const [mode, setMode] = useState<'details' | 'order' | 'success'>(initialMode);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [imageFailed, setImageFailed] = useState(false);

  // Order form fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [orderRef, setOrderRef] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setActiveImageIdx(0);
    setSelectedSize(article?.sizes[0] || '');
    setSelectedColor(article?.colors?.[0] || '');
    setImageFailed(false);
    setErrors({});
  }, [article, initialMode]);

  if (!article) return null;

  const copy = UI_COPY[lang];
  const slotLabel = lang === 'ar' ? article.labelAr : article.labelFr;
  const name = getLocalizedText(article.name, lang, slotLabel);
  const category = getLocalizedText(article.category, lang);
  const description = getLocalizedText(article.description, lang);
  const arabicDescription = article.description.ar.trim();
  const gallery = getArticleGallery(article);
  const currentImg = gallery[activeImageIdx] || article.imageUrl;
  const hasPrice = Boolean(article.price.trim());
  const unitPrice = parsePriceValue(article.price);
  const colors = article.colors || [];

  const handlePrev = () => {
    if (gallery.length <= 1) return;
    setImageFailed(false);
    setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNext = () => {
    if (gallery.length <= 1) return;
    setImageFailed(false);
    setActiveImageIdx((prev) => (prev + 1) % gallery.length);
  };

  const handleOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(
      {
        customerName,
        phone,
        city,
        address,
        size: selectedSize,
        requireSize: article.sizes.length > 0,
      },
      lang,
    );
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const ref = buildOrderReference();
    onPlaceOrder({
      id: ref,
      customerName: customerName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
      items: [
        {
          key: `${article.id}::${selectedSize || 'UNIQUE'}::${selectedColor || 'DEFAULT'}`,
          articleId: article.id,
          name: {
            fr: article.name.fr || article.labelFr,
            ar: article.name.ar || article.labelAr,
          },
          imageUrl: currentImg,
          price: unitPrice,
          size: selectedSize,
          color: selectedColor,
          quantity: 1,
        },
      ],
      total: unitPrice,
      currency,
      createdAt: new Date().toISOString(),
    });
    setOrderRef(ref);
    setCustomerName('');
    setPhone('');
    setCity('');
    setAddress('');
    setMode('success');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={name}
    >
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="relative grid w-full max-w-4xl grid-cols-1 overflow-y-auto md:overflow-hidden border shadow-2xl md:grid-cols-12"
        style={{
          backgroundColor: 'var(--mouchap-surface)',
          borderColor: 'var(--mouchap-border)',
          maxHeight: '92svh',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.actions.close}
          className="absolute top-3 end-3 z-20 inline-flex h-9 w-9 items-center justify-center border transition-colors hover:bg-[var(--mouchap-beige)] cursor-pointer"
          style={{
            backgroundColor: 'var(--mouchap-surface)',
            borderColor: 'var(--mouchap-border)',
            color: 'var(--mouchap-text)',
          }}
        >
          <X className="h-4 w-4" strokeWidth={1.6} />
        </button>

        {/* Left: Multi-photo Gallery */}
        <div
          className="flex flex-col md:col-span-6 border-b md:border-b-0 md:border-e"
          style={{
            backgroundColor: 'var(--mouchap-surface)',
            borderColor: 'var(--mouchap-border)',
          }}
        >
          <div
            className="relative aspect-[4/5] w-full overflow-hidden md:flex-1 md:min-h-[420px]"
            style={{ backgroundColor: 'var(--mouchap-beige)' }}
          >
            {currentImg && !imageFailed ? (
              <img
                src={currentImg}
                alt={`${name} (${activeImageIdx + 1}/${gallery.length})`}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-8">
                <span className="font-display text-2xl text-[var(--mouchap-muted)]">
                  {name}
                </span>
              </div>
            )}

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={lang === 'fr' ? 'Photo précédente' : 'الصورة السابقة'}
                  className="absolute top-1/2 start-3 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center bg-black/55 text-white transition-colors hover:bg-black/75 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={lang === 'fr' ? 'Photo suivante' : 'الصورة التالية'}
                  className="absolute top-1/2 end-3 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center bg-black/55 text-white transition-colors hover:bg-black/75 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" strokeWidth={1.8} />
                </button>
                <span className="pointer-events-none absolute bottom-3 end-3 bg-black/60 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-white">
                  {activeImageIdx + 1} / {gallery.length}
                </span>
              </>
            )}
          </div>

          {gallery.length > 1 && (
            <div
              className="flex gap-2 overflow-x-auto border-t p-3"
              style={{
                backgroundColor: 'var(--mouchap-surface)',
                borderColor: 'var(--mouchap-border)',
              }}
            >
              {gallery.map((imgUrl, idx) => {
                const active = idx === activeImageIdx;
                return (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => {
                      setImageFailed(false);
                      setActiveImageIdx(idx);
                    }}
                    aria-label={`${lang === 'fr' ? 'Photo' : 'صورة'} ${idx + 1}`}
                    aria-pressed={active}
                    className={`relative h-14 w-12 shrink-0 overflow-hidden border transition-opacity cursor-pointer ${
                      active ? 'opacity-100 ring-1 ring-[var(--mouchap-accent)]' : 'opacity-60 hover:opacity-100'
                    }`}
                    style={{
                      borderColor: active ? 'var(--mouchap-accent)' : 'var(--mouchap-border)',
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Details / Direct Commander Form / Confirmation */}
        <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 md:col-span-6 md:max-h-[92svh] md:overflow-y-auto">
          {mode === 'success' ? (
            <div className="flex flex-1 flex-col items-start justify-center gap-4 py-8">
              <span
                className="inline-flex h-11 w-11 items-center justify-center"
                style={{
                  backgroundColor: 'var(--mouchap-accent)',
                  color: 'var(--mouchap-accent-text)',
                }}
              >
                <Check className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <h3 className="font-display text-3xl font-normal text-[var(--mouchap-text)]">
                {copy.cart.orderSuccessTitle}
              </h3>
              <p className="text-[13px] tabular-nums text-[var(--mouchap-muted)]">
                {copy.cart.reference} · <strong className="text-[var(--mouchap-text)]">{orderRef}</strong>
              </p>
              <div
                className="w-full border p-4 text-[13px] leading-relaxed text-[var(--mouchap-muted)]"
                style={{
                  backgroundColor: 'var(--mouchap-bg)',
                  borderColor: 'var(--mouchap-border)',
                }}
              >
                <p className="font-medium text-[var(--mouchap-text)]">{name}</p>
                <p className="mt-1 tabular-nums">
                  {selectedSize ? `${copy.cart.sizeLabel}: ${selectedSize}` : ''}
                  {selectedColor ? ` · ${copy.cart.colorLabel}: ${selectedColor}` : ''}
                  {hasPrice ? ` · ${formatPrice(article.price, currency, lang)}` : ''}
                </p>
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--mouchap-muted)]">
                {copy.cart.orderSuccessBody}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 min-h-[46px] px-7 text-[13px] font-medium tracking-[0.04em] cursor-pointer"
                style={{
                  backgroundColor: 'var(--mouchap-accent)',
                  color: 'var(--mouchap-accent-text)',
                }}
              >
                {copy.actions.close}
              </button>
            </div>
          ) : mode === 'order' ? (
            <form onSubmit={handleOrderSubmit} noValidate className="flex flex-col gap-4 pt-1">
              <div className="flex items-start justify-between gap-3 border-b pb-3 pe-8" style={{ borderColor: 'var(--mouchap-border)' }}>
                <div>
                  <button
                    type="button"
                    onClick={() => setMode('details')}
                    className="mb-1 text-[12px] text-[var(--mouchap-muted)] underline underline-offset-4 hover:text-[var(--mouchap-text)] cursor-pointer"
                  >
                    {copy.actions.back}
                  </button>
                  <h2 className="font-display text-2xl font-normal leading-tight text-[var(--mouchap-text)]">
                    {name}
                  </h2>
                  {hasPrice && (
                    <p className="mt-1 text-[16px] font-semibold tabular-nums text-[var(--mouchap-text)]">
                      {formatPrice(article.price, currency, lang)}
                    </p>
                  )}
                </div>
              </div>

              {/* Size picker inside Order form */}
              {article.sizes.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {copy.cart.sizeLabel} *
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {article.sizes.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => {
                            setSelectedSize(size);
                            if (errors.size) setErrors((prev) => ({ ...prev, size: undefined }));
                          }}
                          aria-pressed={active}
                          className="min-h-[38px] min-w-[44px] border px-3 text-[12px] font-medium transition-colors cursor-pointer"
                          style={{
                            borderColor: active ? 'var(--mouchap-accent)' : 'var(--mouchap-border)',
                            backgroundColor: active ? 'var(--mouchap-accent)' : 'transparent',
                            color: active ? 'var(--mouchap-accent-text)' : 'var(--mouchap-text)',
                          }}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                  {errors.size && <p className="text-[12px] text-[#E58080]">{errors.size}</p>}
                </div>
              )}

              {/* Optional Color picker */}
              {colors.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {copy.cart.colorLabel}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color) => {
                      const active = selectedColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          aria-pressed={active}
                          className="min-h-[36px] border px-3 text-[12px] font-medium transition-colors cursor-pointer"
                          style={{
                            borderColor: active ? 'var(--mouchap-accent)' : 'var(--mouchap-border)',
                            backgroundColor: active ? 'var(--mouchap-accent)' : 'transparent',
                            color: active ? 'var(--mouchap-accent-text)' : 'var(--mouchap-text)',
                          }}
                        >
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="order-fullname" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                  {copy.cart.fullName} *
                </label>
                <input
                  id="order-fullname"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.customerName) setErrors((prev) => ({ ...prev, customerName: undefined }));
                  }}
                  placeholder={lang === 'fr' ? 'Ex : Youssef El Amrani' : 'مثال: يوسف العمراني'}
                  className="min-h-[42px] w-full border px-3.5 text-[14px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)]"
                  style={{
                    backgroundColor: 'var(--mouchap-bg)',
                    borderColor: errors.customerName ? '#E58080' : 'var(--mouchap-border)',
                  }}
                />
                {errors.customerName && <p className="text-[12px] text-[#E58080]">{errors.customerName}</p>}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="order-phone" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {copy.cart.phone} *
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="06 00 00 00 00"
                    className="min-h-[42px] w-full border px-3.5 text-[14px] tabular-nums text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)]"
                    style={{
                      backgroundColor: 'var(--mouchap-bg)',
                      borderColor: errors.phone ? '#E58080' : 'var(--mouchap-border)',
                    }}
                  />
                  {errors.phone && <p className="text-[12px] text-[#E58080]">{errors.phone}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="order-city" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {copy.cart.city} *
                  </label>
                  <input
                    id="order-city"
                    type="text"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
                    }}
                    placeholder={lang === 'fr' ? 'Casablanca, Rabat...' : 'الدار البيضاء، الرباط...'}
                    className="min-h-[42px] w-full border px-3.5 text-[14px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)]"
                    style={{
                      backgroundColor: 'var(--mouchap-bg)',
                      borderColor: errors.city ? '#E58080' : 'var(--mouchap-border)',
                    }}
                  />
                  {errors.city && <p className="text-[12px] text-[#E58080]">{errors.city}</p>}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="order-address" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                  {copy.cart.address} *
                </label>
                <textarea
                  id="order-address"
                  rows={2}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
                  }}
                  placeholder={lang === 'fr' ? 'Quartier, rue, numéro...' : 'الحي، الشارع، الرقم...'}
                  className="w-full resize-none border p-3 text-[14px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)]"
                  style={{
                    backgroundColor: 'var(--mouchap-bg)',
                    borderColor: errors.address ? '#E58080' : 'var(--mouchap-border)',
                  }}
                />
                {errors.address && <p className="text-[12px] text-[#E58080]">{errors.address}</p>}
              </div>

              <p className="text-[12px] text-[var(--mouchap-muted)]">
                {copy.cart.shippingNote}
              </p>

              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: 'var(--mouchap-accent)',
                  color: 'var(--mouchap-accent-text)',
                }}
              >
                {copy.actions.confirmOrder}
                {hasPrice ? ` · ${formatPrice(article.price, currency, lang)}` : ''}
              </button>
            </form>
          ) : (
            <>
              <div className="pe-8">
                {category && (
                  <p className="text-[12px] tracking-[0.06em] text-[var(--mouchap-muted)]">
                    {category}
                  </p>
                )}
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-normal leading-tight text-[var(--mouchap-text)]">
                  {name}
                </h2>
                {hasPrice ? (
                  <p className="mt-2.5 text-xl font-semibold tabular-nums text-[var(--mouchap-text)]">
                    {formatPrice(article.price, currency, lang)}
                  </p>
                ) : (
                  <p className="mt-2.5 text-[14px] font-medium text-[var(--mouchap-muted)]">
                    {lang === 'fr' ? 'Prix sur demande' : 'السعر عند الطلب'}
                  </p>
                )}
                {arabicDescription ? (
                  <div
                    dir="rtl"
                    className="mt-4 whitespace-pre-line text-[13.5px] leading-[1.85] text-[var(--mouchap-muted)] text-start"
                    style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}
                  >
                    {arabicDescription}
                  </div>
                ) : (
                  description && (
                    <p className="mt-4 whitespace-pre-line text-[13.5px] leading-[1.7] text-[var(--mouchap-muted)]">
                      {description}
                    </p>
                  )
                )}

                {colors.length > 0 && (
                  <div className="mt-5">
                    <p className="text-[12px] font-medium text-[var(--mouchap-text)]">
                      {copy.cart.colorLabel}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {colors.map((color) => {
                        const active = selectedColor === color;
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setSelectedColor(color)}
                            aria-pressed={active}
                            className="min-h-[36px] border px-3 text-[12px] font-medium transition-colors cursor-pointer"
                            style={{
                              borderColor: active ? 'var(--mouchap-accent)' : 'var(--mouchap-border)',
                              backgroundColor: active ? 'var(--mouchap-accent)' : 'transparent',
                              color: active ? 'var(--mouchap-accent-text)' : 'var(--mouchap-text)',
                            }}
                          >
                            {color}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {article.sizes.length > 0 && (
                  <div className="mt-5">
                    <p className="text-[12px] font-medium text-[var(--mouchap-text)]">
                      {copy.cart.sizeLabel}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {article.sizes.map((size) => {
                        const active = selectedSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            aria-pressed={active}
                            className="min-h-[38px] min-w-[44px] border px-3 text-[12px] font-medium transition-colors cursor-pointer"
                            style={{
                              borderColor: active ? 'var(--mouchap-accent)' : 'var(--mouchap-border)',
                              backgroundColor: active ? 'var(--mouchap-accent)' : 'transparent',
                              color: active ? 'var(--mouchap-accent-text)' : 'var(--mouchap-text)',
                            }}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('order')}
                  className="flex min-h-[48px] w-full items-center justify-center text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--mouchap-accent)',
                    color: 'var(--mouchap-accent-text)',
                  }}
                >
                  {copy.actions.orderNow}
                </button>

                {hasPrice && (
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(article, selectedSize, selectedColor);
                      onClose();
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border text-[13px] font-medium tracking-[0.03em] transition-colors hover:bg-[var(--mouchap-beige)] cursor-pointer"
                    style={{
                      borderColor: 'var(--mouchap-border)',
                      color: 'var(--mouchap-text)',
                    }}
                  >
                    <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                    <span>{copy.actions.addToCart}</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
