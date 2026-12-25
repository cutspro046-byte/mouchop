import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { UI_COPY } from '../data/defaultSiteConfig';
import { CartItem, Language, OrderRecord, SiteConfig } from '../types/store';
import {
  buildOrderReference,
  calculateCartTotals,
  CheckoutValidationErrors,
  formatPrice,
  getLocalizedText,
  validateCheckoutForm,
} from '../utils/storeLogic';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: SiteConfig['currency'];
  lang: Language;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  currency,
  lang,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const copy = UI_COPY[lang];
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [lastOrderRef, setLastOrderRef] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});

  if (!open) return null;

  const { subtotal, count } = calculateCartTotals(items);

  const handleClose = () => {
    if (step === 'success') setStep('cart');
    onClose();
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(
      { customerName, phone, city, address },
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
      items: [...items],
      total: subtotal,
      currency,
      createdAt: new Date().toISOString(),
    });
    setLastOrderRef(ref);
    setCustomerName('');
    setPhone('');
    setCity('');
    setAddress('');
    setStep('success');
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={copy.cart.title}>
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <aside
        className="absolute inset-y-0 end-0 flex w-full max-w-[440px] flex-col border-s shadow-2xl"
        style={{
          backgroundColor: 'var(--mouchap-surface)',
          borderColor: 'var(--mouchap-border)',
        }}
      >
        <div
          className="flex h-16 items-center justify-between border-b px-6"
          style={{ borderColor: 'var(--mouchap-border)' }}
        >
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-2xl font-normal text-[var(--mouchap-text)]">
              {step === 'checkout' ? copy.cart.checkoutTitle : copy.cart.title}
            </h2>
            {step === 'cart' && count > 0 && (
              <span className="text-[12px] tabular-nums text-[var(--mouchap-muted)]">
                ({count})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.actions.close}
            className="inline-flex h-10 w-10 items-center justify-center text-[var(--mouchap-text)] transition-colors hover:bg-[var(--mouchap-beige)] cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'success' ? (
            <div className="flex h-full min-h-[280px] flex-col items-start justify-center gap-4">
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
              <p className="text-[14px] tabular-nums text-[var(--mouchap-muted)]">
                {copy.cart.reference} · <strong className="text-[var(--mouchap-text)]">{lastOrderRef}</strong>
              </p>
              <p className="text-[14px] leading-relaxed text-[var(--mouchap-muted)]">
                {copy.cart.orderSuccessBody}
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-4 min-h-[46px] px-7 text-[13px] font-medium tracking-[0.04em] cursor-pointer"
                style={{
                  backgroundColor: 'var(--mouchap-accent)',
                  color: 'var(--mouchap-accent-text)',
                }}
              >
                {copy.actions.continueShopping}
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="mouchap-checkout-form" onSubmit={handleCheckoutSubmit} noValidate className="flex flex-col gap-5">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-fit text-[13px] text-[var(--mouchap-muted)] underline underline-offset-4 hover:text-[var(--mouchap-text)] cursor-pointer"
              >
                {copy.actions.back}
              </button>

              <div className="flex flex-col gap-2">
                <label htmlFor="checkout-name" className="text-[13px] font-medium text-[var(--mouchap-text)]">
                  {copy.cart.fullName}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="min-h-[44px] w-full border px-3.5 text-[14px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)]"
                  style={{
                    backgroundColor: 'var(--mouchap-bg)',
                    borderColor: errors.customerName ? '#E58080' : 'var(--mouchap-border)',
                  }}
                />
                {errors.customerName && (
                  <p className="text-[12px] text-[#E58080]">{errors.customerName}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="checkout-phone" className="text-[13px] font-medium text-[var(--mouchap-text)]">
                  {copy.cart.phone}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-[44px] w-full border px-3.5 text-[14px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)]"
                  style={{
                    backgroundColor: 'var(--mouchap-bg)',
                    borderColor: errors.phone ? '#E58080' : 'var(--mouchap-border)',
                  }}
                />
                {errors.phone && (
                  <p className="text-[12px] text-[#E58080]">{errors.phone}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="checkout-city" className="text-[13px] font-medium text-[var(--mouchap-text)]">
                  {copy.cart.city}
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="min-h-[44px] w-full border px-3.5 text-[14px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)]"
                  style={{
                    backgroundColor: 'var(--mouchap-bg)',
                    borderColor: errors.city ? '#E58080' : 'var(--mouchap-border)',
                  }}
                />
                {errors.city && (
                  <p className="text-[12px] text-[#E58080]">{errors.city}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="checkout-address" className="text-[13px] font-medium text-[var(--mouchap-text)]">
                  {copy.cart.address}
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full border p-3.5 text-[14px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)]"
                  style={{
                    backgroundColor: 'var(--mouchap-bg)',
                    borderColor: errors.address ? '#E58080' : 'var(--mouchap-border)',
                  }}
                />
                {errors.address && (
                  <p className="text-[12px] text-[#E58080]">{errors.address}</p>
                )}
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
              <ShoppingBag className="h-9 w-9 text-[var(--mouchap-muted)]/60" strokeWidth={1.3} />
              <h3 className="mt-5 font-display text-2xl font-normal text-[var(--mouchap-text)]">
                {copy.cart.emptyTitle}
              </h3>
              <p className="mt-2 max-w-[280px] text-[14px] leading-relaxed text-[var(--mouchap-muted)]">
                {copy.cart.emptyBody}
              </p>
              <a
                href="#boutique"
                onClick={handleClose}
                className="mt-7 inline-flex min-h-[44px] items-center justify-center border px-6 text-[13px] font-medium text-[var(--mouchap-text)] transition-colors hover:bg-[var(--mouchap-beige)]"
                style={{ borderColor: 'var(--mouchap-border)' }}
              >
                {copy.actions.continueShopping}
              </a>
            </div>
          ) : (
            <ul className="flex flex-col divide-y" style={{ borderColor: 'var(--mouchap-border)' }}>
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-4 py-5 first:pt-0 border-b last:border-b-0"
                  style={{ borderColor: 'var(--mouchap-border)' }}
                >
                  <div
                    className="h-24 w-[76px] shrink-0 overflow-hidden border"
                    style={{
                      backgroundColor: 'var(--mouchap-beige)',
                      borderColor: 'var(--mouchap-border)',
                    }}
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={getLocalizedText(item.name, lang)}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[11px] text-[var(--mouchap-muted)]">
                        Mouchap
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-medium text-[var(--mouchap-text)]">
                          {getLocalizedText(item.name, lang)}
                        </p>
                        {(item.size || item.color) && (
                          <p className="mt-0.5 text-[12px] text-[var(--mouchap-muted)]">
                            {item.size ? `${copy.cart.sizeLabel} · ${item.size}` : ''}
                            {item.size && item.color ? ' · ' : ''}
                            {item.color ? `${item.color}` : ''}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`${copy.actions.remove} ${getLocalizedText(item.name, lang)}`}
                        className="p-1 text-[var(--mouchap-muted)] transition-colors hover:text-[var(--mouchap-text)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div
                        className="inline-flex items-center border"
                        style={{ borderColor: 'var(--mouchap-border)' }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={lang === 'fr' ? 'Réduire la quantité' : 'إنقاص الكمية'}
                          className="flex h-8 w-8 items-center justify-center text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                        <span className="min-w-[30px] text-center text-[13px] font-medium tabular-nums text-[var(--mouchap-text)]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={lang === 'fr' ? 'Augmenter la quantité' : 'زيادة الكمية'}
                          className="flex h-8 w-8 items-center justify-center text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      </div>

                      <span className="text-[14px] font-medium tabular-nums text-[var(--mouchap-text)]">
                        {formatPrice(item.price * item.quantity, currency, lang)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && step !== 'success' && (
          <div
            className="border-t px-6 py-5"
            style={{
              backgroundColor: 'var(--mouchap-bg)',
              borderColor: 'var(--mouchap-border)',
            }}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] text-[var(--mouchap-muted)]">
                {copy.cart.subtotal}
              </span>
              <span
                data-testid="cart-subtotal"
                className="text-[18px] font-medium tabular-nums text-[var(--mouchap-text)]"
              >
                {formatPrice(subtotal, currency, lang)}
              </span>
            </div>
            <p className="mt-1.5 text-[12px] text-[var(--mouchap-muted)]">
              {copy.cart.shippingNote}
            </p>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: 'var(--mouchap-accent)',
                  color: 'var(--mouchap-accent-text)',
                }}
              >
                {copy.actions.checkout}
              </button>
            ) : (
              <button
                type="submit"
                form="mouchap-checkout-form"
                className="mt-4 flex min-h-[48px] w-full items-center justify-center text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: 'var(--mouchap-accent)',
                  color: 'var(--mouchap-accent-text)',
                }}
              >
                {copy.actions.confirmOrder}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
