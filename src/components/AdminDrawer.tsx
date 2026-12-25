import {
  Download,
  ImagePlus,
  LogOut,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { THEME_PRESETS, UI_COPY } from '../data/defaultSiteConfig';
import {
  ArticleSlot,
  ContactMessage,
  Language,
  OrderRecord,
  SiteConfig,
  ThemePalette,
} from '../types/store';
import { readImageAsOptimizedDataUrl } from '../utils/imageUtils';
import {
  clearArticleSlot,
  formatPrice,
  isArticlePopulated,
  isSafeUrl,
  parseImportedConfig,
} from '../utils/storeLogic';

type AdminTab = 'articles' | 'content' | 'colors' | 'contact' | 'backup';

interface AdminDrawerProps {
  open: boolean;
  initialSlotId?: string | null;
  onClose: () => void;
  config: SiteConfig;
  onUpdateConfig: (next: SiteConfig) => void;
  onResetConfig: () => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  isAdminMode: boolean;
  onToggleAdminMode: (val: boolean) => void;
  messages: ContactMessage[];
  orders: OrderRecord[];
  adminEmail?: string | null;
  onLogout: () => void;
  onDeleteOrder: (orderId: string) => void;
  onClearMessages: () => void;
  onNotify: (msg: string) => void;
}

const INPUT_CLASS =
  'min-h-[42px] w-full border px-3 text-[13px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)] transition-colors';

const TEXTAREA_CLASS =
  'w-full resize-y border p-3 text-[13px] text-[var(--mouchap-text)] focus:outline-none focus:border-[var(--mouchap-accent)] transition-colors';

export function AdminDrawer({
  open,
  initialSlotId,
  onClose,
  config,
  onUpdateConfig,
  onResetConfig,
  lang,
  onChangeLang,
  isAdminMode,
  onToggleAdminMode,
  messages,
  orders,
  adminEmail,
  onLogout,
  onDeleteOrder,
  onClearMessages,
  onNotify,
}: AdminDrawerProps) {
  const copy = UI_COPY[lang];
  const [tab, setTab] = useState<AdminTab>('articles');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(config.articles[0]?.id || 'article-01');
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && initialSlotId) {
      setTab('articles');
      setSelectedSlotId(initialSlotId);
    }
  }, [open, initialSlotId]);

  if (!open) return null;

  const activeArticle =
    config.articles.find((a) => a.id === selectedSlotId) || config.articles[0];

  const patchArticle = (patch: Partial<ArticleSlot>) => {
    onUpdateConfig({
      ...config,
      articles: config.articles.map((a) =>
        a.id === activeArticle.id ? { ...a, ...patch } : a,
      ),
    });
  };

  const handleImageFile = async (
    e: ChangeEvent<HTMLInputElement>,
    onResolved: (url: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const optimized = await readImageAsOptimizedDataUrl(file);
      onResolved(optimized);
      onNotify(lang === 'fr' ? 'Image importée.' : 'تم رفع الصورة.');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Erreur d’import.');
    }
    e.target.value = '';
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mouchap-config.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(lang === 'fr' ? 'Configuration exportée.' : 'تم تصدير الإعدادات.');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { config: imported, error } = parseImportedConfig(text);
      if (error || !imported) {
        setUploadError(error || 'JSON invalide.');
      } else {
        onUpdateConfig(imported);
        setUploadError('');
        onNotify(lang === 'fr' ? 'Configuration importée.' : 'تم استيراد الإعدادات.');
      }
    } catch {
      setUploadError('Impossible de lire ce fichier.');
    }
    e.target.value = '';
  };

  const applyThemeColor = (key: keyof ThemePalette, value: string) => {
    onUpdateConfig({
      ...config,
      theme: {
        ...config.theme,
        id: 'custom',
        [key]: value,
      },
    });
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'articles', label: copy.admin.tabs.articles },
    { id: 'content', label: copy.admin.tabs.content },
    { id: 'colors', label: copy.admin.tabs.colors },
    {
      id: 'contact',
      label:
        messages.length + orders.length > 0
          ? `${copy.admin.tabs.contact} (${messages.length + orders.length})`
          : copy.admin.tabs.contact,
    },
    { id: 'backup', label: copy.admin.tabs.backup },
  ];

  const fieldStyle = {
    backgroundColor: 'var(--mouchap-bg)',
    borderColor: 'var(--mouchap-border)',
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={copy.admin.title}>
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className="absolute inset-y-0 end-0 flex w-full max-w-[540px] flex-col border-s shadow-2xl"
        style={{
          backgroundColor: 'var(--mouchap-surface)',
          borderColor: 'var(--mouchap-border)',
        }}
      >
        {/* Top Admin Header */}
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-4"
          style={{ borderColor: 'var(--mouchap-border)' }}
        >
          <div>
            <h2 className="font-display text-2xl font-normal text-[var(--mouchap-text)]">
              {copy.admin.title}
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--mouchap-muted)]">
              {copy.admin.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.actions.close}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)] cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Quick controls bar: Live edit overlay toggle + Logout + Language */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3 text-[12px]"
          style={{
            backgroundColor: 'var(--mouchap-bg)',
            borderColor: 'var(--mouchap-border)',
          }}
        >
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAdminMode}
              onChange={(e) => onToggleAdminMode(e.target.checked)}
              className="h-4 w-4"
              style={{ accentColor: 'var(--mouchap-accent)' }}
            />
            <span className="font-medium text-[var(--mouchap-text)]">
              {lang === 'fr' ? 'Boutons d’édition sur la boutique' : 'إظهار أزرار التعديل على البطاقات'}
            </span>
          </label>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[30px] items-center gap-1.5 border px-2.5 text-[11px] font-medium text-[var(--mouchap-muted)] transition-colors hover:border-[var(--mouchap-accent)] hover:text-[var(--mouchap-accent)] cursor-pointer"
            style={{ borderColor: 'var(--mouchap-border)' }}
            title={adminEmail || undefined}
          >
            <LogOut className="h-3 w-3" strokeWidth={1.6} />
            <span>{lang === 'fr' ? 'Déconnexion' : 'خروج'}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeLang('fr')}
              className={`px-2 py-1 font-medium cursor-pointer ${
                lang === 'fr'
                  ? 'bg-[var(--mouchap-accent)] text-[var(--mouchap-accent-text)]'
                  : 'text-[var(--mouchap-muted)] hover:text-[var(--mouchap-text)]'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('ar')}
              className={`px-2 py-1 font-medium cursor-pointer ${
                lang === 'ar'
                  ? 'bg-[var(--mouchap-accent)] text-[var(--mouchap-accent-text)]'
                  : 'text-[var(--mouchap-muted)] hover:text-[var(--mouchap-text)]'
              }`}
            >
              AR
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          className="flex gap-1 overflow-x-auto border-b px-4 py-2"
          style={{ borderColor: 'var(--mouchap-border)' }}
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setTab(item.id);
                  setUploadError('');
                }}
                className={`min-h-[36px] whitespace-nowrap shrink-0 px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--mouchap-accent)] text-[var(--mouchap-accent-text)]'
                    : 'text-[var(--mouchap-muted)] hover:bg-[var(--mouchap-beige)] hover:text-[var(--mouchap-text)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {uploadError && (
            <div className="mb-4 border border-[#9F2D2D]/40 bg-[#9F2D2D]/10 px-3.5 py-2.5 text-[12px] text-[#9F2D2D]">
              {uploadError}
            </div>
          )}

          {/* TAB: ARTICLES (01–04) */}
          {tab === 'articles' && (
            <div className="flex flex-col gap-5">
              <div className={`grid gap-2 ${config.articles.length <= 2 ? 'grid-cols-2' : config.articles.length === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
                {config.articles.map((slot) => {
                  const selected = slot.id === activeArticle.id;
                  const filled = isArticlePopulated(slot);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      className="flex min-h-[46px] flex-col items-center justify-center border px-2 py-1.5 text-[12px] transition-colors cursor-pointer"
                      style={{
                        borderColor: selected ? 'var(--mouchap-accent)' : 'var(--mouchap-border)',
                        backgroundColor: selected ? 'var(--mouchap-accent)' : 'var(--mouchap-bg)',
                        color: selected ? 'var(--mouchap-accent-text)' : 'var(--mouchap-text)',
                      }}
                    >
                      <span className="font-medium tabular-nums">0{slot.slotIndex}</span>
                      <span className="text-[10px] opacity-80">
                        {filled ? (lang === 'fr' ? 'Actif' : 'مفعّل') : (lang === 'fr' ? 'Vide' : 'فارغ')}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--mouchap-border)' }}>
                <div>
                  <h3 className="text-[14px] font-medium text-[var(--mouchap-text)]">
                    {lang === 'ar' ? activeArticle.labelAr : activeArticle.labelFr}
                  </h3>
                  <p className="text-[12px] text-[var(--mouchap-muted)]">
                    {isArticlePopulated(activeArticle)
                      ? (lang === 'fr' ? 'Produit configuré' : 'بطاقة منتج مفعّلة')
                      : (lang === 'fr' ? 'Carte actuellement vide' : 'بطاقة فارغة حالياً')}
                  </p>
                </div>
                {isArticlePopulated(activeArticle) && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateConfig({
                        ...config,
                        articles: config.articles.map((a) =>
                          a.id === activeArticle.id ? clearArticleSlot(a) : a,
                        ),
                      });
                      onNotify(lang === 'fr' ? 'Carte vidée.' : 'تم تفريغ البطاقة.');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 border px-3 text-[12px] text-[#9F2D2D] border-[#9F2D2D]/35 hover:bg-[#9F2D2D]/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{copy.actions.clearSlot}</span>
                  </button>
                )}
              </div>

              {/* Image upload or URL */}
              <div className="flex flex-col gap-2">
                <label htmlFor="admin-article-image" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                  {lang === 'fr' ? 'Image du produit (URL ou import local)' : 'صورة المنتج (رابط أو رفع ملف)'}
                </label>
                <div className="flex gap-2">
                  <input
                    id="admin-article-image"
                    type="url"
                    dir="ltr"
                    value={activeArticle.imageUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isSafeUrl(val)) patchArticle({ imageUrl: val });
                    }}
                    placeholder="https://..."
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                  <label
                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 border px-3 text-[12px] font-medium text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)]"
                    style={{ borderColor: 'var(--mouchap-border)' }}
                  >
                    <ImagePlus className="h-4 w-4" strokeWidth={1.6} />
                    <span>{lang === 'fr' ? 'Importer' : 'رفع'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleImageFile(e, (url) => patchArticle({ imageUrl: url }))}
                    />
                  </label>
                </div>
                {activeArticle.imageUrl && (
                  <div className="mt-1 flex items-center gap-3">
                    <img
                      src={activeArticle.imageUrl}
                      alt=""
                      className="h-16 w-12 border object-cover"
                      style={{ borderColor: 'var(--mouchap-border)' }}
                    />
                    <button
                      type="button"
                      onClick={() => patchArticle({ imageUrl: '' })}
                      className="text-[12px] text-[var(--mouchap-muted)] underline hover:text-[var(--mouchap-text)] cursor-pointer"
                    >
                      {lang === 'fr' ? 'Retirer l’image' : 'إزالة الصورة'}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-name-fr" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    Nom (FR)
                  </label>
                  <input
                    id="admin-name-fr"
                    type="text"
                    value={activeArticle.name.fr}
                    onChange={(e) => patchArticle({ name: { ...activeArticle.name, fr: e.target.value } })}
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-name-ar" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    الاسم (AR)
                  </label>
                  <input
                    id="admin-name-ar"
                    type="text"
                    dir="rtl"
                    value={activeArticle.name.ar}
                    onChange={(e) => patchArticle({ name: { ...activeArticle.name, ar: e.target.value } })}
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-cat-fr" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    Catégorie (FR)
                  </label>
                  <input
                    id="admin-cat-fr"
                    type="text"
                    value={activeArticle.category.fr}
                    onChange={(e) => patchArticle({ category: { ...activeArticle.category, fr: e.target.value } })}
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-cat-ar" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    الفئة (AR)
                  </label>
                  <input
                    id="admin-cat-ar"
                    type="text"
                    dir="rtl"
                    value={activeArticle.category.ar}
                    onChange={(e) => patchArticle({ category: { ...activeArticle.category, ar: e.target.value } })}
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-price" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {lang === 'fr' ? `Prix (${config.currency})` : `السعر (${config.currency})`}
                  </label>
                  <input
                    id="admin-price"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    value={activeArticle.price}
                    onChange={(e) => patchArticle({ price: e.target.value })}
                    placeholder="89"
                    className={`${INPUT_CLASS} tabular-nums`}
                    style={fieldStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-sizes" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {lang === 'fr' ? 'Tailles (séparées par virgule)' : 'المقاسات (مفصولة بفاصلة)'}
                  </label>
                  <input
                    id="admin-sizes"
                    type="text"
                    dir="ltr"
                    value={activeArticle.sizes.join(', ')}
                    onChange={(e) =>
                      patchArticle({
                        sizes: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="S, M, L, XL"
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="admin-colors" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                  {lang === 'fr' ? 'Couleurs (séparées par virgule)' : 'الألوان (مفصولة بفاصلة)'}
                </label>
                <input
                  id="admin-colors"
                  type="text"
                  value={(activeArticle.colors || []).join(', ')}
                  onChange={(e) =>
                    patchArticle({
                      colors: e.target.value
                        .split(',')
                        .map((c) => c.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Noir, Bleu Marine, Beige, Blanc"
                  className={INPUT_CLASS}
                  style={fieldStyle}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-desc-fr" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    Description (FR)
                  </label>
                  <textarea
                    id="admin-desc-fr"
                    rows={3}
                    value={activeArticle.description.fr}
                    onChange={(e) => patchArticle({ description: { ...activeArticle.description, fr: e.target.value } })}
                    className={TEXTAREA_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-desc-ar" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    الوصف (AR)
                  </label>
                  <textarea
                    id="admin-desc-ar"
                    rows={3}
                    dir="rtl"
                    value={activeArticle.description.ar}
                    onChange={(e) => patchArticle({ description: { ...activeArticle.description, ar: e.target.value } })}
                    className={TEXTAREA_CLASS}
                    style={fieldStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-badge-fr" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    Étiquette optionnelle (FR)
                  </label>
                  <input
                    id="admin-badge-fr"
                    type="text"
                    value={activeArticle.badge.fr}
                    onChange={(e) => patchArticle({ badge: { ...activeArticle.badge, fr: e.target.value } })}
                    placeholder="Nouveau"
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="admin-badge-ar" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    وسم اختياري (AR)
                  </label>
                  <input
                    id="admin-badge-ar"
                    type="text"
                    dir="rtl"
                    value={activeArticle.badge.ar}
                    onChange={(e) => patchArticle({ badge: { ...activeArticle.badge, ar: e.target.value } })}
                    placeholder="جديد"
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: TEXTS & BANNERS */}
          {tab === 'content' && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="cfg-brand" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {lang === 'fr' ? 'Nom de la marque' : 'اسم العلامة'}
                  </label>
                  <input
                    id="cfg-brand"
                    type="text"
                    value={config.brandName}
                    onChange={(e) => onUpdateConfig({ ...config, brandName: e.target.value })}
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="cfg-currency" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {lang === 'fr' ? 'Devise' : 'العملة'}
                  </label>
                  <select
                    id="cfg-currency"
                    value={config.currency}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        currency: e.target.value as SiteConfig['currency'],
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  >
                    <option value="EUR">EUR (€)</option>
                    <option value="MAD">MAD (DH)</option>
                    <option value="USD">USD ($)</option>
                    <option value="DZD">DZD (DA)</option>
                  </select>
                </div>
              </div>

              {/* Hero settings */}
              <fieldset className="flex flex-col gap-3 border-t pt-5" style={{ borderColor: 'var(--mouchap-border)' }}>
                <legend className="text-[13px] font-medium text-[var(--mouchap-text)]">Hero</legend>
                <input
                  type="text"
                  aria-label="Hero Title"
                  value={config.hero.title}
                  onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, title: e.target.value } })}
                  className={INPUT_CLASS}
                  style={fieldStyle}
                />
                <input
                  type="text"
                  aria-label="Hero Subtitle FR"
                  value={config.hero.subtitleFr}
                  onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, subtitleFr: e.target.value } })}
                  className={INPUT_CLASS}
                  style={fieldStyle}
                />
                <input
                  type="text"
                  dir="rtl"
                  aria-label="Hero Subtitle AR"
                  value={config.hero.subtitleAr}
                  onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, subtitleAr: e.target.value } })}
                  className={INPUT_CLASS}
                  style={fieldStyle}
                />
                <div className="flex gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    aria-label="Hero Banner URL"
                    value={config.hero.imageUrl}
                    onChange={(e) => {
                      if (isSafeUrl(e.target.value)) {
                        onUpdateConfig({ ...config, hero: { ...config.hero, imageUrl: e.target.value } });
                      }
                    }}
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                  <label
                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 border px-3 text-[12px] font-medium text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)]"
                    style={{ borderColor: 'var(--mouchap-border)' }}
                  >
                    <ImagePlus className="h-4 w-4" strokeWidth={1.6} />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        handleImageFile(e, (url) =>
                          onUpdateConfig({ ...config, hero: { ...config.hero, imageUrl: url } }),
                        )
                      }
                    />
                  </label>
                </div>
              </fieldset>

              {/* Nouveautés Banner */}
              <fieldset className="flex flex-col gap-3 border-t pt-5" style={{ borderColor: 'var(--mouchap-border)' }}>
                <legend className="text-[13px] font-medium text-[var(--mouchap-text)]">
                  {copy.nav.newArrivals}
                </legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    aria-label="Nouveautés Title FR"
                    value={config.nouveautes.title.fr}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        nouveautes: { ...config.nouveautes, title: { ...config.nouveautes.title, fr: e.target.value } },
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                  <input
                    type="text"
                    dir="rtl"
                    aria-label="Nouveautés Title AR"
                    value={config.nouveautes.title.ar}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        nouveautes: { ...config.nouveautes, title: { ...config.nouveautes.title, ar: e.target.value } },
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    aria-label="Nouveautés Banner URL"
                    value={config.nouveautes.imageUrl}
                    onChange={(e) => {
                      if (isSafeUrl(e.target.value)) {
                        onUpdateConfig({ ...config, nouveautes: { ...config.nouveautes, imageUrl: e.target.value } });
                      }
                    }}
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                  <label
                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 border px-3 text-[12px] font-medium text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)]"
                    style={{ borderColor: 'var(--mouchap-border)' }}
                  >
                    <ImagePlus className="h-4 w-4" strokeWidth={1.6} />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        handleImageFile(e, (url) =>
                          onUpdateConfig({ ...config, nouveautes: { ...config.nouveautes, imageUrl: url } }),
                        )
                      }
                    />
                  </label>
                </div>
              </fieldset>

              {/* About */}
              <fieldset className="flex flex-col gap-3 border-t pt-5" style={{ borderColor: 'var(--mouchap-border)' }}>
                <legend className="text-[13px] font-medium text-[var(--mouchap-text)]">
                  {copy.nav.about}
                </legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    aria-label="About Title FR"
                    value={config.about.title.fr}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        about: { ...config.about, title: { ...config.about.title, fr: e.target.value } },
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                  <input
                    type="text"
                    dir="rtl"
                    aria-label="About Title AR"
                    value={config.about.title.ar}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        about: { ...config.about, title: { ...config.about.title, ar: e.target.value } },
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <textarea
                  rows={3}
                  aria-label="About Body FR"
                  value={config.about.body.fr}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      about: { ...config.about, body: { ...config.about.body, fr: e.target.value } },
                    })
                  }
                  className={TEXTAREA_CLASS}
                  style={fieldStyle}
                />
                <textarea
                  rows={3}
                  dir="rtl"
                  aria-label="About Body AR"
                  value={config.about.body.ar}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      about: { ...config.about, body: { ...config.about.body, ar: e.target.value } },
                    })
                  }
                  className={TEXTAREA_CLASS}
                  style={fieldStyle}
                />
              </fieldset>
            </div>
          )}

          {/* TAB: COLORS */}
          {tab === 'colors' && (
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-[13px] font-medium text-[var(--mouchap-text)]">
                  {lang === 'fr' ? 'Palettes prédéfinies' : 'لوحات الألوان الجاهزة'}
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {THEME_PRESETS.map((preset) => {
                    const active = config.theme.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onUpdateConfig({ ...config, theme: preset })}
                        className="flex flex-col gap-2 border p-3 text-start transition-colors cursor-pointer"
                        style={{
                          borderColor: active ? 'var(--mouchap-accent)' : 'var(--mouchap-border)',
                          backgroundColor: 'var(--mouchap-bg)',
                        }}
                      >
                        <div className="flex h-6 w-full overflow-hidden border" style={{ borderColor: 'var(--mouchap-border)' }}>
                          <span className="flex-1" style={{ backgroundColor: preset.background }} />
                          <span className="flex-1" style={{ backgroundColor: preset.beige }} />
                          <span className="flex-1" style={{ backgroundColor: preset.sand }} />
                          <span className="flex-1" style={{ backgroundColor: preset.accent }} />
                        </div>
                        <span className="text-[12px] font-medium text-[var(--mouchap-text)]">
                          {lang === 'ar' ? preset.nameAr : preset.nameFr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t pt-5" style={{ borderColor: 'var(--mouchap-border)' }}>
                <h3 className="mb-3 text-[13px] font-medium text-[var(--mouchap-text)]">
                  {lang === 'fr' ? 'Couleurs personnalisées' : 'تخصيص الألوان يدوياً'}
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      ['background', lang === 'fr' ? 'Arrière-plan' : 'الخلفية'],
                      ['surface', lang === 'fr' ? 'Surface' : 'الأسطح'],
                      ['beige', lang === 'fr' ? 'Cartes / Beige' : 'البطاقات / البيج'],
                      ['text', lang === 'fr' ? 'Texte principal' : 'النص الرئيسي'],
                      ['muted', lang === 'fr' ? 'Texte secondaire' : 'النص الثانوي'],
                      ['accent', lang === 'fr' ? 'Boutons / Accent' : 'الأزرار / التمييز'],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between gap-3 border px-3 py-2 text-[12px]"
                      style={fieldStyle}
                    >
                      <span className="text-[var(--mouchap-text)]">{label}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] tabular-nums text-[var(--mouchap-muted)]">
                          {config.theme[key]}
                        </span>
                        <input
                          type="color"
                          value={config.theme[key]}
                          onChange={(e) => applyThemeColor(key, e.target.value)}
                          className="h-7 w-8 cursor-pointer border-0 bg-transparent p-0"
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: CONTACT & INBOX */}
          {tab === 'contact' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="cfg-email" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    Email
                  </label>
                  <input
                    id="cfg-email"
                    type="email"
                    dir="ltr"
                    value={config.contact.email}
                    onChange={(e) =>
                      onUpdateConfig({ ...config, contact: { ...config.contact, email: e.target.value } })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="cfg-phone" className="text-[12px] font-medium text-[var(--mouchap-text)]">
                    {copy.contact.phoneLabel}
                  </label>
                  <input
                    id="cfg-phone"
                    type="text"
                    dir="ltr"
                    value={config.contact.phone}
                    onChange={(e) =>
                      onUpdateConfig({ ...config, contact: { ...config.contact, phone: e.target.value } })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    aria-label="Address FR"
                    value={config.contact.address.fr}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        contact: { ...config.contact, address: { ...config.contact.address, fr: e.target.value } },
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                  <input
                    type="text"
                    dir="rtl"
                    aria-label="Address AR"
                    value={config.contact.address.ar}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        contact: { ...config.contact, address: { ...config.contact.address, ar: e.target.value } },
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="url"
                    dir="ltr"
                    placeholder="Instagram URL"
                    aria-label="Instagram URL"
                    value={config.contact.socials.instagram}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        contact: { ...config.contact, socials: { ...config.contact.socials, instagram: e.target.value } },
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                  <input
                    type="url"
                    dir="ltr"
                    placeholder="WhatsApp URL"
                    aria-label="WhatsApp URL"
                    value={config.contact.socials.whatsapp}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        contact: { ...config.contact, socials: { ...config.contact.socials, whatsapp: e.target.value } },
                      })
                    }
                    className={INPUT_CLASS}
                    style={fieldStyle}
                  />
                </div>
              </div>

              {/* Received messages */}
              <div className="border-t pt-5" style={{ borderColor: 'var(--mouchap-border)' }}>
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-medium text-[var(--mouchap-text)]">
                    {lang === 'fr' ? `Messages reçus (${messages.length})` : `الرسائل الواردة (${messages.length})`}
                  </h3>
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearMessages}
                      className="text-[12px] text-[var(--mouchap-muted)] underline hover:text-[var(--mouchap-text)] cursor-pointer"
                    >
                      {lang === 'fr' ? 'Tout effacer' : 'مسح الكل'}
                    </button>
                  )}
                </div>
                {messages.length === 0 ? (
                  <p className="mt-2 text-[12px] text-[var(--mouchap-muted)]">
                    {lang === 'fr' ? 'Aucun message pour le moment.' : 'لا توجد رسائل حالياً.'}
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-3">
                    {messages.map((m) => (
                      <li key={m.id} className="border p-3 text-[12px]" style={fieldStyle}>
                        <div className="flex items-baseline justify-between gap-2">
                          <strong className="text-[var(--mouchap-text)]">{m.name}</strong>
                          <span className="text-[11px] text-[var(--mouchap-muted)]" dir="ltr">
                            {m.email}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[var(--mouchap-muted)] leading-relaxed">{m.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Orders */}
              {orders.length > 0 && (
                <div className="border-t pt-5" style={{ borderColor: 'var(--mouchap-border)' }}>
                  <h3 className="text-[13px] font-medium text-[var(--mouchap-text)]">
                    {lang === 'fr' ? `Commandes (${orders.length})` : `الطلبات (${orders.length})`}
                  </h3>
                  <ul className="mt-3 flex flex-col gap-3">
                    {orders.map((ord) => (
                      <li key={ord.id} className="border p-3 text-[12px]" style={fieldStyle}>
                        <div className="flex items-center justify-between gap-2">
                          <strong className="tabular-nums text-[var(--mouchap-text)]">{ord.id}</strong>
                          <div className="flex items-center gap-2.5">
                            <span className="font-medium tabular-nums" style={{ color: 'var(--mouchap-accent)' }}>
                              {ord.total > 0
                                ? formatPrice(ord.total, ord.currency, lang)
                                : lang === 'fr'
                                  ? 'Prix sur demande'
                                  : 'السعر عند الطلب'}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteOrder(ord.id)}
                              aria-label={lang === 'fr' ? 'Supprimer la commande' : 'حذف الطلب'}
                              className="inline-flex h-7 w-7 items-center justify-center text-[var(--mouchap-muted)] hover:text-[#E57373] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </button>
                          </div>
                        </div>
                        <p className="mt-1 text-[var(--mouchap-muted)]">
                          {ord.customerName} · {ord.phone} · {ord.city}
                        </p>
                        {ord.address && (
                          <p className="mt-0.5 text-[11px] text-[var(--mouchap-muted)]">
                            {ord.address}
                          </p>
                        )}
                        {ord.items.length > 0 && (
                          <ul className="mt-2 flex flex-col gap-1 border-t pt-2" style={{ borderColor: 'var(--mouchap-border)' }}>
                            {ord.items.map((it) => (
                              <li key={it.key} className="text-[11px] text-[var(--mouchap-text)]">
                                {it.quantity}× {lang === 'ar' ? it.name.ar : it.name.fr}
                                {it.size ? ` · ${it.size}` : ''}
                                {it.color ? ` · ${it.color}` : ''}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TAB: BACKUP & EXPORT */}
          {tab === 'backup' && (
            <div className="flex flex-col gap-5">
              <p className="text-[13px] leading-relaxed text-[var(--mouchap-muted)]">
                {lang === 'fr'
                  ? 'Exportez toute la configuration de Mouchap (articles, images, textes, couleurs, contact) au format JSON pour la sauvegarder ou la réutiliser lors du déploiement.'
                  : 'صدّر كامل إعدادات موشاب (البطاقات، الصور، النصوص، الألوان، التواصل) بصيغة JSON للاحتفاظ بنسخة احتياطية.'}
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 px-4 text-[13px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: 'var(--mouchap-accent)',
                    color: 'var(--mouchap-accent-text)',
                  }}
                >
                  <Download className="h-4 w-4" strokeWidth={1.6} />
                  <span>{copy.actions.exportJson}</span>
                </button>

                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border px-4 text-[13px] font-medium text-[var(--mouchap-text)] hover:bg-[var(--mouchap-beige)] cursor-pointer"
                  style={{ borderColor: 'var(--mouchap-border)' }}
                >
                  <Upload className="h-4 w-4" strokeWidth={1.6} />
                  <span>{copy.actions.importJson}</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  className="sr-only"
                  onChange={handleImportJson}
                />
              </div>

              <div className="mt-4 border-t pt-5" style={{ borderColor: 'var(--mouchap-border)' }}>
                <h3 className="text-[13px] font-medium text-[var(--mouchap-text)]">
                  {lang === 'fr' ? 'Réinitialisation complète' : 'إعادة التعيين الكاملة'}
                </h3>
                <p className="mt-1 text-[12px] text-[var(--mouchap-muted)]">
                  {lang === 'fr'
                    ? 'Remet les 4 cartes vides (Article 01 à 04), les textes, les bannières et la palette par défaut.'
                    : 'يعيد البطاقات الأربع فارغة والنصوص والصور والألوان إلى الحالة الافتراضية.'}
                </p>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="mt-4 inline-flex min-h-[42px] items-center gap-2 border border-[#9F2D2D]/40 px-4 text-[12px] font-medium text-[#9F2D2D] hover:bg-[#9F2D2D]/10 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{copy.actions.reset}</span>
                  </button>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetConfig();
                        setConfirmReset(false);
                        onNotify(
                          lang === 'fr'
                            ? 'Boutique réinitialisée.'
                            : 'تمت إعادة التعيين بنجاح.',
                        );
                      }}
                      className="min-h-[40px] bg-[#9F2D2D] px-4 text-[12px] font-medium text-white cursor-pointer"
                    >
                      {lang === 'fr' ? 'Confirmer la réinitialisation' : 'تأكيد إعادة التعيين'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[40px] border px-4 text-[12px] text-[var(--mouchap-text)] cursor-pointer"
                      style={{ borderColor: 'var(--mouchap-border)' }}
                    >
                      {lang === 'fr' ? 'Annuler' : 'إلغاء'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div
          className="border-t px-6 py-3 text-[12px] text-[var(--mouchap-muted)]"
          style={{
            backgroundColor: 'var(--mouchap-bg)',
            borderColor: 'var(--mouchap-border)',
          }}
        >
          {copy.admin.autoSaved}
        </div>
      </aside>
    </div>
  );
}
