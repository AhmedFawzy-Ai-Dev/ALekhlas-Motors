"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Branch, Category, ColorOption, Locale, Motorcycle, SpecGroup, StockStatus, StoryChapter } from "@/types";
import type { ContentOverrides, SiteSettings, HomeSection } from "@/lib/content";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Toast = (kind: "ok" | "err", text: string) => void;

interface BrandRef {
  id: string;
  name: string;
  partner?: boolean;
}
interface ContentData {
  motorcycles: Motorcycle[];
  branches: Branch[];
  categories: Category[];
  brands: BrandRef[];
  settings: SiteSettings;
  home: HomeSection[];
  overrides: ContentOverrides;
  strings: { en: Record<string, string>; ar: Record<string, string>; overrides: Partial<Record<Locale, Record<string, string>>> };
}

const STATUSES: StockStatus[] = ["in-stock", "limited", "new-arrival", "sold-out"];
const STATUS_LABEL: Record<StockStatus, { en: string; ar: string }> = {
  "in-stock": { en: "In stock", ar: "متوفّر" },
  limited: { en: "Limited", ar: "كمية محدودة" },
  "new-arrival": { en: "New arrival", ar: "وصل حديثًا" },
  "sold-out": { en: "Sold out", ar: "نفد" },
};

const DICT = {
  en: {
    sub: { pricing: "Pricing & stock", models: "Models", featured: "Featured", home: "Home page", brands: "Brands", branches: "Branches", categories: "Categories", settings: "Settings", text: "Site text" },
    feat: { title: "Featured on the homepage", hint: "Choose which models appear in the homepage Featured section, and drag the order with the arrows.", none: "No featured models yet — add one from below.", others: "Other models", add: "Feature", remove: "Unfeature", up: "Move up", down: "Move down" },
    homeT: { title: "Home-page sections", hint: "Show, hide and reorder the sections under the hero. The hero always stays at the top.", on: "Shown", off: "Hidden", up: "Move up", down: "Move down", save: "Save layout", sections: { categories: "Categories grid", brands: "Brand strip", featured: "Featured models", installment: "Installment banner", offers: "Offers & why us", wholesale: "Wholesale & branches" } },
    set: { title: "Contact & social", whatsapp: "WhatsApp number", whatsappHint: "International digits only, e.g. 201001234567. Drives every WhatsApp button.", social: "Social links", facebook: "Facebook URL", instagram: "Instagram URL", tiktok: "TikTok URL", youtube: "YouTube URL", socialHint: "Leave blank to hide an icon.", bgTitle: "Showroom backdrop", bgHint: "The background shown behind every product (photos, 3D model, catalog cards). Upload a photo of your showroom. WebP/JPEG/PNG, up to 10MB.", bgUpload: "Upload backdrop", bgReset: "Reset to default", bgDefault: "Using the built-in default backdrop." },
    hint: "Edits here change the live website immediately. No code or rebuild needed.",
    locked: "Enter your admin token above to manage content.",
    save: "Save", saved: "Saved", delete: "Delete", add: "Add", cancel: "Cancel", create: "Create", edit: "Edit",
    reset: "Reset", resetDefault: "Reset to default", search: "Search…", none: "— not listed —",
    confirmDeleteModel: "Delete this model from the site?", confirmDeleteBranch: "Delete this branch?", confirmDeleteCat: "Delete this category?", confirmDeleteBrand: "Delete this brand?",
    brandInUse: "Can't delete: models still use this brand.",
    newModel: "New model", newBranch: "New branch", newCategory: "New category", newBrand: "New brand",
    custom: "Custom", modified: "Edited",
    f: { name: "Name", slug: "Slug (url)", brand: "Brand", category: "Category", cash: "Cash price (EGP)", monthly: "Monthly (EGP)", status: "Stock", featured: "Featured on home", popularity: "Popularity (0–100)", tagline: "Tagline", engine: "Engine label", city: "City", icon: "Icon name", partner: "Partner brand", en: "English", ar: "العربية", availability: "Availability by branch" },
    sec: { colors: "Colours", specs: "Specifications", story: "Story / highlights", addColor: "Add colour", addGroup: "Add spec group", addItem: "Add row", addChapter: "Add chapter", group: "Group title", item: "Spec row", label: "Label", value: "Value", component: "Component", title: "Title", body: "Text", hex: "Colour hex", remove: "Remove", empty: "None yet." },
    err: "Something went wrong.", required: "Fill the required fields.",
    overridden: "overrides", clearAll: "Showing overridden only", onlyOverrides: "Only edited",
  },
  ar: {
    sub: { pricing: "الأسعار والمخزون", models: "الموديلات", featured: "المميّزة", home: "الصفحة الرئيسية", brands: "الماركات", branches: "الفروع", categories: "الفئات", settings: "الإعدادات", text: "نصوص الموقع" },
    feat: { title: "المميّزة في الصفحة الرئيسية", hint: "اختار الموديلات اللي تظهر في قسم المميّزة في الهوم، ورتّبها بالأسهم.", none: "مفيش موديلات مميّزة لسه — ضيف من تحت.", others: "باقي الموديلات", add: "تمييز", remove: "إلغاء التمييز", up: "تحريك لفوق", down: "تحريك لتحت" },
    homeT: { title: "سكاشن الصفحة الرئيسية", hint: "اظهر، اخفي، ورتّب السكاشن اللي تحت الهيرو. الهيرو بيفضل دايمًا فوق.", on: "ظاهر", off: "مخفي", up: "تحريك لفوق", down: "تحريك لتحت", save: "حفظ الترتيب", sections: { categories: "شبكة الفئات", brands: "شريط الماركات", featured: "الموديلات المميّزة", installment: "بانر التقسيط", offers: "العروض وليه إحنا", wholesale: "الجملة والفروع" } },
    set: { title: "التواصل والسوشيال", whatsapp: "رقم الواتساب", whatsappHint: "أرقام دولية بس، مثال 201001234567. ده اللي بيتحكم في كل أزرار الواتساب.", social: "روابط السوشيال", facebook: "رابط فيسبوك", instagram: "رابط إنستجرام", tiktok: "رابط تيك توك", youtube: "رابط يوتيوب", socialHint: "سيبه فاضي عشان تخفي الأيقونة.", bgTitle: "خلفية الشوروم", bgHint: "الخلفية اللي بتظهر ورا كل منتج (الصور، الموديل 3D، كروت الكتالوج). ارفع صورة للمعرض بتاعك. WebP/JPEG/PNG، لحد 10 ميجا.", bgUpload: "رفع الخلفية", bgReset: "رجوع للافتراضي", bgDefault: "بتستخدم الخلفية الافتراضية." },
    hint: "التعديلات هنا بتغيّر الموقع الحيّ فورًا. من غير كود ولا إعادة بناء.",
    locked: "اكتب توكن الأدمن فوق عشان تدير المحتوى.",
    save: "حفظ", saved: "تم الحفظ", delete: "حذف", add: "إضافة", cancel: "إلغاء", create: "إنشاء", edit: "تعديل",
    reset: "استرجاع", resetDefault: "استرجاع الأصلي", search: "بحث…", none: "— غير متاح —",
    confirmDeleteModel: "تحذف الموديل ده من الموقع؟", confirmDeleteBranch: "تحذف الفرع ده؟", confirmDeleteCat: "تحذف الفئة دي؟", confirmDeleteBrand: "تحذف الماركة دي؟",
    brandInUse: "مش هينفع الحذف: فيه موديلات لسه بتستخدم الماركة دي.",
    newModel: "موديل جديد", newBranch: "فرع جديد", newCategory: "فئة جديدة", newBrand: "ماركة جديدة",
    custom: "مُضاف", modified: "مُعدّل",
    f: { name: "الاسم", slug: "المعرّف (الرابط)", brand: "الماركة", category: "الفئة", cash: "سعر الكاش (ج.م)", monthly: "القسط الشهري (ج.م)", status: "المخزون", featured: "مميّز في الصفحة الرئيسية", popularity: "الشهرة (0–100)", tagline: "الوصف المختصر", engine: "وصف المحرك", city: "المدينة", icon: "اسم الأيقونة", partner: "ماركة شريكة", en: "English", ar: "العربية", availability: "التوفّر حسب الفرع" },
    sec: { colors: "الألوان", specs: "المواصفات", story: "القصة / المميزات", addColor: "إضافة لون", addGroup: "إضافة مجموعة مواصفات", addItem: "إضافة صف", addChapter: "إضافة فصل", group: "عنوان المجموعة", item: "صف مواصفة", label: "التسمية", value: "القيمة", component: "الجزء", title: "العنوان", body: "النص", hex: "كود اللون", remove: "حذف", empty: "لا يوجد بعد." },
    err: "حصل خطأ.", required: "املأ الحقول المطلوبة.",
    overridden: "تعديلات", clearAll: "المعدّلة فقط", onlyOverrides: "المعدّلة فقط",
  },
} as const;

type SubTab = "pricing" | "models" | "featured" | "home" | "brands" | "branches" | "categories" | "settings" | "text";

export function ContentManager({
  token,
  locale,
  onToast,
}: {
  token: string;
  locale: Locale;
  onToast: Toast;
}) {
  const t = DICT[locale];
  const L = useCallback((x: { en: string; ar: string }) => (locale === "ar" ? x.ar || x.en : x.en || x.ar), [locale]);
  const [sub, setSub] = useState<SubTab>("pricing");
  const [data, setData] = useState<ContentData | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!token) {
      setData(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content", { headers: { "x-admin-token": token }, cache: "no-store" });
      if (!res.ok) {
        setData(null);
        if (res.status === 401) onToast("err", locale === "ar" ? "توكن غير صحيح" : "Wrong admin token");
        return;
      }
      setData((await res.json()) as ContentData);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [token, onToast, locale]);

  useEffect(() => {
    void load();
  }, [load]);

  const post = useCallback(
    async (body: Record<string, unknown>): Promise<boolean> => {
      try {
        const res = await fetch("/api/admin/content", {
          method: "POST",
          headers: { "x-admin-token": token, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const json = (await res.json().catch(() => ({}))) as { ok?: boolean };
        if (!res.ok || !json.ok) {
          onToast("err", res.status === 401 ? (locale === "ar" ? "توكن غير صحيح" : "Wrong admin token") : t.err);
          return false;
        }
        onToast("ok", t.saved);
        await load();
        return true;
      } catch {
        onToast("err", t.err);
        return false;
      }
    },
    [token, onToast, load, t, locale],
  );

  if (!token) return <Locked text={t.locked} />;

  const tabs: { id: SubTab; label: string; icon: IconName }[] = [
    { id: "pricing", label: t.sub.pricing, icon: "CreditCard" },
    { id: "models", label: t.sub.models, icon: "Bike" },
    { id: "featured", label: t.sub.featured, icon: "Star" },
    { id: "home", label: t.sub.home, icon: "Layers" },
    { id: "brands", label: t.sub.brands, icon: "Store" },
    { id: "branches", label: t.sub.branches, icon: "MapPin" },
    { id: "categories", label: t.sub.categories, icon: "Layers" },
    { id: "settings", label: t.sub.settings, icon: "Cog" },
    { id: "text", label: t.sub.text, icon: "Info" },
  ];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <p className="font-body text-body-sm text-on-surface-variant">{t.hint}</p>

      <div className="flex flex-wrap gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-1">
        {tabs.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setSub(x.id)}
            className={cn(
              "inline-flex items-center gap-gutter-xs rounded px-gutter-md py-1.5 font-label text-label-md transition-colors",
              sub === x.id ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low",
            )}
          >
            <Icon name={x.icon} className="h-4 w-4" />
            {x.label}
          </button>
        ))}
      </div>

      {!data ? (
        <Locked text={loading ? "…" : t.locked} />
      ) : sub === "pricing" ? (
        <PricingEditor data={data} t={t} L={L} locale={locale} post={post} />
      ) : sub === "models" ? (
        <ModelsEditor data={data} t={t} L={L} locale={locale} post={post} />
      ) : sub === "brands" ? (
        <BrandsEditor data={data} t={t} post={post} onToast={onToast} />
      ) : sub === "branches" ? (
        <BranchesEditor data={data} t={t} L={L} locale={locale} post={post} />
      ) : sub === "categories" ? (
        <CategoriesEditor data={data} t={t} L={L} locale={locale} post={post} />
      ) : sub === "featured" ? (
        <FeaturedEditor data={data} t={t} locale={locale} post={post} />
      ) : sub === "home" ? (
        <HomeEditor data={data} t={t} post={post} />
      ) : sub === "settings" ? (
        <SettingsEditor data={data} t={t} post={post} token={token} reload={load} onToast={onToast} />
      ) : (
        <StringsEditor data={data} t={t} locale={locale} post={post} />
      )}
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Shared bits                                                             */
/* ----------------------------------------------------------------------- */

type TT = (typeof DICT)[Locale];
type LFn = (x: { en: string; ar: string }) => string;
type Post = (body: Record<string, unknown>) => Promise<boolean>;

function Locked({ text }: { text: string }) {
  return (
    <div className="flex min-h-[8rem] items-center justify-center rounded-md border border-dashed border-outline-variant font-body text-body-sm text-on-surface-variant">
      {text}
    </div>
  );
}

const inputCls =
  "w-full rounded border border-outline-variant bg-surface px-2 py-1.5 font-body text-body-sm text-on-surface outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30";
const labelCls = "font-label text-label-sm text-on-surface-variant";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}

function Card({ children, badge }: { children: React.ReactNode; badge?: { text: string; tone: "custom" | "edited" } }) {
  return (
    <div className="relative flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface p-gutter-md">
      {badge && (
        <span
          className={cn(
            "absolute end-2 top-2 rounded-sm px-1.5 py-0.5 font-label text-label-sm",
            badge.tone === "custom" ? "bg-primary-container text-on-primary-container" : "bg-warning-container text-on-warning-container",
          )}
        >
          {badge.text}
        </span>
      )}
      {children}
    </div>
  );
}

function SaveBtn({ onClick, disabled, label }: { onClick: () => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1 rounded bg-primary px-3 py-1.5 font-label text-label-md text-on-primary hover:bg-secondary disabled:opacity-50"
    >
      <Icon name="Check" className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function GhostBtn({ onClick, label, icon = "X", danger, disabled }: { onClick: () => void; label: string; icon?: IconName; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1 rounded border border-outline-variant px-3 py-1.5 font-label text-label-md text-on-surface-variant hover:border-primary disabled:cursor-not-allowed disabled:opacity-40",
        danger && "hover:border-error hover:text-error",
      )}
    >
      <Icon name={icon} className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

/** Small square icon-only button used for featured reordering (up / down). */
function ArrowBtn({ onClick, label, disabled, flip }: { onClick: () => void; label: string; disabled?: boolean; flip?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-30"
    >
      <Icon name="ChevronDown" className={cn("h-4 w-4", flip && "rotate-180")} />
    </button>
  );
}

/* ----------------------------------------------------------------------- */
/* Pricing & stock                                                         */
/* ----------------------------------------------------------------------- */

function PricingEditor({ data, t, L, locale, post }: { data: ContentData; t: TT; L: LFn; locale: Locale; post: Post }) {
  return (
    <div className="flex flex-col gap-gutter-sm">
      {data.motorcycles.map((m) => (
        <PricingRow key={m.slug} m={m} branches={data.branches} t={t} L={L} locale={locale} post={post} />
      ))}
    </div>
  );
}

function PricingRow({
  m,
  branches,
  t,
  L,
  locale,
  post,
}: {
  m: Motorcycle;
  branches: Branch[];
  t: TT;
  L: LFn;
  locale: Locale;
  post: Post;
}) {
  const [cash, setCash] = useState(String(m.cashPriceEGP));
  const [monthly, setMonthly] = useState(String(m.monthlyEstimateEGP));
  const [status, setStatus] = useState<StockStatus>(m.status);
  const [featured, setFeatured] = useState(Boolean(m.featured));
  const [avail, setAvail] = useState<Record<string, StockStatus | "none">>(() => {
    const base: Record<string, StockStatus | "none"> = {};
    for (const b of branches) base[b.id] = "none";
    for (const a of m.availability) base[a.branchId] = a.status;
    return base;
  });
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const availability = branches
      .filter((b) => avail[b.id] && avail[b.id] !== "none")
      .map((b) => ({ branchId: b.id, status: avail[b.id] as StockStatus }));
    await post({
      action: "patchMotorcycle",
      slug: m.slug,
      fields: {
        cashPriceEGP: Number(cash),
        monthlyEstimateEGP: Number(monthly),
        status,
        featured,
        availability,
      },
    });
    setBusy(false);
  };

  return (
    <Card>
      <div className="flex flex-wrap items-end gap-gutter-sm">
        <div className="min-w-[8rem] flex-1">
          <span className="font-title text-body-md text-on-surface">{m.name}</span>
        </div>
        <Field label={t.f.cash}>
          <input className={cn(inputCls, "w-32")} inputMode="numeric" value={cash} onChange={(e) => setCash(e.target.value)} />
        </Field>
        <Field label={t.f.monthly}>
          <input className={cn(inputCls, "w-28")} inputMode="numeric" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
        </Field>
        <Field label={t.f.status}>
          <select className={cn(inputCls, "w-32")} value={status} onChange={(e) => setStatus(e.target.value as StockStatus)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {L(STATUS_LABEL[s])}
              </option>
            ))}
          </select>
        </Field>
        <label className="flex items-center gap-1.5 pb-1.5 font-label text-label-sm text-on-surface-variant">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          {t.f.featured}
        </label>
      </div>

      <div className="flex flex-wrap items-end gap-gutter-sm border-t border-outline-variant/60 pt-gutter-sm">
        <span className={cn(labelCls, "pb-1.5")}>{t.f.availability}:</span>
        {branches.map((b) => (
          <Field key={b.id} label={L(b.name)}>
            <select
              className={cn(inputCls, "w-32")}
              value={avail[b.id] ?? "none"}
              onChange={(e) => setAvail((p) => ({ ...p, [b.id]: e.target.value as StockStatus | "none" }))}
            >
              <option value="none">{t.none}</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {L(STATUS_LABEL[s])}
                </option>
              ))}
            </select>
          </Field>
        ))}
        <div className="ms-auto pb-0.5">
          <SaveBtn onClick={() => void save()} disabled={busy} label={t.save} />
        </div>
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------------------- */
/* Models                                                                  */
/* ----------------------------------------------------------------------- */

function ModelsEditor({ data, t, L, locale, post }: { data: ContentData; t: TT; L: LFn; locale: Locale; post: Post }) {
  const [editing, setEditing] = useState<Motorcycle | "new" | null>(null);
  const createdSlugs = new Set(data.overrides.motorcycles?.created?.map((c) => c.slug) ?? []);
  const patched = data.overrides.motorcycles?.patch ?? {};

  const del = async (slug: string) => {
    if (!window.confirm(t.confirmDeleteModel)) return;
    await post({ action: "deleteMotorcycle", slug });
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {editing ? (
        <ModelForm
          model={editing === "new" ? null : editing}
          data={data}
          t={t}
          locale={locale}
          post={post}
          onDone={() => setEditing(null)}
        />
      ) : (
        <>
          <div>
            <GhostBtn onClick={() => setEditing("new")} label={t.newModel} icon="Plus" />
          </div>
          <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
            {data.motorcycles.map((m) => (
              <Card
                key={m.slug}
                badge={
                  createdSlugs.has(m.slug)
                    ? { text: t.custom, tone: "custom" }
                    : patched[m.slug]
                      ? { text: t.modified, tone: "edited" }
                      : undefined
                }
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-body-md text-on-surface">{m.name}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {data.brands.find((b) => b.id === m.brandId)?.name ?? m.brandId} · {m.slug}
                  </span>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  <GhostBtn onClick={() => setEditing(m)} label={t.edit} icon="Upload" />
                  <GhostBtn onClick={() => void del(m.slug)} label={t.delete} icon="Trash" danger />
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ModelForm({
  model,
  data,
  t,
  locale,
  post,
  onDone,
}: {
  model: Motorcycle | null;
  data: ContentData;
  t: TT;
  locale: Locale;
  post: Post;
  onDone: () => void;
}) {
  const isNew = model === null;
  const [name, setName] = useState(model?.name ?? "");
  const [slug, setSlug] = useState(model?.slug ?? "");
  const [brandId, setBrandId] = useState(model?.brandId ?? data.brands[0]?.id ?? "");
  const [category, setCategory] = useState(model?.category ?? data.categories[0]?.id ?? "");
  const [cash, setCash] = useState(String(model?.cashPriceEGP ?? ""));
  const [monthly, setMonthly] = useState(String(model?.monthlyEstimateEGP ?? ""));
  const [status, setStatus] = useState<StockStatus>(model?.status ?? "in-stock");
  const [featured, setFeatured] = useState(Boolean(model?.featured));
  const [popularity, setPopularity] = useState(String(model?.popularity ?? 50));
  const [tagEn, setTagEn] = useState(model?.tagline.en ?? "");
  const [tagAr, setTagAr] = useState(model?.tagline.ar ?? "");
  const [engEn, setEngEn] = useState(model?.engineLabel.en ?? "");
  const [engAr, setEngAr] = useState(model?.engineLabel.ar ?? "");
  const [colors, setColors] = useState<ColorOption[]>(model?.colors ?? []);
  const [specs, setSpecs] = useState<SpecGroup[]>(model?.specGroups ?? []);
  const [story, setStory] = useState<StoryChapter[]>(model?.story ?? []);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const fields = {
      name,
      brandId,
      category,
      cashPriceEGP: Number(cash),
      monthlyEstimateEGP: Number(monthly),
      status,
      featured,
      popularity: Number(popularity),
      tagline: { en: tagEn, ar: tagAr },
      engineLabel: { en: engEn, ar: engAr },
      colors,
      specGroups: specs,
      story,
    };
    const ok = isNew
      ? await post({ action: "createMotorcycle", model: { ...fields, slug: slug || name } })
      : await post({ action: "patchMotorcycle", slug: model!.slug, fields });
    setBusy(false);
    if (ok) onDone();
  };

  return (
    <Card>
      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        <Field label={t.f.name}>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        {isNew && (
          <Field label={t.f.slug}>
            <input className={inputCls} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="keeway-rkz" dir="ltr" />
          </Field>
        )}
        <Field label={t.f.brand}>
          <select className={inputCls} value={brandId} onChange={(e) => setBrandId(e.target.value)}>
            {data.brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.f.category}>
          <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
            {data.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {locale === "ar" ? c.name.ar || c.name.en : c.name.en}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.f.cash}>
          <input className={inputCls} inputMode="numeric" value={cash} onChange={(e) => setCash(e.target.value)} />
        </Field>
        <Field label={t.f.monthly}>
          <input className={inputCls} inputMode="numeric" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
        </Field>
        <Field label={t.f.status}>
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as StockStatus)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {locale === "ar" ? STATUS_LABEL[s].ar : STATUS_LABEL[s].en}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.f.popularity}>
          <input className={inputCls} inputMode="numeric" value={popularity} onChange={(e) => setPopularity(e.target.value)} />
        </Field>
        <Field label={`${t.f.tagline} (${t.f.en})`}>
          <input className={inputCls} value={tagEn} onChange={(e) => setTagEn(e.target.value)} />
        </Field>
        <Field label={`${t.f.tagline} (${t.f.ar})`}>
          <input className={inputCls} dir="rtl" value={tagAr} onChange={(e) => setTagAr(e.target.value)} />
        </Field>
        <Field label={`${t.f.engine} (${t.f.en})`}>
          <input className={inputCls} value={engEn} onChange={(e) => setEngEn(e.target.value)} />
        </Field>
        <Field label={`${t.f.engine} (${t.f.ar})`}>
          <input className={inputCls} dir="rtl" value={engAr} onChange={(e) => setEngAr(e.target.value)} />
        </Field>
      </div>
      <label className="flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
        <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
        {t.f.featured}
      </label>

      <ColorsEditor t={t} value={colors} onChange={setColors} />
      <SpecsEditor t={t} value={specs} onChange={setSpecs} />
      <StoryEditor t={t} value={story} onChange={setStory} />

      <div className="flex items-center gap-gutter-xs">
        <SaveBtn onClick={() => void save()} disabled={busy || !name} label={isNew ? t.create : t.save} />
        <GhostBtn onClick={onDone} label={t.cancel} />
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------------------- */
/* Deep model editors: colours, spec groups, story chapters                */
/* ----------------------------------------------------------------------- */

function Section({ title, onAdd, addLabel, empty, children }: { title: string; onAdd: () => void; addLabel: string; empty?: boolean; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant/70 p-gutter-sm">
      <div className="flex items-center justify-between">
        <legend className="font-title text-label-md text-on-surface">{title}</legend>
        <GhostBtn onClick={onAdd} label={addLabel} icon="Plus" />
      </div>
      {children}
    </fieldset>
  );
}

function RemoveBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-outline-variant text-on-surface-variant hover:border-error hover:text-error"
    >
      <Icon name="Trash" className="h-3.5 w-3.5" />
    </button>
  );
}

function ColorsEditor({ t, value, onChange }: { t: TT; value: ColorOption[]; onChange: (v: ColorOption[]) => void }) {
  const set = (i: number, patch: Partial<ColorOption>) => onChange(value.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const add = () => onChange([...value, { id: `c${value.length + 1}`, name: { en: "", ar: "" }, hex: "#111111" }]);
  return (
    <Section title={t.sec.colors} onAdd={add} addLabel={t.sec.addColor}>
      {value.length === 0 && <p className={labelCls}>{t.sec.empty}</p>}
      {value.map((c, i) => (
        <div key={i} className="flex flex-wrap items-center gap-gutter-xs">
          <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : "#111111"} onChange={(e) => set(i, { hex: e.target.value })} className="h-9 w-9 shrink-0 rounded border border-outline-variant bg-surface" aria-label={t.sec.hex} />
          <input className={cn(inputCls, "w-40")} placeholder={t.f.en} value={c.name.en} onChange={(e) => set(i, { name: { ...c.name, en: e.target.value } })} />
          <input className={cn(inputCls, "w-40")} dir="rtl" placeholder={t.f.ar} value={c.name.ar} onChange={(e) => set(i, { name: { ...c.name, ar: e.target.value } })} />
          <label className="flex items-center gap-1 font-label text-label-sm text-on-surface-variant">
            <input type="checkbox" checked={Boolean(c.border)} onChange={(e) => set(i, { border: e.target.checked })} />
            border
          </label>
          <RemoveBtn onClick={() => onChange(value.filter((_, j) => j !== i))} label={t.sec.remove} />
        </div>
      ))}
    </Section>
  );
}

function SpecsEditor({ t, value, onChange }: { t: TT; value: SpecGroup[]; onChange: (v: SpecGroup[]) => void }) {
  const setGroup = (i: number, patch: Partial<SpecGroup>) => onChange(value.map((g, j) => (j === i ? { ...g, ...patch } : g)));
  const addGroup = () => onChange([...value, { title: { en: "", ar: "" }, icon: "Info", items: [] }]);
  return (
    <Section title={t.sec.specs} onAdd={addGroup} addLabel={t.sec.addGroup}>
      {value.length === 0 && <p className={labelCls}>{t.sec.empty}</p>}
      {value.map((g, i) => {
        const setItem = (k: number, patch: Partial<SpecGroup["items"][number]>) =>
          setGroup(i, { items: g.items.map((it, m) => (m === k ? { ...it, ...patch } : it)) });
        return (
          <div key={i} className="flex flex-col gap-gutter-xs rounded border border-outline-variant/70 bg-surface-container-low p-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <input className={cn(inputCls, "w-44")} placeholder={`${t.sec.group} (${t.f.en})`} value={g.title.en} onChange={(e) => setGroup(i, { title: { ...g.title, en: e.target.value } })} />
              <input className={cn(inputCls, "w-44")} dir="rtl" placeholder={`${t.sec.group} (${t.f.ar})`} value={g.title.ar} onChange={(e) => setGroup(i, { title: { ...g.title, ar: e.target.value } })} />
              <input className={cn(inputCls, "w-28")} dir="ltr" placeholder={t.f.icon} value={g.icon} onChange={(e) => setGroup(i, { icon: e.target.value })} />
              <RemoveBtn onClick={() => onChange(value.filter((_, j) => j !== i))} label={t.sec.remove} />
            </div>
            {g.items.map((it, k) => (
              <div key={k} className="flex flex-wrap items-center gap-gutter-xs ps-gutter-sm">
                <input className={cn(inputCls, "w-32")} placeholder={`${t.sec.label} (${t.f.en})`} value={it.label.en} onChange={(e) => setItem(k, { label: { ...it.label, en: e.target.value } })} />
                <input className={cn(inputCls, "w-32")} dir="rtl" placeholder={`${t.sec.label} (${t.f.ar})`} value={it.label.ar} onChange={(e) => setItem(k, { label: { ...it.label, ar: e.target.value } })} />
                <input className={cn(inputCls, "w-32")} placeholder={`${t.sec.value} (${t.f.en})`} value={it.value.en} onChange={(e) => setItem(k, { value: { ...it.value, en: e.target.value } })} />
                <input className={cn(inputCls, "w-32")} dir="rtl" placeholder={`${t.sec.value} (${t.f.ar})`} value={it.value.ar} onChange={(e) => setItem(k, { value: { ...it.value, ar: e.target.value } })} />
                <RemoveBtn onClick={() => setGroup(i, { items: g.items.filter((_, m) => m !== k) })} label={t.sec.remove} />
              </div>
            ))}
            <div className="ps-gutter-sm">
              <GhostBtn onClick={() => setGroup(i, { items: [...g.items, { label: { en: "", ar: "" }, value: { en: "", ar: "" } }] })} label={t.sec.addItem} icon="Plus" />
            </div>
          </div>
        );
      })}
    </Section>
  );
}

function StoryEditor({ t, value, onChange }: { t: TT; value: StoryChapter[]; onChange: (v: StoryChapter[]) => void }) {
  const set = (i: number, patch: Partial<StoryChapter>) => onChange(value.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const add = () =>
    onChange([...value, { id: `chapter-${value.length + 1}`, component: { en: "", ar: "" }, title: { en: "", ar: "" }, body: { en: "", ar: "" }, icon: "Info" }]);
  return (
    <Section title={t.sec.story} onAdd={add} addLabel={t.sec.addChapter}>
      {value.length === 0 && <p className={labelCls}>{t.sec.empty}</p>}
      {value.map((c, i) => (
        <div key={i} className="flex flex-col gap-gutter-xs rounded border border-outline-variant/70 bg-surface-container-low p-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <input className={cn(inputCls, "w-36")} placeholder={`${t.sec.component} (${t.f.en})`} value={c.component.en} onChange={(e) => set(i, { component: { ...c.component, en: e.target.value } })} />
            <input className={cn(inputCls, "w-36")} dir="rtl" placeholder={`${t.sec.component} (${t.f.ar})`} value={c.component.ar} onChange={(e) => set(i, { component: { ...c.component, ar: e.target.value } })} />
            <input className={cn(inputCls, "w-28")} dir="ltr" placeholder={t.f.icon} value={c.icon} onChange={(e) => set(i, { icon: e.target.value })} />
            <RemoveBtn onClick={() => onChange(value.filter((_, j) => j !== i))} label={t.sec.remove} />
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <input className={cn(inputCls, "w-44")} placeholder={`${t.sec.title} (${t.f.en})`} value={c.title.en} onChange={(e) => set(i, { title: { ...c.title, en: e.target.value } })} />
            <input className={cn(inputCls, "w-44")} dir="rtl" placeholder={`${t.sec.title} (${t.f.ar})`} value={c.title.ar} onChange={(e) => set(i, { title: { ...c.title, ar: e.target.value } })} />
          </div>
          <div className="grid grid-cols-1 gap-gutter-xs sm:grid-cols-2">
            <textarea className={cn(inputCls, "min-h-16 resize-y")} placeholder={`${t.sec.body} (${t.f.en})`} value={c.body.en} onChange={(e) => set(i, { body: { ...c.body, en: e.target.value } })} />
            <textarea className={cn(inputCls, "min-h-16 resize-y")} dir="rtl" placeholder={`${t.sec.body} (${t.f.ar})`} value={c.body.ar} onChange={(e) => set(i, { body: { ...c.body, ar: e.target.value } })} />
          </div>
        </div>
      ))}
    </Section>
  );
}

/* ----------------------------------------------------------------------- */
/* Branches                                                                */
/* ----------------------------------------------------------------------- */

function BranchesEditor({ data, t, L, locale, post }: { data: ContentData; t: TT; L: LFn; locale: Locale; post: Post }) {
  const [adding, setAdding] = useState(false);
  const createdIds = new Set(data.overrides.branches?.created?.map((c) => c.id) ?? []);
  const del = async (id: string) => {
    if (!window.confirm(t.confirmDeleteBranch)) return;
    await post({ action: "deleteBranch", id });
  };
  return (
    <div className="flex flex-col gap-gutter-md">
      <div>
        <GhostBtn onClick={() => setAdding((v) => !v)} label={t.newBranch} icon="Plus" />
      </div>
      {adding && <BranchForm data={data} t={t} locale={locale} post={post} onDone={() => setAdding(false)} />}
      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        {data.branches.map((b) => (
          <BranchForm
            key={b.id}
            branch={b}
            data={data}
            t={t}
            locale={locale}
            post={post}
            badge={createdIds.has(b.id) ? t.custom : undefined}
            onDelete={() => void del(b.id)}
          />
        ))}
      </div>
    </div>
  );
}

function BranchForm({
  branch,
  t,
  locale,
  post,
  onDone,
  onDelete,
  badge,
}: {
  branch?: Branch;
  data: ContentData;
  t: TT;
  locale: Locale;
  post: Post;
  onDone?: () => void;
  onDelete?: () => void;
  badge?: string;
}) {
  const isNew = !branch;
  const [nameEn, setNameEn] = useState(branch?.name.en ?? "");
  const [nameAr, setNameAr] = useState(branch?.name.ar ?? "");
  const [cityEn, setCityEn] = useState(branch?.city.en ?? "");
  const [cityAr, setCityAr] = useState(branch?.city.ar ?? "");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const fields = { name: { en: nameEn, ar: nameAr }, city: { en: cityEn, ar: cityAr } };
    const ok = isNew
      ? await post({ action: "createBranch", branch: fields })
      : await post({ action: "patchBranch", id: branch!.id, fields });
    setBusy(false);
    if (ok && onDone) onDone();
  };

  return (
    <Card badge={badge ? { text: badge, tone: "custom" } : undefined}>
      <div className="grid grid-cols-2 gap-gutter-sm">
        <Field label={`${t.f.name} (${t.f.en})`}>
          <input className={inputCls} value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
        </Field>
        <Field label={`${t.f.name} (${t.f.ar})`}>
          <input className={inputCls} dir="rtl" value={nameAr} onChange={(e) => setNameAr(e.target.value)} />
        </Field>
        <Field label={`${t.f.city} (${t.f.en})`}>
          <input className={inputCls} value={cityEn} onChange={(e) => setCityEn(e.target.value)} />
        </Field>
        <Field label={`${t.f.city} (${t.f.ar})`}>
          <input className={inputCls} dir="rtl" value={cityAr} onChange={(e) => setCityAr(e.target.value)} />
        </Field>
      </div>
      <div className="flex items-center gap-gutter-xs">
        <SaveBtn onClick={() => void save()} disabled={busy || !nameEn} label={isNew ? t.create : t.save} />
        {onDone && <GhostBtn onClick={onDone} label={t.cancel} />}
        {onDelete && <GhostBtn onClick={onDelete} label={t.delete} icon="Trash" danger />}
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------------------- */
/* Categories                                                              */
/* ----------------------------------------------------------------------- */

function CategoriesEditor({ data, t, L, locale, post }: { data: ContentData; t: TT; L: LFn; locale: Locale; post: Post }) {
  const [adding, setAdding] = useState(false);
  const createdIds = new Set(data.overrides.categories?.created?.map((c) => c.id) ?? []);
  const del = async (id: string) => {
    if (!window.confirm(t.confirmDeleteCat)) return;
    await post({ action: "deleteCategory", id });
  };
  return (
    <div className="flex flex-col gap-gutter-md">
      <div>
        <GhostBtn onClick={() => setAdding((v) => !v)} label={t.newCategory} icon="Plus" />
      </div>
      {adding && <CategoryForm t={t} locale={locale} post={post} onDone={() => setAdding(false)} />}
      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        {data.categories.map((c) => (
          <CategoryForm
            key={c.id}
            category={c}
            t={t}
            locale={locale}
            post={post}
            badge={createdIds.has(c.id) ? t.custom : undefined}
            onDelete={() => void del(c.id)}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryForm({
  category,
  t,
  locale,
  post,
  onDone,
  onDelete,
  badge,
}: {
  category?: Category;
  t: TT;
  locale: Locale;
  post: Post;
  onDone?: () => void;
  onDelete?: () => void;
  badge?: string;
}) {
  const isNew = !category;
  const [nameEn, setNameEn] = useState(category?.name.en ?? "");
  const [nameAr, setNameAr] = useState(category?.name.ar ?? "");
  const [tagEn, setTagEn] = useState(category?.tagline.en ?? "");
  const [tagAr, setTagAr] = useState(category?.tagline.ar ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "Bike");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const fields = { name: { en: nameEn, ar: nameAr }, tagline: { en: tagEn, ar: tagAr }, icon };
    const ok = isNew
      ? await post({ action: "createCategory", category: fields })
      : await post({ action: "patchCategory", id: category!.id, fields });
    setBusy(false);
    if (ok && onDone) onDone();
  };

  return (
    <Card badge={badge ? { text: badge, tone: "custom" } : undefined}>
      <div className="grid grid-cols-2 gap-gutter-sm">
        <Field label={`${t.f.name} (${t.f.en})`}>
          <input className={inputCls} value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
        </Field>
        <Field label={`${t.f.name} (${t.f.ar})`}>
          <input className={inputCls} dir="rtl" value={nameAr} onChange={(e) => setNameAr(e.target.value)} />
        </Field>
        <Field label={`${t.f.tagline} (${t.f.en})`}>
          <input className={inputCls} value={tagEn} onChange={(e) => setTagEn(e.target.value)} />
        </Field>
        <Field label={`${t.f.tagline} (${t.f.ar})`}>
          <input className={inputCls} dir="rtl" value={tagAr} onChange={(e) => setTagAr(e.target.value)} />
        </Field>
        <Field label={t.f.icon}>
          <input className={inputCls} dir="ltr" value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="Bike / Gauge / Route" />
        </Field>
      </div>
      <div className="flex items-center gap-gutter-xs">
        <SaveBtn onClick={() => void save()} disabled={busy || !nameEn} label={isNew ? t.create : t.save} />
        {onDone && <GhostBtn onClick={onDone} label={t.cancel} />}
        {onDelete && <GhostBtn onClick={onDelete} label={t.delete} icon="Trash" danger />}
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------------------- */
/* Brands (manufacturers)                                                  */
/* ----------------------------------------------------------------------- */

function BrandsEditor({ data, t, post, onToast }: { data: ContentData; t: TT; post: Post; onToast: Toast }) {
  const [adding, setAdding] = useState(false);
  const createdIds = new Set(data.overrides.brands?.created?.map((b) => b.id) ?? []);
  const del = async (id: string) => {
    if (data.motorcycles.some((m) => m.brandId === id)) {
      onToast("err", t.brandInUse);
      return;
    }
    if (!window.confirm(t.confirmDeleteBrand)) return;
    await post({ action: "deleteBrand", id });
  };
  return (
    <div className="flex flex-col gap-gutter-md">
      <div>
        <GhostBtn onClick={() => setAdding((v) => !v)} label={t.newBrand} icon="Plus" />
      </div>
      {adding && <BrandForm t={t} post={post} onDone={() => setAdding(false)} />}
      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        {data.brands.map((b) => (
          <BrandForm
            key={b.id}
            brand={b}
            t={t}
            post={post}
            badge={createdIds.has(b.id) ? t.custom : undefined}
            onDelete={() => void del(b.id)}
          />
        ))}
      </div>
    </div>
  );
}

function BrandForm({
  brand,
  t,
  post,
  onDone,
  onDelete,
  badge,
}: {
  brand?: BrandRef;
  t: TT;
  post: Post;
  onDone?: () => void;
  onDelete?: () => void;
  badge?: string;
}) {
  const isNew = !brand;
  const [name, setName] = useState(brand?.name ?? "");
  const [slug, setSlug] = useState("");
  const [partner, setPartner] = useState(Boolean(brand?.partner));
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const ok = isNew
      ? await post({ action: "createBrand", brand: { id: slug || name, name, partner } })
      : await post({ action: "patchBrand", id: brand!.id, fields: { name, partner } });
    setBusy(false);
    if (ok && onDone) onDone();
  };

  return (
    <Card badge={badge ? { text: badge, tone: "custom" } : undefined}>
      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        <Field label={t.f.name}>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="BENELLI" />
        </Field>
        {isNew && (
          <Field label={t.f.slug}>
            <input className={inputCls} dir="ltr" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="benelli" />
          </Field>
        )}
        <label className="flex items-center gap-gutter-xs font-body text-body-sm text-on-surface sm:col-span-2">
          <input type="checkbox" checked={partner} onChange={(e) => setPartner(e.target.checked)} />
          {t.f.partner}
        </label>
      </div>
      <div className="flex items-center gap-gutter-xs">
        <SaveBtn onClick={() => void save()} disabled={busy || name.trim().length < 2} label={isNew ? t.create : t.save} />
        {onDone && <GhostBtn onClick={onDone} label={t.cancel} />}
        {onDelete && <GhostBtn onClick={onDelete} label={t.delete} icon="Trash" danger />}
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------------------- */
/* Featured curation                                                       */
/* ----------------------------------------------------------------------- */

function FeaturedEditor({ data, t, locale, post }: { data: ContentData; t: TT; locale: Locale; post: Post }) {
  const [busy, setBusy] = useState(false);
  const featured = data.motorcycles.filter((m) => m.featured).sort((a, b) => b.popularity - a.popularity);
  const others = data.motorcycles.filter((m) => !m.featured);

  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    await fn();
    setBusy(false);
  };

  const feature = (slug: string, on: boolean) =>
    run(async () => {
      await post({ action: "patchMotorcycle", slug, fields: { featured: on } });
    });

  const move = (i: number, dir: -1 | 1) =>
    run(async () => {
      const j = i + dir;
      if (j < 0 || j >= featured.length) return;
      const a = featured[i]!;
      const b = featured[j]!;
      // Swap popularity so the display order flips; bump on ties so it always moves.
      const newA = b.popularity === a.popularity ? a.popularity + (dir < 0 ? 1 : -1) : b.popularity;
      await post({ action: "patchMotorcycle", slug: a.slug, fields: { popularity: newA } });
      await post({ action: "patchMotorcycle", slug: b.slug, fields: { popularity: a.popularity } });
    });

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-1">
        <h3 className="font-title text-title-sm text-on-surface">{t.feat.title}</h3>
        <p className="font-body text-body-sm text-on-surface-variant">{t.feat.hint}</p>
      </div>

      {/* Featured, in display order */}
      <div className="flex flex-col gap-gutter-sm">
        {featured.length === 0 ? (
          <Locked text={t.feat.none} />
        ) : (
          featured.map((m, i) => (
            <div key={m.slug} className="flex items-center justify-between gap-gutter-sm rounded-md border border-outline-variant bg-surface p-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 font-label text-label-sm text-primary">{i + 1}</span>
                <span className="font-title text-body-md text-on-surface">{m.name}</span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <ArrowBtn label={t.feat.up} disabled={busy || i === 0} onClick={() => void move(i, -1)} flip />
                <ArrowBtn label={t.feat.down} disabled={busy || i === featured.length - 1} onClick={() => void move(i, 1)} />
                <GhostBtn onClick={() => void feature(m.slug, false)} label={t.feat.remove} icon="X" danger />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Other models */}
      {others.length > 0 && (
        <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          <h4 className="font-label text-label-md text-on-surface-variant">{t.feat.others}</h4>
          <div className="grid grid-cols-1 gap-gutter-xs sm:grid-cols-2">
            {others.map((m) => (
              <div key={m.slug} className="flex items-center justify-between gap-gutter-sm rounded border border-outline-variant bg-surface p-gutter-sm">
                <span className="font-body text-body-sm text-on-surface">{m.name}</span>
                <GhostBtn onClick={() => void feature(m.slug, true)} label={t.feat.add} icon="Star" disabled={busy} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Home-page layout (section visibility + order)                           */
/* ----------------------------------------------------------------------- */

function HomeEditor({ data, t, post }: { data: ContentData; t: TT; post: Post }) {
  const [sections, setSections] = useState<HomeSection[]>(data.home);
  const [busy, setBusy] = useState(false);

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const next = sections.slice();
    [next[i], next[j]] = [next[j]!, next[i]!];
    setSections(next);
  };
  const toggle = (i: number) =>
    setSections((prev) => prev.map((s, k) => (k === i ? { ...s, enabled: !s.enabled } : s)));

  const save = async () => {
    setBusy(true);
    await post({ action: "setHomeSections", sections });
    setBusy(false);
  };

  return (
    <div className="flex max-w-xl flex-col gap-gutter-md">
      <div className="flex flex-col gap-1">
        <h3 className="font-title text-title-sm text-on-surface">{t.homeT.title}</h3>
        <p className="font-body text-body-sm text-on-surface-variant">{t.homeT.hint}</p>
      </div>
      <div className="flex flex-col gap-gutter-sm">
        {sections.map((s, i) => (
          <div key={s.id} className="flex items-center justify-between gap-gutter-sm rounded-md border border-outline-variant bg-surface p-gutter-sm">
            <label className="flex cursor-pointer items-center gap-gutter-sm">
              <input type="checkbox" checked={s.enabled} onChange={() => toggle(i)} />
              <span className={cn("font-title text-body-md", s.enabled ? "text-on-surface" : "text-on-surface-variant line-through")}>
                {t.homeT.sections[s.id]}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">{s.enabled ? t.homeT.on : t.homeT.off}</span>
            </label>
            <div className="flex items-center gap-gutter-xs">
              <ArrowBtn label={t.homeT.up} disabled={i === 0} onClick={() => move(i, -1)} flip />
              <ArrowBtn label={t.homeT.down} disabled={i === sections.length - 1} onClick={() => move(i, 1)} />
            </div>
          </div>
        ))}
      </div>
      <div>
        <SaveBtn onClick={() => void save()} disabled={busy} label={t.homeT.save} />
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Site settings (contact + social)                                        */
/* ----------------------------------------------------------------------- */

function SettingsEditor({
  data,
  t,
  post,
  token,
  reload,
  onToast,
}: {
  data: ContentData;
  t: TT;
  post: Post;
  token: string;
  reload: () => Promise<void>;
  onToast: Toast;
}) {
  const s = data.settings;
  const [whatsapp, setWhatsapp] = useState(s.whatsapp ?? "");
  const [facebook, setFacebook] = useState(s.social.facebook ?? "");
  const [instagram, setInstagram] = useState(s.social.instagram ?? "");
  const [tiktok, setTiktok] = useState(s.social.tiktok ?? "");
  const [youtube, setYoutube] = useState(s.social.youtube ?? "");
  const [busy, setBusy] = useState(false);
  const [bgBusy, setBgBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    await post({
      action: "setSettings",
      settings: { whatsapp, social: { facebook, instagram, tiktok, youtube } },
    });
    setBusy(false);
  };

  // The custom backdrop is uploaded (and activated) in one request; then refresh the preview.
  const backdrop = s.showroomBackdrop?.trim() || "";
  const uploadBackdrop = async (file: File) => {
    setBgBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/site-asset", { method: "POST", headers: { "x-admin-token": token }, body: fd });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        onToast("err", t.err);
      } else {
        onToast("ok", t.saved);
        await reload();
      }
    } catch {
      onToast("err", t.err);
    } finally {
      setBgBusy(false);
    }
  };
  const resetBackdrop = async () => {
    setBgBusy(true);
    try {
      const res = await fetch("/api/admin/site-asset", { method: "DELETE", headers: { "x-admin-token": token } });
      if (!res.ok) onToast("err", t.err);
      else {
        onToast("ok", t.saved);
        await reload();
      }
    } catch {
      onToast("err", t.err);
    } finally {
      setBgBusy(false);
    }
  };

  return (
    <div className="flex max-w-xl flex-col gap-gutter-md">
      <Card>
        <h3 className="font-title text-title-sm text-on-surface">{t.set.title}</h3>
        <Field label={t.set.whatsapp}>
          <input
            className={inputCls}
            dir="ltr"
            inputMode="numeric"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="201001234567"
          />
          <span className="font-body text-body-sm text-on-surface-variant">{t.set.whatsappHint}</span>
        </Field>
        <h4 className="mt-2 font-label text-label-md text-on-surface-variant">{t.set.social}</h4>
        <Field label={t.set.facebook}>
          <input className={inputCls} dir="ltr" value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://facebook.com/…" />
        </Field>
        <Field label={t.set.instagram}>
          <input className={inputCls} dir="ltr" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="https://instagram.com/…" />
        </Field>
        <Field label={t.set.tiktok}>
          <input className={inputCls} dir="ltr" value={tiktok} onChange={(e) => setTiktok(e.target.value)} placeholder="https://tiktok.com/@…" />
        </Field>
        <Field label={t.set.youtube}>
          <input className={inputCls} dir="ltr" value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="https://youtube.com/@…" />
        </Field>
        <span className="font-body text-body-sm text-on-surface-variant">{t.set.socialHint}</span>
        <div>
          <SaveBtn onClick={() => void save()} disabled={busy} label={t.save} />
        </div>
      </Card>

      <Card>
        <h3 className="font-title text-title-sm text-on-surface">{t.set.bgTitle}</h3>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-outline-variant bg-surface-container-low">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={backdrop || "/showroom/stage.webp"} alt="" className="h-full w-full object-cover" />
        </div>
        <span className="font-body text-body-sm text-on-surface-variant">{t.set.bgHint}</span>
        {!backdrop && (
          <span className="font-body text-body-sm italic text-on-surface-variant">{t.set.bgDefault}</span>
        )}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <label
            className={cn(
              "inline-flex cursor-pointer items-center justify-center rounded-md border border-primary bg-primary px-gutter-md py-2 font-label text-label-md text-on-primary",
              bgBusy && "pointer-events-none opacity-60",
            )}
          >
            {t.set.bgUpload}
            <input
              type="file"
              accept="image/webp,image/jpeg,image/png,image/avif"
              className="hidden"
              disabled={bgBusy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void uploadBackdrop(f);
              }}
            />
          </label>
          {backdrop && (
            <button
              type="button"
              onClick={() => void resetBackdrop()}
              disabled={bgBusy}
              className="inline-flex items-center justify-center rounded-md border border-outline-variant px-gutter-md py-2 font-label text-label-md text-on-surface disabled:opacity-60"
            >
              {t.set.bgReset}
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Site text (strings)                                                     */
/* ----------------------------------------------------------------------- */

function StringsEditor({ data, t, locale, post }: { data: ContentData; t: TT; locale: Locale; post: Post }) {
  const [lang, setLang] = useState<Locale>(locale);
  const [q, setQ] = useState("");
  const base = data.strings[lang];
  const overrides = data.strings.overrides?.[lang] ?? {};

  const keys = useMemo(() => {
    const query = q.trim().toLowerCase();
    return Object.keys(base)
      .filter((k) => !query || k.toLowerCase().includes(query) || base[k]!.toLowerCase().includes(query))
      .slice(0, 120);
  }, [base, q]);

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <div className="flex gap-gutter-xs rounded-md border border-outline-variant p-1">
          {(["en", "ar"] as Locale[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={cn(
                "rounded px-gutter-md py-1 font-label text-label-md",
                lang === l ? "bg-primary text-on-primary" : "text-on-surface-variant",
              )}
            >
              {l === "en" ? "English" : "العربية"}
            </button>
          ))}
        </div>
        <input className={cn(inputCls, "max-w-xs")} placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="flex flex-col divide-y divide-outline-variant/60">
        {keys.map((k) => (
          <StringRow key={`${lang}:${k}`} k={k} lang={lang} baseVal={base[k]!} override={overrides[k]} t={t} post={post} />
        ))}
      </div>
    </div>
  );
}

function StringRow({
  k,
  lang,
  baseVal,
  override,
  t,
  post,
}: {
  k: string;
  lang: Locale;
  baseVal: string;
  override?: string;
  t: TT;
  post: Post;
}) {
  const [val, setVal] = useState(override ?? baseVal);
  const [busy, setBusy] = useState(false);
  const dirty = val !== (override ?? baseVal);
  const isOverridden = override !== undefined;

  const save = async () => {
    setBusy(true);
    await post({ action: "setString", locale: lang, path: k, value: val });
    setBusy(false);
  };
  const reset = async () => {
    setBusy(true);
    const ok = await post({ action: "clearString", locale: lang, path: k });
    if (ok) setVal(baseVal);
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-1 py-gutter-sm sm:flex-row sm:items-center sm:gap-gutter-sm">
      <code className="shrink-0 font-mono text-body-sm text-primary sm:w-56" dir="ltr">
        {k}
        {isOverridden && <span className="ms-1 text-warning">●</span>}
      </code>
      <input
        className={inputCls}
        dir={lang === "ar" ? "rtl" : "ltr"}
        value={val}
        onChange={(e) => setVal(e.target.value)}
      />
      <div className="flex shrink-0 items-center gap-gutter-xs">
        <SaveBtn onClick={() => void save()} disabled={busy || !dirty} label={t.save} />
        {isOverridden && <GhostBtn onClick={() => void reset()} label={t.reset} icon="RotateCw" />}
      </div>
    </div>
  );
}
