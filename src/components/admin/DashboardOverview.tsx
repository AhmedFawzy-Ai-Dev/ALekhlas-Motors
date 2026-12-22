"use client";

import { useMemo, useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { formatEGP, formatMonthly, formatNumber } from "@/lib/format";
import { buildLeadStats, type CatalogStats } from "@/lib/dashboard";
import type { Inquiry, InquiryStatus } from "@/lib/inquiries";
import type { Locale, StockStatus } from "@/types";

/* Theme-derived series palette (light surface friendly). */
const C_PRIMARY = "#155691";
const C_ACCENT = "#009FE3";
const C_SUCCESS = "#15803D";
const C_WARNING = "#B45309";
const C_SECONDARY = "#071D49";
const C_ERROR = "#BA1A1A";
const SERIES = [C_PRIMARY, C_ACCENT, C_SUCCESS, C_WARNING, C_SECONDARY, C_ERROR];

const STOCK_COLOR: Record<StockStatus, string> = {
  "in-stock": C_SUCCESS,
  limited: C_WARNING,
  "new-arrival": C_ACCENT,
  "sold-out": C_ERROR,
};

export interface DashStrings {
  tabOverview: string;
  tabLeads: string;
  tabMedia: string;
  title: string;
  hint: string;
  locked: string;
  loading: string;
  kpiTotalLeads: string;
  kpiNew: string;
  kpiContacted: string;
  kpiThisWeek: string;
  vsLastWeek: string;
  kpiModels: string;
  kpiBrands: string;
  kpiInStock: string;
  kpiAvgPrice: string;
  rangeLabel: string;
  range7: string;
  range30: string;
  range90: string;
  rangeAll: string;
  exportRange: string;
  kpiAvgPerDay: string;
  kpiTopModel: string;
  kpiInstallmentShare: string;
  kpiPeakDay: string;
  chartWeekday: string;
  chartLeads30: string;
  chartByModel: string;
  chartByBranch: string;
  chartPayment: string;
  chartStock: string;
  chartCategory: string;
  weekdays: readonly string[];
  cash: string;
  installment: string;
  noBranch: string;
  noData: string;
  leadsUnit: string;
  stockInStock: string;
  stockLimited: string;
  stockNewArrival: string;
  stockSoldOut: string;
  tableTitle: string;
  tableModel: string;
  tablePrice: string;
  tableMonthly: string;
  tableInterest: string;
  tableStatus: string;
}

interface Props {
  catalog: CatalogStats;
  leads: Inquiry[] | null;
  loading: boolean;
  tokenPresent: boolean;
  modelNames: Record<string, string>;
  branchNames: Record<string, string>;
  locale: Locale;
  t: DashStrings;
}

export function DashboardOverview({
  catalog,
  leads,
  loading,
  tokenPresent,
  modelNames,
  branchNames,
  locale,
  t,
}: Props) {
  // Date-range filter for the lead-driven stats (0 = all time).
  const [range, setRange] = useState<number>(30);
  const filtered = useMemo(() => {
    const all = leads ?? [];
    if (!range) return all;
    const cutoff = Date.now() - range * 86_400_000;
    return all.filter((q) => {
      const ts = Date.parse(q.createdAt);
      return Number.isNaN(ts) || ts >= cutoff;
    });
  }, [leads, range]);

  const stats = useMemo(() => buildLeadStats(filtered, Date.now()), [filtered]);
  const haveLeads = tokenPresent && leads != null;

  // Days spanned by the current range (for the avg-per-day KPI).
  const spanDays = useMemo(() => {
    if (range) return range;
    let min = Date.now();
    for (const q of filtered) {
      const ts = Date.parse(q.createdAt);
      if (!Number.isNaN(ts) && ts < min) min = ts;
    }
    return Math.max(1, Math.ceil((Date.now() - min) / 86_400_000));
  }, [filtered, range]);

  const avgPerDay = stats.total ? stats.total / spanDays : 0;
  const topModel = stats.byModel[0];
  const installmentShare = stats.total ? Math.round((stats.installment / stats.total) * 100) : 0;
  const peakIdx = stats.total ? stats.byWeekday.indexOf(Math.max(...stats.byWeekday)) : -1;

  const stockLabel: Record<StockStatus, string> = {
    "in-stock": t.stockInStock,
    limited: t.stockLimited,
    "new-arrival": t.stockNewArrival,
    "sold-out": t.stockSoldOut,
  };

  const interestBySlug = new Map(stats.byModel.map((m) => [m.id, m.count]));

  const ranges: { days: number; label: string }[] = [
    { days: 7, label: t.range7 },
    { days: 30, label: t.range30 },
    { days: 90, label: t.range90 },
    { days: 0, label: t.rangeAll },
  ];

  const exportCsv = () => {
    const head = ["date", "name", "phone", "model", "branch", "type", "status", "message"];
    const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = filtered.map((q) => [
      new Date(q.createdAt).toISOString(),
      q.name,
      q.phone,
      modelNames[q.model] ?? q.model,
      q.branch ? (branchNames[q.branch] ?? q.branch) : "",
      q.tab,
      q.status,
      q.message ?? "",
    ]);
    const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alekhlas-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-sm sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="font-title text-title-md text-on-surface">{t.title}</h2>
          <p className="font-body text-body-sm text-on-surface-variant">{t.hint}</p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <div className="inline-flex items-center gap-0.5 rounded-md border border-outline-variant bg-surface-container p-0.5" role="group" aria-label={t.rangeLabel}>
            {ranges.map((r) => (
              <button
                key={r.days}
                type="button"
                onClick={() => setRange(r.days)}
                aria-pressed={range === r.days}
                disabled={!haveLeads}
                className={cn(
                  "rounded px-2.5 py-1 font-label text-label-sm transition-colors disabled:opacity-40",
                  range === r.days ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!haveLeads || stats.total === 0}
            className="inline-flex items-center gap-1 rounded border border-outline-variant px-2.5 py-1.5 font-label text-label-sm text-on-surface-variant hover:border-primary disabled:opacity-40"
          >
            <Icon name="Download" className="h-3.5 w-3.5" />
            {t.exportRange}
          </button>
        </div>
      </div>

      {/* Demand KPIs (live leads) */}
      <div className="grid grid-cols-2 gap-gutter-sm lg:grid-cols-4">
        <StatTile
          icon="MessageCircle"
          label={t.kpiTotalLeads}
          value={haveLeads ? formatNumber(stats.total, locale) : "—"}
          accent={C_PRIMARY}
          muted={!tokenPresent}
          hint={!tokenPresent ? t.locked : loading ? t.loading : undefined}
        />
        <StatTile
          icon="Flame"
          label={t.kpiNew}
          value={haveLeads ? formatNumber(stats.newCount, locale) : "—"}
          accent={C_WARNING}
          muted={!tokenPresent}
        />
        <StatTile
          icon="BadgeCheck"
          label={t.kpiContacted}
          value={haveLeads ? `${stats.contactedRate}%` : "—"}
          sub={haveLeads ? formatNumber(stats.contactedCount, locale) : undefined}
          accent={C_SUCCESS}
          muted={!tokenPresent}
        />
        <StatTile
          icon="Clock"
          label={t.kpiThisWeek}
          value={haveLeads ? formatNumber(stats.last7, locale) : "—"}
          delta={haveLeads ? stats.weekDeltaPct : null}
          deltaLabel={t.vsLastWeek}
          accent={C_ACCENT}
          muted={!tokenPresent}
        />
      </div>

      {/* Catalog KPIs (always available) */}
      <div className="grid grid-cols-2 gap-gutter-sm lg:grid-cols-4">
        <StatTile icon="Bike" label={t.kpiModels} value={formatNumber(catalog.totalModels, locale)} accent={C_SECONDARY} />
        <StatTile icon="Store" label={t.kpiBrands} value={formatNumber(catalog.totalBrands, locale)} accent={C_SECONDARY} />
        <StatTile icon="ShieldCheck" label={t.kpiInStock} value={formatNumber(catalog.inStockTotal, locale)} sub={`/ ${formatNumber(catalog.totalModels, locale)}`} accent={C_SUCCESS} />
        <StatTile icon="CreditCard" label={t.kpiAvgPrice} value={formatEGP(catalog.priceAvg, locale)} accent={C_PRIMARY} />
      </div>

      {/* Demand insights (derived from the selected range) */}
      <div className="grid grid-cols-2 gap-gutter-sm lg:grid-cols-4">
        <StatTile
          icon="Clock"
          label={t.kpiAvgPerDay}
          value={haveLeads ? avgPerDay.toFixed(1) : "—"}
          accent={C_ACCENT}
          muted={!tokenPresent}
        />
        <StatTile
          icon="Bike"
          label={t.kpiTopModel}
          value={haveLeads && topModel ? (modelNames[topModel.id] ?? topModel.id) : "—"}
          sub={haveLeads && topModel ? formatNumber(topModel.count, locale) : undefined}
          accent={C_PRIMARY}
          muted={!tokenPresent}
        />
        <StatTile
          icon="CreditCard"
          label={t.kpiInstallmentShare}
          value={haveLeads ? `${installmentShare}%` : "—"}
          accent={C_SECONDARY}
          muted={!tokenPresent}
        />
        <StatTile
          icon="CalendarDays"
          label={t.kpiPeakDay}
          value={haveLeads && peakIdx >= 0 ? (t.weekdays[peakIdx] ?? "—") : "—"}
          accent={C_WARNING}
          muted={!tokenPresent}
        />
      </div>

      {/* Leads over 30 days — full width */}
      <Panel title={t.chartLeads30} icon="Clock">
        {haveLeads && stats.total > 0 ? (
          <DayBars series={stats.series30} locale={locale} />
        ) : (
          <Empty text={tokenPresent ? t.noData : t.locked} />
        )}
      </Panel>

      {/* Two-column chart grid */}
      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
        <Panel title={t.chartPayment} icon="CreditCard">
          {haveLeads && stats.total > 0 ? (
            <Donut
              total={stats.total}
              totalLabel={t.leadsUnit}
              locale={locale}
              segments={[
                { label: t.installment, value: stats.installment, color: C_PRIMARY },
                { label: t.cash, value: stats.cash, color: C_ACCENT },
              ]}
            />
          ) : (
            <Empty text={tokenPresent ? t.noData : t.locked} />
          )}
        </Panel>

        <Panel title={t.chartStock} icon="ShieldCheck">
          <Donut
            total={catalog.totalModels}
            totalLabel={t.kpiModels}
            locale={locale}
            segments={(Object.keys(catalog.stock) as StockStatus[])
              .filter((k) => catalog.stock[k] > 0)
              .map((k) => ({ label: stockLabel[k], value: catalog.stock[k], color: STOCK_COLOR[k] }))}
          />
        </Panel>

        <Panel title={t.chartByBranch} icon="MapPin">
          {haveLeads && stats.byBranch.length > 0 ? (
            <HBars
              locale={locale}
              items={[
                ...stats.byBranch.map((b, i) => ({
                  label: branchNames[b.id] ?? b.id,
                  value: b.count,
                  color: SERIES[i % SERIES.length] ?? C_PRIMARY,
                })),
                ...(stats.noBranch > 0 ? [{ label: t.noBranch, value: stats.noBranch, color: "#C2C7D1" }] : []),
              ]}
            />
          ) : (
            <Empty text={tokenPresent ? t.noData : t.locked} />
          )}
        </Panel>

        <Panel title={t.chartByModel} icon="Bike">
          {haveLeads && stats.byModel.length > 0 ? (
            <HBars
              locale={locale}
              items={stats.byModel.slice(0, 6).map((m, i) => ({
                label: modelNames[m.id] ?? m.id,
                value: m.count,
                color: SERIES[i % SERIES.length] ?? C_PRIMARY,
              }))}
            />
          ) : (
            <Empty text={tokenPresent ? t.noData : t.locked} />
          )}
        </Panel>
      </div>

      {/* Leads by weekday */}
      <Panel title={t.chartWeekday} icon="CalendarDays">
        {haveLeads && stats.total > 0 ? (
          <WeekdayBars counts={stats.byWeekday} labels={t.weekdays} locale={locale} />
        ) : (
          <Empty text={tokenPresent ? t.noData : t.locked} />
        )}
      </Panel>

      {/* Catalog by category */}
      <Panel title={t.chartCategory} icon="Layers">
        <HBars
          locale={locale}
          items={catalog.byCategory.map((c, i) => ({
            label: c.label,
            value: c.count,
            color: SERIES[i % SERIES.length] ?? C_PRIMARY,
          }))}
        />
      </Panel>

      {/* Model table with live interest */}
      <Panel title={t.tableTitle} icon="Bike">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-body text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant text-start font-label text-label-sm uppercase text-on-surface-variant">
                <th className="py-2 pe-gutter-sm text-start font-label">{t.tableModel}</th>
                <th className="py-2 pe-gutter-sm text-start font-label">{t.tablePrice}</th>
                <th className="hidden py-2 pe-gutter-sm text-start font-label sm:table-cell">{t.tableMonthly}</th>
                <th className="py-2 pe-gutter-sm text-start font-label">{t.tableInterest}</th>
                <th className="py-2 text-start font-label">{t.tableStatus}</th>
              </tr>
            </thead>
            <tbody>
              {catalog.models.map((m) => (
                <tr key={m.slug} className="border-b border-outline-variant/60 last:border-0">
                  <td className="py-2 pe-gutter-sm">
                    <span className="font-title text-on-surface">{m.name}</span>
                    <span className="ms-1 text-on-surface-variant">· {m.brand}</span>
                  </td>
                  <td className="py-2 pe-gutter-sm text-on-surface">{formatEGP(m.cashPriceEGP, locale)}</td>
                  <td className="hidden py-2 pe-gutter-sm text-on-surface-variant sm:table-cell">
                    {formatMonthly(m.monthlyEstimateEGP, locale)}
                  </td>
                  <td className="py-2 pe-gutter-sm">
                    <span className="inline-flex items-center gap-1 text-on-surface">
                      <Icon name="MessageCircle" className="h-3.5 w-3.5 text-primary" />
                      {haveLeads ? formatNumber(interestBySlug.get(m.slug) ?? 0, locale) : "—"}
                    </span>
                  </td>
                  <td className="py-2">
                    <StatusChip status={m.status} label={stockLabel[m.status]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Primitives                                                              */
/* ----------------------------------------------------------------------- */

function Panel({ title, icon, children }: { title: string; icon: IconName; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
      <h3 className="inline-flex items-center gap-gutter-xs font-label text-label-md uppercase text-on-surface-variant">
        <Icon name={icon} className="h-4 w-4 text-primary" />
        {title}
      </h3>
      {children}
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="flex min-h-[7rem] items-center justify-center rounded border border-dashed border-outline-variant font-body text-body-sm text-on-surface-variant">
      {text}
    </div>
  );
}

function StatTile({
  icon,
  label,
  value,
  sub,
  hint,
  delta,
  deltaLabel,
  accent,
  muted,
}: {
  icon: IconName;
  label: string;
  value: string;
  sub?: string;
  hint?: string;
  delta?: number | null;
  deltaLabel?: string;
  accent: string;
  muted?: boolean;
}) {
  const up = typeof delta === "number" && delta >= 0;
  return (
    <div className="relative flex flex-col gap-1 overflow-hidden rounded-md border border-outline-variant bg-surface-container p-gutter-md">
      <span className="absolute inset-y-0 start-0 w-1" style={{ background: accent }} aria-hidden />
      <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm uppercase text-on-surface-variant">
        <span style={{ color: accent }} className="inline-flex">
          <Icon name={icon} className="h-4 w-4" />
        </span>
        {label}
      </span>
      <span className={cn("font-headline text-headline-md tabular-nums", muted ? "text-outline" : "text-on-surface")}>
        {value}
        {sub && <span className="ms-1 font-body text-body-sm text-on-surface-variant">{sub}</span>}
      </span>
      {typeof delta === "number" ? (
        <span
          className={cn(
            "inline-flex items-center gap-0.5 font-label text-label-sm",
            up ? "text-success" : "text-error",
          )}
        >
          <Icon name="ArrowUpRight" className={cn("h-3.5 w-3.5", !up && "rotate-90")} />
          {up ? "+" : ""}
          {delta}% <span className="text-on-surface-variant">{deltaLabel}</span>
        </span>
      ) : hint ? (
        <span className="font-body text-body-sm text-on-surface-variant">{hint}</span>
      ) : null}
    </div>
  );
}

function StatusChip({ status, label }: { status: StockStatus; label: string }) {
  const color = STOCK_COLOR[status];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-label text-label-sm"
      style={{ background: `${color}1A`, color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden />
      {label}
    </span>
  );
}

/** 30 vertical bars, one per day; hover shows the date + count. */
function DayBars({ series, locale }: { series: { day: string; count: number }[]; locale: Locale }) {
  const max = Math.max(1, ...series.map((d) => d.count));
  const fmtDay = (iso: string) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", {
      day: "numeric",
      month: "short",
    });
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-36 items-end gap-[3px]">
        {series.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 items-end" title={`${fmtDay(d.day)} · ${formatNumber(d.count, locale)}`}>
            <div
              className="w-full rounded-t-sm bg-primary/80 transition-colors group-hover:bg-primary"
              style={{ height: `${Math.max(2, (d.count / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between font-label text-label-sm text-on-surface-variant">
        <span>{fmtDay(series[0]?.day ?? "")}</span>
        <span>{fmtDay(series[series.length - 1]?.day ?? "")}</span>
      </div>
    </div>
  );
}

/** Seven vertical bars, one per weekday (Sun→Sat); the busiest day is accented. */
function WeekdayBars({ counts, labels, locale }: { counts: number[]; labels: readonly string[]; locale: Locale }) {
  const max = Math.max(1, ...counts);
  const peak = counts.indexOf(max);
  return (
    <div className="flex h-40 items-end gap-gutter-sm">
      {counts.map((c, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <span className="font-label text-label-sm tabular-nums text-on-surface-variant">{formatNumber(c, locale)}</span>
          <div className="flex w-full flex-1 items-end">
            <div
              className={cn("w-full rounded-t-sm transition-colors", i === peak ? "bg-primary" : "bg-primary/35")}
              style={{ height: `${Math.max(2, (c / max) * 100)}%` }}
            />
          </div>
          <span className="font-label text-label-sm text-on-surface-variant">{labels[i] ?? ""}</span>
        </div>
      ))}
    </div>
  );
}

/** SVG donut with a center total and a legend. */
function Donut({
  segments,
  total,
  totalLabel,
  locale,
}: {
  segments: { label: string; value: number; color: string }[];
  total: number;
  totalLabel: string;
  locale: Locale;
}) {
  const sum = segments.reduce((t, s) => t + s.value, 0) || 1;
  const R = 54;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-gutter-md sm:flex-row sm:gap-gutter-lg">
      <svg viewBox="0 0 140 140" className="h-36 w-36 shrink-0" role="img" aria-label={totalLabel}>
        <g transform="rotate(-90 70 70)">
          <circle cx="70" cy="70" r={R} fill="none" stroke="#EAF1FF" strokeWidth="16" />
          {segments.map((s) => {
            const frac = s.value / sum;
            const dash = frac * C;
            const el = (
              <circle
                key={s.label}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth="16"
                strokeDasharray={`${dash} ${C - dash}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return el;
          })}
        </g>
        <text x="70" y="66" textAnchor="middle" style={{ fontSize: 22, fontWeight: 700, fill: "#0B1C30" }}>
          {formatNumber(total, locale)}
        </text>
        <text x="70" y="84" textAnchor="middle" style={{ fontSize: 9, fill: "#38485D" }}>
          {totalLabel}
        </text>
      </svg>
      <ul className="flex w-full flex-col gap-gutter-xs">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-gutter-sm font-body text-body-sm">
            <span className="inline-flex items-center gap-gutter-xs text-on-surface">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
              {s.label}
            </span>
            <span className="tabular-nums text-on-surface-variant">
              {formatNumber(s.value, locale)} · {Math.round((s.value / sum) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars with inline-start growth (RTL-safe via logical width). */
function HBars({ items, locale }: { items: { label: string; value: number; color: string }[]; locale: Locale }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="flex flex-col gap-gutter-sm">
      {items.map((it) => (
        <li key={it.label} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-gutter-sm font-body text-body-sm">
            <span className="truncate text-on-surface">{it.label}</span>
            <span className="tabular-nums text-on-surface-variant">{formatNumber(it.value, locale)}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-low">
            <div className="h-full rounded-full" style={{ width: `${(it.value / max) * 100}%`, background: it.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
