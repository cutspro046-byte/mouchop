import { Check, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { UI_COPY } from '../data/defaultSiteConfig';
import { ContactInfo, ContactMessage, Language } from '../types/store';
import {
  ContactValidationErrors,
  getLocalizedText,
  isSafeUrl,
  validateContactForm,
} from '../utils/storeLogic';

interface ContactSectionProps {
  contact: ContactInfo;
  lang: Language;
  onSubmitMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
}

export function ContactSection({
  contact,
  lang,
  onSubmitMessage,
}: ContactSectionProps) {
  const copy = UI_COPY[lang];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm({ name, email, message }, lang);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    onSubmitMessage({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });
    setName('');
    setEmail('');
    setMessage('');
    setSubmitted(true);
  };

  const socialLinks = [
    {
      label: 'Instagram',
      display: 'mouchap.official',
      href: contact.socials.instagram,
    },
    {
      label: 'WhatsApp',
      display: 'WhatsApp',
      href: contact.socials.whatsapp,
    },
  ].filter((item) => item.href.trim() && isSafeUrl(item.href));

  return (
    <section
      id="contact"
      className="w-full border-t"
      style={{
        backgroundColor: 'var(--mouchap-surface)',
        borderColor: 'var(--mouchap-border)',
      }}
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Contact Information */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10">
            <div>
              <h2
                className="font-display font-normal leading-[1.12] text-[var(--mouchap-text)]"
                style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)' }}
              >
                {copy.contact.heading}
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[var(--mouchap-muted)]">
                {copy.contact.subheading}
              </p>

              <dl className="mt-10 flex flex-col gap-6 border-t pt-8" style={{ borderColor: 'var(--mouchap-border)' }}>
                <div className="flex items-start gap-4">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mouchap-muted)]" strokeWidth={1.6} />
                  <div>
                    <dt className="text-[12px] text-[var(--mouchap-muted)]">{copy.contact.emailLabel}</dt>
                    <dd className="mt-0.5 text-[15px] text-[var(--mouchap-text)]">
                      <a href={`mailto:${contact.email}`} className="hover:underline underline-offset-4">
                        {contact.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mouchap-muted)]" strokeWidth={1.6} />
                  <div>
                    <dt className="text-[12px] text-[var(--mouchap-muted)]">{copy.contact.phoneLabel}</dt>
                    <dd className="mt-0.5 text-[15px] tabular-nums text-[var(--mouchap-text)]" dir="ltr">
                      <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="hover:underline underline-offset-4">
                        {contact.phone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mouchap-muted)]" strokeWidth={1.6} />
                  <div>
                    <dt className="text-[12px] text-[var(--mouchap-muted)]">{copy.contact.addressLabel}</dt>
                    <dd className="mt-0.5 text-[15px] text-[var(--mouchap-text)]">
                      {getLocalizedText(contact.address, lang)}
                    </dd>
                    <p className="mt-1 text-[13px] text-[var(--mouchap-muted)]">
                      {getLocalizedText(contact.hours, lang)}
                    </p>
                  </div>
                </div>
              </dl>
            </div>

            {socialLinks.length > 0 && (
              <div className="border-t pt-6" style={{ borderColor: 'var(--mouchap-border)' }}>
                <p className="text-[12px] text-[var(--mouchap-muted)]">{copy.contact.socialsLabel}</p>
                <div className="mt-3 flex flex-wrap items-center gap-6">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mouchap-nav-link inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--mouchap-text)]"
                    >
                      {social.label === 'Instagram' && <Instagram className="h-3.5 w-3.5" strokeWidth={1.6} />}
                      {social.label === 'WhatsApp' && <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} />}
                      <span dir="ltr">{social.display}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div
              className="border p-6 sm:p-10"
              style={{
                backgroundColor: 'var(--mouchap-bg)',
                borderColor: 'var(--mouchap-border)',
              }}
            >
              {submitted ? (
                <div className="flex min-h-[300px] flex-col items-start justify-center gap-4">
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center"
                    style={{
                      backgroundColor: 'var(--mouchap-accent)',
                      color: 'var(--mouchap-accent-text)',
                    }}
                  >
                    <Check className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <h3 className="font-display text-3xl font-normal text-[var(--mouchap-text)]">
                    {copy.contact.sentTitle}
                  </h3>
                  <p className="max-w-md text-[15px] leading-relaxed text-[var(--mouchap-muted)]">
                    {copy.contact.sentBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 min-h-[42px] border px-5 py-2 text-[13px] font-medium text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)] transition-colors cursor-pointer"
                    style={{ borderColor: 'var(--mouchap-border)' }}
                  >
                    {lang === 'fr' ? 'Envoyer un autre message' : 'إرسال رسالة أخرى'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="contact-name" className="text-[13px] font-medium text-[var(--mouchap-text)]">
                        {copy.contact.formName}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder={copy.contact.formNamePlaceholder}
                        className="min-h-[46px] w-full border bg-transparent px-4 text-[15px] text-[var(--mouchap-text)] placeholder:text-[var(--mouchap-muted)]/60 focus:outline-none focus:border-[var(--mouchap-accent)] transition-colors"
                        style={{
                          backgroundColor: 'var(--mouchap-surface)',
                          borderColor: errors.name ? '#E58080' : 'var(--mouchap-border)',
                        }}
                      />
                      {errors.name && (
                        <p className="text-[12px] text-[#E58080]" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="contact-email" className="text-[13px] font-medium text-[var(--mouchap-text)]">
                        {copy.contact.formEmail}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        dir="ltr"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder={copy.contact.formEmailPlaceholder}
                        className="min-h-[46px] w-full border bg-transparent px-4 text-[15px] text-[var(--mouchap-text)] placeholder:text-[var(--mouchap-muted)]/60 focus:outline-none focus:border-[var(--mouchap-accent)] transition-colors"
                        style={{
                          backgroundColor: 'var(--mouchap-surface)',
                          borderColor: errors.email ? '#E58080' : 'var(--mouchap-border)',
                        }}
                      />
                      {errors.email && (
                        <p className="text-[12px] text-[#E58080]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="contact-message" className="text-[13px] font-medium text-[var(--mouchap-text)]">
                      {copy.contact.formMessage}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder={copy.contact.formMessagePlaceholder}
                      className="w-full resize-y border bg-transparent p-4 text-[15px] text-[var(--mouchap-text)] placeholder:text-[var(--mouchap-muted)]/60 focus:outline-none focus:border-[var(--mouchap-accent)] transition-colors"
                      style={{
                        backgroundColor: 'var(--mouchap-surface)',
                        borderColor: errors.message ? '#E58080' : 'var(--mouchap-border)',
                      }}
                    />
                    {errors.message && (
                      <p className="text-[12px] text-[#E58080]" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] items-center justify-center px-8 py-3 text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-90 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--mouchap-accent)',
                        color: 'var(--mouchap-accent-text)',
                      }}
                    >
                      {copy.actions.send}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
