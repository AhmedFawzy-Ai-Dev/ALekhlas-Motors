"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import type { Branch, Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { lt } from "@/lib/localize";
import { motorcycles as staticMotorcycles } from "@/data/motorcycles";
import { branches as staticBranches } from "@/data/branches";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";

type Tab = "cash" | "installment";

export function InquiryModal({
  open,
  onClose,
  locale,
  dict,
  defaultTab = "installment",
  defaultModel,
  motorcycles = staticMotorcycles,
  branches = staticBranches,
}: {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
  defaultTab?: Tab;
  defaultModel?: string;
  motorcycles?: Motorcycle[];
  branches?: Branch[];
}) {
  const uid = useId();
  const [tab, setTab] = useState<Tab>(defaultTab);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [model, setModel] = useState(defaultModel ?? motorcycles[0]?.slug ?? "");
  const [branch, setBranch] = useState(branches[0]?.id ?? "");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  // Spam guards: a honeypot field (hidden from humans) + the time the form opened.
  const [company, setCompany] = useState("");
  const [startedAt, setStartedAt] = useState(0);

  useEffect(() => {
    if (open) {
      setTab(defaultTab);
      if (defaultModel) setModel(defaultModel);
      setDone(false);
      setErrors({});
      setFormError(null);
      setCompany("");
      setStartedAt(Date.now());
    }
  }, [open, defaultTab, defaultModel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = dict.inquiry.errorName;
    if (phone.replace(/[^\d]/g, "").length < 8) next.phone = dict.inquiry.errorPhone;
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tab, name, phone, model, branch, message, company, startedAt }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (!res.ok || !data.ok) throw new Error("inquiry failed");
      setDone(true);
    } catch {
      setFormError(dict.inquiry.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  const fieldCls =
    "w-full rounded border border-outline-variant bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-page-margin-mobile"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button type="button" aria-label={dict.common.close} className="absolute inset-0 bg-midnight-navy/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${uid}-title`}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-md border border-outline-variant bg-surface-container shadow-card-hover sm:rounded-md"
          >
            <div className="flex items-center justify-between border-b border-outline-variant px-gutter-lg py-gutter-md">
              <h2 id={`${uid}-title`} className="font-headline text-headline-sm uppercase text-on-surface">
                {dict.inquiry.title}
              </h2>
              <button type="button" onClick={onClose} aria-label={dict.common.close} className="text-on-surface-variant hover:text-primary">
                <Icon name="X" className="h-5 w-5" />
              </button>
            </div>

            {done ? (
              <div className="flex flex-col items-center gap-gutter-md px-gutter-xl py-section-sm text-center">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-success-container text-on-success-container">
                  <Icon name="Check" className="h-7 w-7" />
                </span>
                <p className="font-body text-body-lg text-on-surface">{dict.inquiry.success}</p>
                <Button variant="primary" onClick={onClose}>
                  {dict.common.close}
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-gutter-md overflow-y-auto px-gutter-lg py-gutter-lg">
                {/* Honeypot: off-screen + aria-hidden so humans never see or tab to it; bots fill it. */}
                <div aria-hidden className="pointer-events-none absolute left-[-9999px] top-0 h-px w-px overflow-hidden opacity-0">
                  <label>
                    Company
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-gutter-xs rounded-full border border-outline-variant bg-surface p-1">
                  {(["cash", "installment"] as Tab[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTab(t)}
                      aria-pressed={tab === t}
                      className={cn(
                        "rounded-full px-3 py-2 font-label text-label-md transition-colors duration-state-change",
                        tab === t ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-primary",
                      )}
                    >
                      {t === "cash" ? dict.inquiry.cashTab : dict.inquiry.installmentTab}
                    </button>
                  ))}
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">{dict.inquiry.name}</span>
                  <input className={fieldCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={dict.inquiry.namePlaceholder} aria-invalid={!!errors.name} />
                  {errors.name && <span className="font-body text-body-sm text-error">{errors.name}</span>}
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">{dict.inquiry.phone}</span>
                  <input className={fieldCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={dict.inquiry.phonePlaceholder} inputMode="tel" aria-invalid={!!errors.phone} dir="ltr" />
                  {errors.phone && <span className="font-body text-body-sm text-error">{errors.phone}</span>}
                </label>

                <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">{dict.inquiry.model}</span>
                    <select className={fieldCls} value={model} onChange={(e) => setModel(e.target.value)}>
                      {motorcycles.map((m) => (
                        <option key={m.slug} value={m.slug}>{m.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">{dict.inquiry.branch}</span>
                    <select className={fieldCls} value={branch} onChange={(e) => setBranch(e.target.value)}>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>{lt(b.name, locale)}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">{dict.inquiry.message}</span>
                  <textarea className={cn(fieldCls, "min-h-20 resize-y")} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={dict.inquiry.messagePlaceholder} />
                </label>

                <p className="font-body text-body-sm text-on-surface-variant">{dict.inquiry.disclaimer}</p>

                {formError && (
                  <p role="alert" className="rounded border border-error/40 bg-error/10 px-3 py-2 font-body text-body-sm text-error">
                    {formError}
                  </p>
                )}

                <Button type="submit" variant="accent" size="lg" disabled={submitting} className="w-full">
                  {submitting ? dict.inquiry.submitting : dict.inquiry.submit}
                </Button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
