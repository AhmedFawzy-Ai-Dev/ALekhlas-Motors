/**
 * Pure, dependency-free analytics for the showroom admin dashboard.
 *
 * Two families of stats:
 *  - Catalog stats are derived from static catalog data (server-side, in the
 *    admin page) and passed to the client as plain data.
 *  - Lead stats are derived from the live inquiries the client fetches, so the
 *    function here is pure and runs in the browser via useMemo.
 *
 * No Node or React APIs — keep it unit-testable (see dashboard.test.ts).
 */
import type {
  Motorcycle,
  Branch,
  Category,
  CategoryId,
  StockStatus,
  Locale,
} from "@/types";
import type { Inquiry } from "./inquiries";
import { brandName } from "@/data/brands";
import { lt } from "./localize";

/* ----------------------------------------------------------------------- */
/* Catalog stats (server-derived)                                          */
/* ----------------------------------------------------------------------- */

export interface CatalogModelRow {
  slug: string;
  name: string;
  brandId: string;
  brand: string;
  category: CategoryId;
  cashPriceEGP: number;
  monthlyEstimateEGP: number;
  status: StockStatus;
  popularity: number;
}

export interface NameCount {
  id: string;
  label: string;
  count: number;
}

export interface CatalogStats {
  totalModels: number;
  totalBrands: number;
  totalColors: number;
  featuredCount: number;
  priceMin: number;
  priceMax: number;
  priceAvg: number;
  monthlyAvg: number;
  /** Count of models per top-level stock status. */
  stock: Record<StockStatus, number>;
  /** Models whose top-level status is "in-stock". */
  inStockTotal: number;
  byCategory: NameCount[];
  /** Available (in-stock or limited) model count per branch. */
  byBranchAvailable: NameCount[];
  models: CatalogModelRow[];
}

const EMPTY_STOCK: Record<StockStatus, number> = {
  "in-stock": 0,
  limited: 0,
  "new-arrival": 0,
  "sold-out": 0,
};

/** Build the catalog snapshot shown on the dashboard. Pure. */
export function buildCatalogStats(
  motorcycles: Motorcycle[],
  branches: Branch[],
  categories: Category[],
  locale: Locale,
  /** Resolve a brand id to its display name (defaults to the static list). */
  brandNameOf: (id: string) => string = brandName,
): CatalogStats {
  const stock: Record<StockStatus, number> = { ...EMPTY_STOCK };
  const brandSet = new Set<string>();
  let colorTotal = 0;
  let featuredCount = 0;
  let cashSum = 0;
  let monthlySum = 0;
  let priceMin = Number.POSITIVE_INFINITY;
  let priceMax = 0;

  const catCount = new Map<CategoryId, number>();
  const branchAvail = new Map<string, number>();

  const models: CatalogModelRow[] = motorcycles.map((m) => {
    stock[m.status] = (stock[m.status] ?? 0) + 1;
    brandSet.add(m.brandId);
    colorTotal += m.colors.length;
    if (m.featured) featuredCount += 1;
    cashSum += m.cashPriceEGP;
    monthlySum += m.monthlyEstimateEGP;
    if (m.cashPriceEGP < priceMin) priceMin = m.cashPriceEGP;
    if (m.cashPriceEGP > priceMax) priceMax = m.cashPriceEGP;

    catCount.set(m.category, (catCount.get(m.category) ?? 0) + 1);
    for (const a of m.availability) {
      if (a.status === "in-stock" || a.status === "limited") {
        branchAvail.set(a.branchId, (branchAvail.get(a.branchId) ?? 0) + 1);
      }
    }

    return {
      slug: m.slug,
      name: m.name,
      brandId: m.brandId,
      brand: brandNameOf(m.brandId),
      category: m.category,
      cashPriceEGP: m.cashPriceEGP,
      monthlyEstimateEGP: m.monthlyEstimateEGP,
      status: m.status,
      popularity: m.popularity,
    };
  });

  const n = motorcycles.length || 1;
  const byCategory: NameCount[] = categories
    .map((c) => ({ id: c.id, label: lt(c.name, locale), count: catCount.get(c.id) ?? 0 }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);

  const byBranchAvailable: NameCount[] = branches.map((b) => ({
    id: b.id,
    label: lt(b.name, locale),
    count: branchAvail.get(b.id) ?? 0,
  }));

  return {
    totalModels: motorcycles.length,
    totalBrands: brandSet.size,
    totalColors: colorTotal,
    featuredCount,
    priceMin: Number.isFinite(priceMin) ? priceMin : 0,
    priceMax,
    priceAvg: Math.round(cashSum / n),
    monthlyAvg: Math.round(monthlySum / n),
    stock,
    inStockTotal: stock["in-stock"],
    byCategory,
    byBranchAvailable,
    models,
  };
}

/* ----------------------------------------------------------------------- */
/* Lead stats (client-derived from fetched inquiries)                      */
/* ----------------------------------------------------------------------- */

export interface LeadDaily {
  /** ISO date (YYYY-MM-DD), local. */
  day: string;
  count: number;
}

export interface LeadStats {
  total: number;
  newCount: number;
  contactedCount: number;
  /** 0–100, share of leads marked contacted. */
  contactedRate: number;
  cash: number;
  installment: number;
  last7: number;
  prev7: number;
  /** Percent change week-over-week, or null when the previous week had none. */
  weekDeltaPct: number | null;
  /** Interest per model slug, most interest first. */
  byModel: { id: string; count: number }[];
  /** Leads per branch id (only branches that appear). */
  byBranch: { id: string; count: number }[];
  /** Leads with no branch selected. */
  noBranch: number;
  /** 30 buckets, oldest → newest, ending today (local). */
  series30: LeadDaily[];
  /** Lead count per weekday, index 0 = Sunday … 6 = Saturday. */
  byWeekday: number[];
}

/** Local midnight for a Date, as ms. */
function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function isoDay(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}-${mo}-${da}`;
}

const DAY_MS = 86_400_000;

/**
 * Derive dashboard metrics from the raw lead list. Pure — `now` is injected so
 * the windows (last 7 days, 30-day series) are testable.
 */
export function buildLeadStats(inquiries: Inquiry[], now: number): LeadStats {
  const todayStart = startOfDay(now);
  let newCount = 0;
  let contactedCount = 0;
  let cash = 0;
  let installment = 0;
  let last7 = 0;
  let prev7 = 0;
  let noBranch = 0;

  const byModel = new Map<string, number>();
  const byBranch = new Map<string, number>();
  const byWeekday = new Array<number>(7).fill(0);

  // 30-day buckets keyed by day-index back from today (0 = today).
  const buckets = new Array<number>(30).fill(0);

  for (const q of inquiries) {
    if (q.status === "contacted") contactedCount += 1;
    else newCount += 1;
    if (q.tab === "cash") cash += 1;
    else installment += 1;

    byModel.set(q.model, (byModel.get(q.model) ?? 0) + 1);
    if (q.branch) byBranch.set(q.branch, (byBranch.get(q.branch) ?? 0) + 1);
    else noBranch += 1;

    const created = Date.parse(q.createdAt);
    if (!Number.isNaN(created)) {
      const wd = new Date(created).getDay();
      byWeekday[wd] = (byWeekday[wd] ?? 0) + 1;
      const ageDays = Math.floor((todayStart - startOfDay(created)) / DAY_MS);
      if (ageDays >= 0 && ageDays < 7) last7 += 1;
      else if (ageDays >= 7 && ageDays < 14) prev7 += 1;
      if (ageDays >= 0 && ageDays < 30) buckets[ageDays] = (buckets[ageDays] ?? 0) + 1;
    }
  }

  const total = inquiries.length;
  const series30: LeadDaily[] = [];
  for (let i = 29; i >= 0; i -= 1) {
    series30.push({ day: isoDay(todayStart - i * DAY_MS), count: buckets[i] ?? 0 });
  }

  const weekDeltaPct =
    prev7 === 0 ? (last7 > 0 ? 100 : null) : Math.round(((last7 - prev7) / prev7) * 100);

  const sortDesc = (m: Map<string, number>) =>
    [...m.entries()].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count);

  return {
    total,
    newCount,
    contactedCount,
    contactedRate: total ? Math.round((contactedCount / total) * 100) : 0,
    cash,
    installment,
    last7,
    prev7,
    weekDeltaPct,
    byModel: sortDesc(byModel),
    byBranch: sortDesc(byBranch),
    noBranch,
    series30,
    byWeekday,
  };
}
