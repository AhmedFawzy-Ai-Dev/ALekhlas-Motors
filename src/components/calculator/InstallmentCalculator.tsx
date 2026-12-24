"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import type { Branch, Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { motorcycles as staticMotorcycles } from "@/data/motorcycles";
import { branches as staticBranches } from "@/data/branches";
import { calculateInstallment, financeConfig } from "@/lib/finance";
import { formatEGP, formatNumber } from "@/lib/format";
import { interpolate } from "@/i18n/getDictionary";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { useWhatsApp } from "@/components/providers/SiteSettingsProvider";
import { InquiryModal } from "@/components/product/InquiryModal";

export function InstallmentCalculator({
  locale,
  dict,
  initialModel,
  motorcycles = staticMotorcycles,
  branches = staticBranches,
}: {
  locale: Locale;
  dict: Dictionary;
  initialModel?: string;
  motorcycles?: Motorcycle[];
  branches?: Branch[];
}) {
  const reduce = useReducedMotion();
  const [slug, setSlug] = useState(initialModel ?? motorcycles[0]!.slug);
  const [downPct, setDownPct] = useState(financeConfig.downPayment.default);
  const [term, setTerm] = useState(financeConfig.defaultTerm);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const whatsapp = useWhatsApp();

  const model = motorcycles.find((m) => m.slug === slug) ?? motorcycles[0]!;
  const result = useMemo(
    () => calculateInstallment(model.cashPriceEGP, downPct, term),
    [model.cashPriceEGP, downPct, term],
  );

  const fieldCls =
    "w-full rounded border border-outline-variant bg-surface px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <section className="bg-surface py-section-sm">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop lg:grid-cols-12">
        {/* Controls */}
        <div className="flex flex-col gap-gutter-lg rounded-md border border-outline-variant bg-surface-container p-gutter-xl lg:col-span-7">
          <h2 className="font-title text-title-lg text-on-surface">{dict.calculator.step1}</h2>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">{dict.calculator.model}</span>
            <select className={fieldCls} value={slug} onChange={(e) => setSlug(e.target.value)}>
              {motorcycles.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.name} — {formatEGP(m.cashPriceEGP, locale)} ({dict.common.indicative})
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <label htmlFor="down-pct" className="font-label text-label-md text-on-surface">{dict.calculator.downPayment}</label>
              <span className="font-title text-title-md tabular-nums text-primary">
                {downPct}% ({formatEGP(result.downPayment, locale)})
              </span>
            </div>
            <input
              id="down-pct"
              type="range"
              min={financeConfig.downPayment.min}
              max={financeConfig.downPayment.max}
              step={financeConfig.downPayment.step}
              value={downPct}
              onChange={(e) => setDownPct(Number(e.target.value))}
            />
            <div className="flex justify-between font-body text-body-sm tabular-nums text-on-surface-variant">
              <span>{interpolate(dict.calculator.minLabel, { n: financeConfig.downPayment.min })}</span>
              <span>{Math.round((financeConfig.downPayment.min + financeConfig.downPayment.max) / 2)}%</span>
              <span>{interpolate(dict.calculator.maxLabel, { n: financeConfig.downPayment.max })}</span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface">{dict.calculator.repayment}</span>
            <div className="grid grid-cols-4 gap-gutter-sm">
              {financeConfig.terms.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTerm(t)}
                  aria-pressed={term === t}
                  className={cn(
                    "rounded py-3 font-label text-label-md tabular-nums transition-colors duration-state-change",
                    term === t
                      ? "border-2 border-primary bg-primary-container text-on-primary-container"
                      : "border border-outline-variant bg-surface text-on-surface hover:border-primary",
                  )}
                >
                  {interpolate(dict.calculator.months, { n: t })}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-gutter-sm rounded border border-outline-variant bg-surface-container-low p-gutter-md">
            <Icon name="Info" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="font-body text-body-sm text-on-surface-variant">{dict.calculator.notice}</p>
          </div>
        </div>

        {/* Summary */}
        <div className="flex flex-col gap-gutter-lg rounded-md bg-midnight-navy p-gutter-xl text-on-dark-surface lg:col-span-5">
          <div className="flex items-center justify-between border-b border-brand-blue pb-4">
            <span className="font-label text-label-md uppercase text-ice-blue">{dict.calculator.summaryTitle}</span>
            <span className="rounded border border-brand-blue bg-dark-surface-container px-2.5 py-1 font-label text-label-sm text-on-dark-surface">
              {dict.calculator.indicativeTag}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-body-sm text-on-dark-surface-muted">{dict.calculator.estMonthly}</span>
            <motion.p
              key={result.monthly}
              initial={reduce ? false : { opacity: 0.4, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              className="font-display text-display-md tabular-nums text-ice-blue sm:text-display-lg"
            >
              {formatEGP(result.monthly, locale)}
            </motion.p>
            <span className="font-body text-body-sm tabular-nums text-on-dark-surface-muted">
              {interpolate(dict.calculator.forMonths, { n: term })}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm border-t border-brand-blue pt-4 font-body text-body-sm">
            <SummaryRow label={dict.calculator.cashPrice} value={formatEGP(result.cashPrice, locale)} />
            <SummaryRow label={dict.calculator.down} value={formatEGP(result.downPayment, locale)} />
            <SummaryRow label={dict.calculator.principal} value={formatEGP(result.principal, locale)} />
            <SummaryRow
              label={interpolate(dict.calculator.officeMarkup, { n: result.markupPct })}
              value={`+ ${formatEGP(result.financedTotal - result.principal, locale)}`}
            />
            <SummaryRow label={dict.calculator.totalPayable} value={formatEGP(result.totalPayable, locale)} />
          </div>

          <div className="flex flex-col gap-gutter-sm pt-2">
            <Button variant="accent" size="lg" className="w-full" onClick={() => setInquiryOpen(true)}>
              {dict.calculator.requestQuote}
            </Button>
            <Button
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`${model.name} — ${formatNumber(result.monthly, "en")} EGP/mo x ${term}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline-dark"
              className="w-full"
            >
              <Icon name="MessageCircle" className="h-[1.1rem] w-[1.1rem] text-ice-blue" />
              {dict.calculator.confirmWhatsapp}
            </Button>
          </div>
        </div>
      </div>

      <InquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        locale={locale}
        dict={dict}
        defaultTab="installment"
        defaultModel={slug}
        motorcycles={motorcycles}
        branches={branches}
      />
    </section>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-on-dark-surface-muted">{label}</span>
      <span className="font-semibold tabular-nums text-on-dark-surface">{value}</span>
    </div>
  );
}
