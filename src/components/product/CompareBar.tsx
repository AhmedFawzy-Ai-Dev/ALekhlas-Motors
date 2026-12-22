"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Link from "next/link";
import type { Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { lt } from "@/lib/localize";
import { COMPARE_MAX, useShowroomStore } from "@/store/useShowroomStore";
import { motorcycles as staticMotorcycles } from "@/data/motorcycles";
import { useBrandName } from "@/components/providers/BrandsProvider";
import { getCategory } from "@/data/categories";
import { formatEGP, formatMonthly } from "@/lib/format";
import { interpolate } from "@/i18n/getDictionary";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { ProductImage } from "./ProductImage";

export function CompareBar({
  locale,
  dict,
  motorcycles = staticMotorcycles,
}: {
  locale: Locale;
  dict: Dictionary;
  motorcycles?: Motorcycle[];
}) {
  const hydrated = useShowroomStore((s) => s.hydrated);
  const compare = useShowroomStore((s) => s.compare);
  const clear = useShowroomStore((s) => s.clearCompare);
  const toggle = useShowroomStore((s) => s.toggleCompare);
  const [open, setOpen] = useState(false);
  const brandName = useBrandName();

  const bySlug = new Map(motorcycles.map((m) => [m.slug, m]));
  const models = compare.map((s) => bySlug.get(s)).filter(Boolean) as Motorcycle[];
  if (!hydrated || models.length === 0) return null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-16 z-40 px-page-margin-mobile pb-2 lg:bottom-6 lg:px-page-margin-desktop">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-gutter-md rounded-md border border-brand-blue bg-midnight-navy px-gutter-lg py-gutter-md text-on-dark-surface shadow-card-hover">
          <div className="flex min-w-0 items-center gap-gutter-sm">
            <Icon name="GitCompare" className="h-5 w-5 shrink-0 text-accent" />
            <div className="min-w-0">
              <p className="font-label text-label-md">{interpolate(dict.catalog.compareBar, { n: models.length, max: COMPARE_MAX })}</p>
              <p className="truncate font-body text-body-sm text-on-dark-surface-muted">{models.map((m) => m.name).join("، ")}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-gutter-sm">
            <Button variant="accent" size="sm" onClick={() => setOpen(true)} disabled={models.length < 2}>
              {dict.catalog.compareNow}
            </Button>
            <button type="button" onClick={clear} className="rounded border border-brand-blue px-3 py-1.5 font-label text-label-sm text-on-dark-surface-muted hover:border-accent hover:text-on-dark-surface">
              {dict.catalog.clearCompare}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center p-page-margin-mobile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <button type="button" aria-label={dict.common.close} className="absolute inset-0 bg-midnight-navy/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={dict.catalog.compareNow}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-md border border-outline-variant bg-surface-container shadow-card-hover"
            >
              <div className="flex items-center justify-between border-b border-outline-variant px-gutter-lg py-gutter-md">
                <h2 className="font-headline text-headline-sm uppercase text-on-surface">{dict.catalog.compareNow}</h2>
                <button type="button" onClick={() => setOpen(false)} aria-label={dict.common.close} className="text-on-surface-variant hover:text-primary">
                  <Icon name="X" className="h-5 w-5" />
                </button>
              </div>

              <div className="overflow-auto p-gutter-lg">
                <div className="grid gap-gutter-md" style={{ gridTemplateColumns: `repeat(${models.length}, minmax(180px, 1fr))` }}>
                  {models.map((m) => (
                    <div key={m.slug} className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface p-gutter-md">
                      <div className="relative aspect-[4/3] overflow-hidden rounded bg-surface-container-low">
                        <ProductImage brandId={m.brandId} modelSlug={m.slug} colorId={m.colors[0]?.id} angleId="front" alt={m.name} placeholderLabel="" compact sizes="220px" />
                        <button type="button" onClick={() => toggle(m.slug)} aria-label={`${dict.common.compare}: ${m.name}`} className="absolute top-2 ltr:right-2 rtl:left-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:text-error">
                          <Icon name="X" className="h-4 w-4" />
                        </button>
                      </div>
                      <h3 className="font-title text-title-md text-on-surface">{m.name}</h3>
                      <StatusBadge status={m.status} dict={dict} className="self-start" />
                      <Row label={dict.details.cashPrice} value={formatEGP(m.cashPriceEGP, locale)} />
                      <Row label={dict.common.installment} value={formatMonthly(m.monthlyEstimateEGP, locale)} />
                      <Row label={dict.catalog.brand} value={brandName(m.brandId)} />
                      <Row label={dict.catalog.category} value={lt(getCategory(m.category)?.name ?? { en: m.category, ar: m.category }, locale)} />
                      <Row label={dict.catalog.engineCapacity} value={m.engineCc ? `${m.engineCc}cc` : lt(m.engineLabel, locale)} />
                      {m.specGroups[0]?.items.map((it) => (
                        <Row key={it.label.en} label={lt(it.label, locale)} value={lt(it.value, locale)} />
                      ))}
                      <Button href={`/${locale}/motorcycles/${m.slug}`} variant="primary" size="sm" className="mt-1">
                        {dict.common.viewDetails}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col border-t border-outline-variant pt-1.5">
      <span className="font-body text-body-sm text-on-surface-variant">{label}</span>
      <span className="font-label text-label-md text-on-surface">{value}</span>
    </div>
  );
}
