"use client";

import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import {
  UPLOADS_INDEX_URL,
  MODELS_INDEX_URL,
  IMAGE_ADJUST_INDEX_URL,
  uploadKey,
  modelKey,
  imageAdjustStyle,
  type UploadsIndex,
  type ModelsIndex,
  type ImageAdjustIndex,
} from "@/lib/uploads";
import { clampImageAdjust, DEFAULT_IMAGE_ADJUST, type ImageAdjust } from "@/lib/content";
import type { Inquiry, InquiryStatus } from "@/lib/inquiries";
import { invalidateUploadsIndex, invalidateAdjustIndex } from "@/components/product/ProductImage";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";
import { DEFAULT_SHOWROOM_BACKDROP } from "@/components/product/ProductStageBackdrop";
import { DashboardOverview, type DashStrings } from "./DashboardOverview";
import { ContentManager } from "./ContentManager";
import type { CatalogStats } from "@/lib/dashboard";
import type { Locale } from "@/types";

export interface AdminModel {
  brandId: string;
  brandName: string;
  slug: string;
  name: string;
  colors: { id: string; name: string; hex: string }[];
  angles: { id: string; label: string }[];
}

export interface AdminStrings {
  title: string;
  subtitle: string;
  howto: string;
  registered: string;
  placeholderActive: string;
  uploadCta: string;
  tokenLabel: string;
  tokenHint: string;
  insecureToken: string;
  selectColor: string;
  uploading: string;
  uploadSuccess: string;
  uploadError: string;
  authError: string;
  remove: string;
  removedPhoto: string;
  chooseFile: string;
  model3dTitle: string;
  model3dAuthentic: string;
  model3dGeneric: string;
  model3dNone: string;
  upload3dCta: string;
  model3dHint: string;
  model3dUploaded: string;
  model3dRemoved: string;
  comingSoon: string;
  inquiriesTitle: string;
  inquiriesHint: string;
  noInquiries: string;
  refresh: string;
  cashTab: string;
  installmentTab: string;
  statusNew: string;
  statusContacted: string;
  markContacted: string;
  markNew: string;
  deleteLead: string;
  confirmDelete: string;
  exportCsv: string;
  statusUpdated: string;
  leadDeleted: string;
  actionError: string;
  dash: DashStrings;
}

type Toast = { kind: "ok" | "err"; text: string } | null;

export function AdminDashboard({
  models,
  catalog,
  has3d,
  modelNames,
  branchNames,
  locale,
  t,
}: {
  models: AdminModel[];
  catalog: CatalogStats;
  has3d: Record<string, boolean>;
  modelNames: Record<string, string>;
  branchNames: Record<string, string>;
  locale: string;
  t: AdminStrings;
}) {
  const [view, setView] = useState<"overview" | "content" | "leads" | "media">("overview");
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [index, setIndex] = useState<UploadsIndex>({});
  const [modelIndex, setModelIndex] = useState<ModelsIndex>({});
  const [adjustIndex, setAdjustIndex] = useState<ImageAdjustIndex>({});
  const [bust, setBust] = useState<Record<string, number>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [busyAdjustKey, setBusyAdjustKey] = useState<string | null>(null);
  const [busyModelKey, setBusyModelKey] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [inquiries, setInquiries] = useState<Inquiry[] | null>(null);
  const [loadingInq, setLoadingInq] = useState(false);
  const [busyInq, setBusyInq] = useState<string | null>(null);

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as { authenticated?: boolean };
      setAuthed(Boolean(data.authenticated));
    } catch {
      setAuthed(false);
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const refreshIndex = useCallback(async () => {
    try {
      const res = await fetch(`${UPLOADS_INDEX_URL}?t=${Date.now()}`, { cache: "no-store" });
      setIndex(res.ok ? ((await res.json()) as UploadsIndex) : {});
    } catch {
      setIndex({});
    }
  }, []);

  useEffect(() => {
    void refreshIndex();
  }, [refreshIndex]);

  const refreshModels = useCallback(async () => {
    try {
      const res = await fetch(`${MODELS_INDEX_URL}?t=${Date.now()}`, { cache: "no-store" });
      setModelIndex(res.ok ? ((await res.json()) as ModelsIndex) : {});
    } catch {
      setModelIndex({});
    }
  }, []);

  useEffect(() => {
    void refreshModels();
  }, [refreshModels]);

  const refreshAdjust = useCallback(async () => {
    try {
      const res = await fetch(`${IMAGE_ADJUST_INDEX_URL}?t=${Date.now()}`, { cache: "no-store" });
      setAdjustIndex(res.ok ? ((await res.json()) as ImageAdjustIndex) : {});
    } catch {
      setAdjustIndex({});
    }
  }, []);

  useEffect(() => {
    void refreshAdjust();
  }, [refreshAdjust]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Step 1: email + password → a code is emailed. Returns the masked destination.
  const login = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; sentTo?: string }> => {
      setAuthBusy(true);
      try {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; sentTo?: string };
        if (!res.ok || !data.ok) {
          setToast({ kind: "err", text: t.authError });
          return { ok: false };
        }
        return { ok: true, sentTo: data.sentTo };
      } catch {
        setToast({ kind: "err", text: t.authError });
        return { ok: false };
      } finally {
        setAuthBusy(false);
      }
    },
    [t],
  );

  // Step 2: confirm the emailed code → establishes the session.
  const verifyOtp = useCallback(
    async (code: string): Promise<boolean> => {
      setAuthBusy(true);
      try {
        const res = await fetch("/api/admin/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setToast({ kind: "err", text: t.authError });
          return false;
        }
        setAuthed(true);
        return true;
      } catch {
        setToast({ kind: "err", text: t.authError });
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [t],
  );

  const resendOtp = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/resend-otp", { method: "POST" });
      return res.ok;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    setAuthed(false);
    setInquiries(null);
  }, []);

  const loadInquiries = useCallback(async () => {
    if (!authed) {
      setInquiries(null);
      return;
    }
    setLoadingInq(true);
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" });
      if (!res.ok) {
        setInquiries(null);
        if (res.status === 401) {
          setAuthed(false);
          setToast({ kind: "err", text: t.authError });
        }
        return;
      }
      const data = (await res.json()) as { ok?: boolean; inquiries?: Inquiry[] };
      setInquiries(data.inquiries ?? []);
    } catch {
      setInquiries(null);
    } finally {
      setLoadingInq(false);
    }
  }, [authed, t]);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  const setLeadStatus = useCallback(
    async (id: string, status: InquiryStatus) => {
      if (!authed) return;
      setBusyInq(id);
      try {
        const res = await fetch("/api/admin/inquiries", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status }),
        });
        if (!res.ok) {
          setToast({ kind: "err", text: res.status === 401 ? t.authError : t.actionError });
          return;
        }
        setInquiries((prev) => (prev ? prev.map((q) => (q.id === id ? { ...q, status } : q)) : prev));
        setToast({ kind: "ok", text: t.statusUpdated });
      } catch {
        setToast({ kind: "err", text: t.actionError });
      } finally {
        setBusyInq(null);
      }
    },
    [authed, t],
  );

  const removeLead = useCallback(
    async (id: string) => {
      if (!authed) return;
      if (!window.confirm(t.confirmDelete)) return;
      setBusyInq(id);
      try {
        const res = await fetch(`/api/admin/inquiries?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          setToast({ kind: "err", text: res.status === 401 ? t.authError : t.actionError });
          return;
        }
        setInquiries((prev) => (prev ? prev.filter((q) => q.id !== id) : prev));
        setToast({ kind: "ok", text: t.leadDeleted });
      } catch {
        setToast({ kind: "err", text: t.actionError });
      } finally {
        setBusyInq(null);
      }
    },
    [authed, t],
  );

  const exportCsv = useCallback(async () => {
    if (!authed) return;
    try {
      const res = await fetch("/api/admin/inquiries/export", { cache: "no-store" });
      if (!res.ok) {
        setToast({ kind: "err", text: res.status === 401 ? t.authError : t.actionError });
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `alekhlas-leads-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setToast({ kind: "err", text: t.actionError });
    }
  }, [authed, t]);

  const upload = useCallback(
    async (m: AdminModel, colorId: string, angleId: string, file: File) => {
      const key = uploadKey(m.brandId, m.slug, colorId, angleId);
      setBusyKey(key);
      try {
        const fd = new FormData();
        fd.set("brandId", m.brandId);
        fd.set("modelSlug", m.slug);
        fd.set("colorId", colorId);
        fd.set("angleId", angleId);
        fd.set("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; path?: string; error?: string };
        if (!res.ok || !data.ok) {
          setToast({ kind: "err", text: res.status === 401 ? t.authError : data.error || t.uploadError });
          return;
        }
        setIndex((prev) => ({ ...prev, [key]: data.path as string }));
        setBust((prev) => ({ ...prev, [key]: Date.now() }));
        invalidateUploadsIndex();
        setToast({ kind: "ok", text: t.uploadSuccess });
      } catch {
        setToast({ kind: "err", text: t.uploadError });
      } finally {
        setBusyKey(null);
      }
    },
    [t],
  );

  const remove = useCallback(
    async (m: AdminModel, colorId: string, angleId: string) => {
      const key = uploadKey(m.brandId, m.slug, colorId, angleId);
      setBusyKey(key);
      try {
        const qs = new URLSearchParams({ brandId: m.brandId, modelSlug: m.slug, colorId, angleId });
        const res = await fetch(`/api/admin/upload?${qs.toString()}`, {
          method: "DELETE",
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setToast({ kind: "err", text: res.status === 401 ? t.authError : data.error || t.uploadError });
          return;
        }
        setIndex((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        invalidateUploadsIndex();
        setToast({ kind: "ok", text: t.removedPhoto });
      } catch {
        setToast({ kind: "err", text: t.uploadError });
      } finally {
        setBusyKey(null);
      }
    },
    [t],
  );

  const saveAdjust = useCallback(
    async (key: string, adjust: ImageAdjust) => {
      setBusyAdjustKey(key);
      try {
        const res = await fetch("/api/admin/image-adjust", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, ...adjust }),
        });
        if (!res.ok) {
          setToast({ kind: "err", text: res.status === 401 ? t.authError : t.actionError });
          return;
        }
        setAdjustIndex((prev) => ({ ...prev, [key]: clampImageAdjust(adjust) }));
        invalidateAdjustIndex();
        setToast({ kind: "ok", text: t.statusUpdated });
      } catch {
        setToast({ kind: "err", text: t.actionError });
      } finally {
        setBusyAdjustKey(null);
      }
    },
    [t],
  );

  const resetAdjust = useCallback(
    async (key: string) => {
      setBusyAdjustKey(key);
      try {
        const res = await fetch(`/api/admin/image-adjust?key=${encodeURIComponent(key)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          setToast({ kind: "err", text: res.status === 401 ? t.authError : t.actionError });
          return;
        }
        setAdjustIndex((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        invalidateAdjustIndex();
        setToast({ kind: "ok", text: t.statusUpdated });
      } catch {
        setToast({ kind: "err", text: t.actionError });
      } finally {
        setBusyAdjustKey(null);
      }
    },
    [t],
  );

  const uploadModel = useCallback(
    async (m: AdminModel, file: File) => {
      const key = modelKey(m.brandId, m.slug);
      setBusyModelKey(key);
      try {
        const fd = new FormData();
        fd.set("brandId", m.brandId);
        fd.set("modelSlug", m.slug);
        fd.set("file", file);
        const res = await fetch("/api/admin/model", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; path?: string; error?: string };
        if (!res.ok || !data.ok) {
          setToast({ kind: "err", text: res.status === 401 ? t.authError : data.error || t.uploadError });
          return;
        }
        setModelIndex((prev) => ({ ...prev, [key]: data.path as string }));
        setToast({ kind: "ok", text: t.model3dUploaded });
      } catch {
        setToast({ kind: "err", text: t.uploadError });
      } finally {
        setBusyModelKey(null);
      }
    },
    [t],
  );

  const removeModel = useCallback(
    async (m: AdminModel) => {
      const key = modelKey(m.brandId, m.slug);
      setBusyModelKey(key);
      try {
        const qs = new URLSearchParams({ brandId: m.brandId, modelSlug: m.slug });
        const res = await fetch(`/api/admin/model?${qs.toString()}`, {
          method: "DELETE",
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setToast({ kind: "err", text: res.status === 401 ? t.authError : data.error || t.uploadError });
          return;
        }
        setModelIndex((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        setToast({ kind: "ok", text: t.model3dRemoved });
      } catch {
        setToast({ kind: "err", text: t.uploadError });
      } finally {
        setBusyModelKey(null);
      }
    },
    [t],
  );

  const uploadedCount = useMemo(() => Object.keys(index).length, [index]);
  const { showroomBackdrop } = useSiteSettings();
  const backdrop = showroomBackdrop || DEFAULT_SHOWROOM_BACKDROP;

  return (
    <div className="bg-surface py-section-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop">
        <header className="flex flex-col gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-sm font-label text-label-md uppercase text-primary">
            <Icon name="Upload" className="h-4 w-4" /> {t.howto}
          </span>
          <h1 className="font-headline text-headline-lg uppercase text-on-surface">{t.title}</h1>
          <p className="max-w-3xl font-body text-body-md text-on-surface-variant">{t.subtitle}</p>
          <p className="font-label text-label-sm text-on-surface-variant">
            {uploadedCount} · {t.registered}
          </p>
        </header>

        {authed === null ? (
          <p className="font-body text-body-md text-on-surface-variant">
            {locale === "ar" ? "بيتم التحقق…" : "Checking…"}
          </p>
        ) : !authed ? (
          <LoginForm
            busy={authBusy}
            locale={locale}
            onLogin={login}
            onVerify={verifyOtp}
            onResend={resendOtp}
          />
        ) : (
          <>
            {/* Signed-in bar */}
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-md border border-outline-variant bg-surface-container px-gutter-lg py-gutter-sm">
              <span className="inline-flex items-center gap-gutter-sm font-label text-label-md text-on-surface">
                <Icon name="Check" className="h-4 w-4 text-primary" />
                {locale === "ar" ? "مسجّل دخول كأدمن" : "Signed in as admin"}
              </span>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 rounded border border-outline-variant px-gutter-md py-1.5 font-label text-label-sm text-on-surface-variant hover:border-warning"
              >
                <Icon name="X" className="h-3.5 w-3.5" />
                {locale === "ar" ? "تسجيل خروج" : "Log out"}
              </button>
            </div>

        {/* View tabs */}
        <div className="flex gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-1">
          {(
            [
              { id: "overview", label: t.dash.tabOverview, icon: "Gauge" },
              { id: "content", label: locale === "ar" ? "المحتوى" : "Content", icon: "SlidersHorizontal" },
              { id: "leads", label: t.dash.tabLeads, icon: "MessageCircle" },
              { id: "media", label: t.dash.tabMedia, icon: "ImageIcon" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              aria-pressed={view === tab.id}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-gutter-xs rounded px-gutter-md py-2 font-label text-label-md transition-colors",
                view === tab.id
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:bg-surface-container-low",
              )}
            >
              <Icon name={tab.icon} className="h-4 w-4" />
              <span>
                {tab.label}
                {tab.id === "leads" && inquiries ? ` · ${inquiries.length}` : ""}
              </span>
            </button>
          ))}
        </div>

        {view === "overview" && (
          <DashboardOverview
            catalog={catalog}
            leads={inquiries}
            loading={loadingInq}
            tokenPresent={authed === true}
            modelNames={modelNames}
            branchNames={branchNames}
            locale={locale as Locale}
            t={t.dash}
          />
        )}

        {view === "content" && (
          <ContentManager
            authed={authed === true}
            locale={locale as Locale}
            onToast={(kind, text) => setToast({ kind: kind === "ok" ? "ok" : "err", text })}
          />
        )}

        {/* Customer inquiries (leads) */}
        {view === "leads" && (
        <div className="flex flex-col gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">
              {t.inquiriesTitle}
              {inquiries ? ` · ${inquiries.length}` : ""}
            </h2>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => void exportCsv()}
                disabled={!authed || !inquiries || inquiries.length === 0}
                className="inline-flex items-center gap-1 rounded border border-outline-variant px-2 py-1 font-label text-label-sm text-on-surface-variant hover:border-primary disabled:opacity-50"
              >
                <Icon name="Download" className="h-3.5 w-3.5" />
                {t.exportCsv}
              </button>
              <button
                type="button"
                onClick={() => void loadInquiries()}
                disabled={!authed || loadingInq}
                className="inline-flex items-center gap-1 rounded border border-outline-variant px-2 py-1 font-label text-label-sm text-on-surface-variant hover:border-primary disabled:opacity-50"
              >
                <Icon name="RotateCw" className="h-3.5 w-3.5" />
                {t.refresh}
              </button>
            </div>
          </div>

          {!authed ? (
            <p className="font-body text-body-sm text-on-surface-variant">{t.inquiriesHint}</p>
          ) : inquiries && inquiries.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-variant">{t.noInquiries}</p>
          ) : (
            <ul className="flex flex-col gap-gutter-xs">
              {(inquiries ?? []).map((q) => (
                <li
                  key={q.id}
                  className="flex flex-col gap-1 rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="flex items-center gap-gutter-xs">
                      <span className="font-title text-body-md text-on-surface">{q.name}</span>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-sm px-1.5 py-0.5 font-label text-label-sm",
                          q.status === "contacted"
                            ? "bg-success-container text-on-success-container"
                            : "bg-warning-container text-on-warning-container",
                        )}
                      >
                        {q.status === "contacted" ? t.statusContacted : t.statusNew}
                      </span>
                    </span>
                    <a href={`tel:${q.phone}`} dir="ltr" className="font-mono text-body-sm text-primary hover:underline">
                      {q.phone}
                    </a>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1 font-body text-body-sm text-on-surface-variant">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="Bike" className="h-3.5 w-3.5" />
                      {modelNames[q.model] ?? q.model}
                    </span>
                    {q.branch && (
                      <span className="inline-flex items-center gap-1">
                        <Icon name="MapPin" className="h-3.5 w-3.5" />
                        {branchNames[q.branch] ?? q.branch}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Icon name="CreditCard" className="h-3.5 w-3.5" />
                      {q.tab === "cash" ? t.cashTab : t.installmentTab}
                    </span>
                    <span className="inline-flex items-center gap-1 text-outline">
                      <Icon name="Clock" className="h-3.5 w-3.5" />
                      {new Date(q.createdAt).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB")}
                    </span>
                  </div>
                  {q.message && (
                    <p className="font-body text-body-sm text-on-surface">{q.message}</p>
                  )}
                  <div className="mt-1 flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => void setLeadStatus(q.id, q.status === "contacted" ? "new" : "contacted")}
                      disabled={busyInq === q.id}
                      className="inline-flex items-center gap-1 rounded border border-outline-variant px-2 py-1 font-label text-label-sm text-on-surface-variant hover:border-primary disabled:opacity-50"
                    >
                      <Icon name={q.status === "contacted" ? "RotateCw" : "Check"} className="h-3.5 w-3.5" />
                      {q.status === "contacted" ? t.markNew : t.markContacted}
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeLead(q.id)}
                      disabled={busyInq === q.id}
                      className="inline-flex items-center gap-1 rounded border border-outline-variant px-2 py-1 font-label text-label-sm text-on-surface-variant hover:border-warning disabled:opacity-50"
                    >
                      <Icon name="Trash" className="h-3.5 w-3.5" />
                      {t.deleteLead}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        )}

        {/* Model media matrix */}
        {view === "media" && (
        <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
          {models.map((m) => (
            <ModelCard
              key={`${m.brandId}/${m.slug}`}
              model={m}
              index={index}
              adjustIndex={adjustIndex}
              bust={bust}
              busyKey={busyKey}
              busyAdjustKey={busyAdjustKey}
              tokenPresent={authed === true}
              backdrop={backdrop}
              locale={locale}
              has3d={Boolean(has3d[`${m.brandId}/${m.slug}`])}
              modelRegistered={Boolean(modelIndex[modelKey(m.brandId, m.slug)])}
              modelBusy={busyModelKey === modelKey(m.brandId, m.slug)}
              t={t}
              onUpload={upload}
              onRemove={remove}
              onSaveAdjust={saveAdjust}
              onResetAdjust={resetAdjust}
              onUploadModel={uploadModel}
              onRemoveModel={removeModel}
            />
          ))}
        </div>
        )}
          </>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className={cn(
            "fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-md px-gutter-lg py-3 font-label text-label-md shadow-lg",
            toast.kind === "ok"
              ? "bg-success-container text-on-success-container"
              : "bg-warning-container text-on-warning-container",
          )}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

/**
 * Two-step admin login: email + password, then the one-time code emailed via
 * Resend. The session is established only after the code is confirmed.
 */
function LoginForm({
  busy,
  locale,
  onLogin,
  onVerify,
  onResend,
}: {
  busy: boolean;
  locale: string;
  onLogin: (email: string, password: string) => Promise<{ ok: boolean; sentTo?: string }>;
  onVerify: (code: string) => Promise<boolean>;
  onResend: () => Promise<boolean>;
}) {
  const ar = locale === "ar";
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [resent, setResent] = useState(false);

  const field =
    "rounded border border-outline-variant bg-surface px-gutter-md py-2 font-body text-body-md text-on-surface outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40";

  const submitCreds = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const r = await onLogin(email.trim(), password);
    if (r.ok) {
      setSentTo(r.sentTo ?? "");
      setPassword("");
      setCode("");
      setStep("otp");
    }
  };

  const submitCode = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    await onVerify(code.trim());
  };

  const resend = async () => {
    const ok = await onResend();
    if (ok) {
      setResent(true);
      window.setTimeout(() => setResent(false), 3000);
    }
  };

  if (step === "otp") {
    return (
      <form
        onSubmit={(e) => void submitCode(e)}
        className="flex w-full max-w-sm flex-col gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg"
      >
        <h2 className="font-title text-title-md text-on-surface">{ar ? "كود التحقق" : "Verification code"}</h2>
        <p className="font-body text-body-sm text-on-surface-variant">
          {ar ? "بعتنا كود على " : "We emailed a code to "}
          <span className="font-mono text-on-surface">{sentTo}</span>
          {ar ? ". اكتبه هنا." : ". Enter it below."}
        </p>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-surface-variant">{ar ? "الكود" : "Code"}</span>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className={cn(field, "text-center font-mono text-title-md tracking-[0.5em]")}
            autoFocus
          />
        </label>
        <button
          type="submit"
          disabled={busy || code.length < 6}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-primary bg-primary px-gutter-md py-2 font-label text-label-md text-on-primary disabled:opacity-50"
        >
          <Icon name="Check" className="h-4 w-4" />
          {busy ? (ar ? "جاري التأكيد…" : "Verifying…") : ar ? "تأكيد الدخول" : "Verify & sign in"}
        </button>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setStep("credentials");
              setCode("");
            }}
            className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
          >
            {ar ? "رجوع" : "Back"}
          </button>
          <button
            type="button"
            onClick={() => void resend()}
            disabled={busy}
            className="font-label text-label-sm text-primary hover:underline disabled:opacity-50"
          >
            {resent ? (ar ? "تم الإرسال ✓" : "Sent ✓") : ar ? "إعادة إرسال الكود" : "Resend code"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => void submitCreds(e)}
      className="flex w-full max-w-sm flex-col gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg"
    >
      <h2 className="font-title text-title-md text-on-surface">{ar ? "تسجيل دخول الأدمن" : "Admin login"}</h2>
      <label className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-on-surface-variant">{ar ? "الإيميل" : "Email"}</span>
        <input
          type="email"
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          className={field}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-on-surface-variant">{ar ? "كلمة السر" : "Password"}</span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          className={field}
        />
      </label>
      <button
        type="submit"
        disabled={busy || !email || !password}
        className="inline-flex items-center justify-center gap-1.5 rounded-md border border-primary bg-primary px-gutter-md py-2 font-label text-label-md text-on-primary disabled:opacity-50"
      >
        <Icon name="Check" className="h-4 w-4" />
        {busy ? (ar ? "جاري الإرسال…" : "Sending code…") : ar ? "إرسال الكود" : "Send code"}
      </button>
    </form>
  );
}

function ModelCard({
  model: m,
  index,
  adjustIndex,
  bust,
  busyKey,
  busyAdjustKey,
  tokenPresent,
  backdrop,
  locale,
  has3d,
  modelRegistered,
  modelBusy,
  t,
  onUpload,
  onRemove,
  onSaveAdjust,
  onResetAdjust,
  onUploadModel,
  onRemoveModel,
}: {
  model: AdminModel;
  index: UploadsIndex;
  adjustIndex: ImageAdjustIndex;
  bust: Record<string, number>;
  busyKey: string | null;
  busyAdjustKey: string | null;
  tokenPresent: boolean;
  backdrop: string;
  locale: string;
  has3d: boolean;
  modelRegistered: boolean;
  modelBusy: boolean;
  t: AdminStrings;
  onUpload: (m: AdminModel, colorId: string, angleId: string, file: File) => void;
  onRemove: (m: AdminModel, colorId: string, angleId: string) => void;
  onSaveAdjust: (key: string, adjust: ImageAdjust) => void;
  onResetAdjust: (key: string) => void;
  onUploadModel: (m: AdminModel, file: File) => void;
  onRemoveModel: (m: AdminModel) => void;
}) {
  const [colorId, setColorId] = useState(m.colors[0]?.id ?? "");
  const glbInputRef = useRef<HTMLInputElement>(null);
  const registered3d = modelRegistered || has3d;

  return (
    <div className="flex flex-col gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-title text-title-md text-on-surface">{m.name}</h3>
          <p className="font-body text-body-sm text-on-surface-variant">
            {m.brandName} · {m.slug}
          </p>
        </div>
        <code className="rounded bg-surface-container-low px-2 py-1 font-mono text-body-sm text-on-surface-variant">
          {m.brandId}/{m.slug}
        </code>
      </div>

      {/* Color selector */}
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm uppercase text-on-surface-variant">{t.selectColor}</span>
        <div className="flex flex-wrap gap-gutter-xs">
          {m.colors.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setColorId(c.id)}
              aria-pressed={colorId === c.id}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-label text-label-sm transition-colors",
                colorId === c.id
                  ? "border-primary bg-primary/10 text-on-surface"
                  : "border-outline-variant text-on-surface-variant hover:border-primary/60",
              )}
            >
              <span
                className="h-3 w-3 rounded-full border border-outline-variant"
                style={{ backgroundColor: c.hex }}
              />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Angle upload slots for the selected color */}
      <ul className="flex flex-col gap-gutter-xs">
        {m.angles.map((a) => {
          const key = uploadKey(m.brandId, m.slug, colorId, a.id);
          const path = index[key];
          const busy = busyKey === key;
          return (
            <AngleSlot
              key={a.id}
              adjustKey={key}
              label={a.label}
              path={path}
              bust={bust[key]}
              busy={busy}
              disabled={!tokenPresent}
              backdrop={backdrop}
              locale={locale}
              adjust={adjustIndex[key]}
              adjustBusy={busyAdjustKey === key}
              t={t}
              onPick={(file) => onUpload(m, colorId, a.id, file)}
              onRemove={() => onRemove(m, colorId, a.id)}
              onSaveAdjust={onSaveAdjust}
              onResetAdjust={onResetAdjust}
            />
          );
        })}
      </ul>

      {/* Interactive 3D model slot — authentic GLB upload (replaces the generic demo). */}
      <div className="flex flex-col gap-gutter-xs rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface">
            <Icon name="Box" className="h-3.5 w-3.5 text-primary" />
            {t.model3dTitle}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 font-label text-label-sm",
              registered3d
                ? "bg-success-container text-on-success-container"
                : "bg-warning-container text-on-warning-container",
            )}
          >
            <Icon name={registered3d ? "Check" : "Box"} className="h-3.5 w-3.5" />
            {registered3d ? t.model3dAuthentic : t.model3dGeneric}
          </span>
        </div>
        <p className="font-body text-body-sm text-on-surface-variant">{t.model3dHint}</p>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => glbInputRef.current?.click()}
            disabled={modelBusy || !tokenPresent}
            title={!tokenPresent ? t.tokenLabel : undefined}
            className="inline-flex items-center gap-1 rounded border border-primary bg-primary/10 px-2 py-1 font-label text-label-sm text-primary hover:bg-primary/20 disabled:opacity-50"
          >
            <Icon name="Upload" className="h-3.5 w-3.5" />
            {modelBusy ? t.uploading : t.upload3dCta}
          </button>
          {modelRegistered && (
            <button
              type="button"
              onClick={() => onRemoveModel(m)}
              disabled={modelBusy || !tokenPresent}
              className="inline-flex items-center gap-1 rounded border border-outline-variant px-2 py-1 font-label text-label-sm text-on-surface-variant hover:border-warning disabled:opacity-50"
            >
              <Icon name="X" className="h-3.5 w-3.5" />
              {t.remove}
            </button>
          )}
          <input
            ref={glbInputRef}
            type="file"
            accept=".glb,model/gltf-binary"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadModel(m, file);
              e.target.value = "";
            }}
          />
        </div>
      </div>
    </div>
  );
}

function AngleSlot({
  adjustKey,
  label,
  path,
  bust,
  busy,
  disabled,
  backdrop,
  locale,
  adjust,
  adjustBusy,
  t,
  onPick,
  onRemove,
  onSaveAdjust,
  onResetAdjust,
}: {
  adjustKey: string;
  label: string;
  path?: string;
  bust?: number;
  busy: boolean;
  disabled: boolean;
  backdrop: string;
  locale: string;
  adjust?: ImageAdjust;
  adjustBusy: boolean;
  t: AdminStrings;
  onPick: (file: File) => void;
  onRemove: () => void;
  onSaveAdjust: (key: string, adjust: ImageAdjust) => void;
  onResetAdjust: (key: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const registered = Boolean(path);
  const thumbSrc = path ? `${path}${bust ? `?v=${bust}` : ""}` : null;

  const ar = locale === "ar";
  const tx = {
    adjust: ar ? "تظبيط العرض" : "Adjust",
    title: ar ? "ظبّط الصورة على خلفية الشوروم" : "Frame on the showroom backdrop",
    zoom: ar ? "تكبير / تصغير" : "Zoom",
    horizontal: ar ? "يمين / شمال" : "Horizontal",
    vertical: ar ? "فوق / تحت" : "Vertical",
    save: ar ? "حفظ" : "Save",
    reset: ar ? "رجوع للافتراضي" : "Reset",
    close: ar ? "إغلاق" : "Close",
    hint: ar
      ? "اسحب الشرائط لحد ما الموتوسيكل يبقى في مكانه جوه الشوروم، وبعدين احفظ."
      : "Drag the sliders until the bike sits right inside the showroom, then save.",
  };

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ImageAdjust>(adjust ? clampImageAdjust(adjust) : DEFAULT_IMAGE_ADJUST);

  const openEditor = () => {
    setDraft(adjust ? clampImageAdjust(adjust) : DEFAULT_IMAGE_ADJUST);
    setEditing(true);
  };

  return (
    <li className="flex flex-col gap-gutter-sm rounded border border-outline-variant bg-surface px-gutter-md py-2">
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="flex items-center gap-gutter-sm">
          <span className="relative h-10 w-14 shrink-0 overflow-hidden rounded bg-surface-container-low">
            {thumbSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumbSrc} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center">
                <Icon name="ImageIcon" className="h-4 w-4 text-outline" />
              </span>
            )}
          </span>
          <span className="font-body text-body-sm text-on-surface">{label}</span>
        </span>

        <span className="flex items-center gap-gutter-sm">
          {registered && (
            <button
              type="button"
              onClick={() => (editing ? setEditing(false) : openEditor())}
              disabled={disabled}
              aria-pressed={editing}
              title={disabled ? t.tokenLabel : undefined}
              className={cn(
                "inline-flex items-center gap-1 rounded border px-2 py-1 font-label text-label-sm disabled:opacity-50",
                editing
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-outline-variant text-on-surface-variant hover:border-primary/60",
              )}
            >
              <Icon name="SlidersHorizontal" className="h-3.5 w-3.5" />
              {tx.adjust}
            </button>
          )}

          {registered && (
            <button
              type="button"
              onClick={onRemove}
              disabled={busy || disabled}
              className="inline-flex items-center gap-1 rounded border border-outline-variant px-2 py-1 font-label text-label-sm text-on-surface-variant hover:border-warning disabled:opacity-50"
            >
              <Icon name="X" className="h-3.5 w-3.5" />
              {t.remove}
            </button>
          )}

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy || disabled}
            title={disabled ? t.tokenLabel : undefined}
            className="inline-flex items-center gap-1 rounded border border-primary bg-primary/10 px-2 py-1 font-label text-label-sm text-primary hover:bg-primary/20 disabled:opacity-50"
          >
            <Icon name="Upload" className="h-3.5 w-3.5" />
            {busy ? t.uploading : registered ? t.uploadCta : t.chooseFile}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/webp,image/jpeg,image/png,image/avif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onPick(file);
              e.target.value = "";
            }}
          />
        </span>
      </div>

      {/* Framing editor: live preview of the cut-out on the showroom backdrop + sliders. */}
      {editing && registered && thumbSrc && (
        <div className="flex flex-col gap-gutter-sm rounded border border-outline-variant bg-surface-container-low p-gutter-md">
          <span className="font-label text-label-sm uppercase text-on-surface-variant">{tx.title}</span>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded bg-surface-container">
            <div
              aria-hidden
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url('${backdrop}')` }}
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbSrc}
              alt=""
              className="absolute inset-0 h-full w-full object-contain object-bottom"
              style={imageAdjustStyle(draft)}
            />
          </div>

          <p className="font-body text-body-sm text-on-surface-variant">{tx.hint}</p>

          <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-3">
            <AdjustSlider
              label={tx.zoom}
              value={draft.scale}
              min={0.3}
              max={1.5}
              step={0.01}
              onChange={(v) => setDraft((d) => ({ ...d, scale: v }))}
              fmt={(v) => `${Math.round(v * 100)}%`}
            />
            <AdjustSlider
              label={tx.horizontal}
              value={draft.x}
              min={-50}
              max={50}
              step={1}
              onChange={(v) => setDraft((d) => ({ ...d, x: v }))}
              fmt={(v) => `${v}`}
            />
            <AdjustSlider
              label={tx.vertical}
              value={draft.y}
              min={-50}
              max={50}
              step={1}
              onChange={(v) => setDraft((d) => ({ ...d, y: v }))}
              fmt={(v) => `${v}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onSaveAdjust(adjustKey, draft)}
              disabled={adjustBusy || disabled}
              className="inline-flex items-center gap-1 rounded border border-primary bg-primary px-gutter-md py-1.5 font-label text-label-sm text-on-primary disabled:opacity-50"
            >
              <Icon name="Check" className="h-3.5 w-3.5" />
              {tx.save}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(DEFAULT_IMAGE_ADJUST);
                onResetAdjust(adjustKey);
              }}
              disabled={adjustBusy || disabled}
              className="inline-flex items-center gap-1 rounded border border-outline-variant px-gutter-md py-1.5 font-label text-label-sm text-on-surface-variant hover:border-warning disabled:opacity-50"
            >
              <Icon name="RotateCw" className="h-3.5 w-3.5" />
              {tx.reset}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 rounded border border-outline-variant px-gutter-md py-1.5 font-label text-label-sm text-on-surface-variant"
            >
              {tx.close}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

/** One labelled range control used by the image-framing editor. Module-level so
 *  dragging never remounts the input. */
function AdjustSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  fmt,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  fmt: (v: number) => string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex items-center justify-between font-label text-label-sm text-on-surface-variant">
        <span>{label}</span>
        <span className="font-mono text-on-surface">{fmt(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
    </label>
  );
}
