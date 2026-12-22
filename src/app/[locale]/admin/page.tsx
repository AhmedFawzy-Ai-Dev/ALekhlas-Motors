import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getMotorcycles, getBranches, getCategories, getBrands } from "@/lib/content.server";
import { lt } from "@/lib/localize";
import { authentic3dManifest } from "@/data/model3dManifest";
import { buildCatalogStats } from "@/lib/dashboard";
import { AdminDashboard, type AdminModel, type AdminStrings } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = { title: "Media Manager", robots: { index: false } };
// Reflect live admin overrides (added/edited models, brands, branches).
export const dynamic = "force-dynamic";

export default async function AdminPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const [motorcycles, branches, categories, brandList] = await Promise.all([
    getMotorcycles(),
    getBranches(),
    getCategories(),
    getBrands(),
  ]);
  const brandNameOf = (id: string) => brandList.find((b) => b.id === id)?.name ?? id;

  const models: AdminModel[] = motorcycles.map((m) => ({
    brandId: m.brandId,
    brandName: brandNameOf(m.brandId),
    slug: m.slug,
    name: m.name,
    colors: m.colors.map((c) => ({ id: c.id, name: lt(c.name, locale), hex: c.hex })),
    angles: m.angles.map((a) => ({ id: a.id, label: lt(a.label, locale) })),
  }));

  const has3d: Record<string, boolean> = {};
  const modelNames: Record<string, string> = {};
  for (const m of motorcycles) {
    has3d[`${m.brandId}/${m.slug}`] = Boolean(authentic3dManifest[`${m.brandId}/${m.slug}`]);
    modelNames[m.slug] = m.name;
  }
  const branchNames: Record<string, string> = {};
  for (const b of branches) branchNames[b.id] = lt(b.name, locale);

  const t: AdminStrings = {
    title: dict.admin.title,
    subtitle: dict.admin.subtitle,
    howto: dict.admin.howto,
    registered: dict.admin.registered,
    placeholderActive: dict.admin.placeholderActive,
    uploadCta: dict.admin.uploadCta,
    tokenLabel: dict.admin.tokenLabel,
    tokenHint: dict.admin.tokenHint,
    insecureToken: dict.admin.insecureToken,
    selectColor: dict.admin.selectColor,
    uploading: dict.admin.uploading,
    uploadSuccess: dict.admin.uploadSuccess,
    uploadError: dict.admin.uploadError,
    authError: dict.admin.authError,
    remove: dict.admin.remove,
    removedPhoto: dict.admin.removedPhoto,
    chooseFile: dict.admin.chooseFile,
    model3dTitle: dict.admin.model3dTitle,
    model3dAuthentic: dict.admin.model3dAuthentic,
    model3dGeneric: dict.admin.model3dGeneric,
    model3dNone: dict.admin.model3dNone,
    upload3dCta: dict.admin.upload3dCta,
    model3dHint: dict.admin.model3dHint,
    model3dUploaded: dict.admin.model3dUploaded,
    model3dRemoved: dict.admin.model3dRemoved,
    comingSoon: dict.admin.comingSoon,
    inquiriesTitle: dict.admin.inquiriesTitle,
    inquiriesHint: dict.admin.inquiriesHint,
    noInquiries: dict.admin.noInquiries,
    refresh: dict.admin.refresh,
    cashTab: dict.inquiry.cashTab,
    installmentTab: dict.inquiry.installmentTab,
    statusNew: dict.admin.statusNew,
    statusContacted: dict.admin.statusContacted,
    markContacted: dict.admin.markContacted,
    markNew: dict.admin.markNew,
    deleteLead: dict.admin.deleteLead,
    confirmDelete: dict.admin.confirmDelete,
    exportCsv: dict.admin.exportCsv,
    statusUpdated: dict.admin.statusUpdated,
    leadDeleted: dict.admin.leadDeleted,
    actionError: dict.admin.actionError,
    dash: dict.admin.dash,
  };

  const catalog = buildCatalogStats(motorcycles, branches, categories, locale, brandNameOf);

  return (
    <AdminDashboard
      models={models}
      catalog={catalog}
      has3d={has3d}
      modelNames={modelNames}
      branchNames={branchNames}
      locale={locale}
      t={t}
    />
  );
}
