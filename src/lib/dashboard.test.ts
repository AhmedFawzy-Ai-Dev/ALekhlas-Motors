import { describe, it, expect } from "vitest";
import { buildCatalogStats, buildLeadStats } from "./dashboard";
import type { Inquiry } from "./inquiries";
import { motorcycles } from "@/data/motorcycles";
import { branches } from "@/data/branches";
import { categories } from "@/data/categories";

const DAY = 86_400_000;
const NOW = Date.parse("2026-12-21T12:00:00Z");

function lead(partial: Partial<Inquiry>): Inquiry {
  return {
    id: `inq_${Math.random().toString(36).slice(2)}`,
    createdAt: new Date(NOW).toISOString(),
    status: "new",
    tab: "installment",
    name: "Test",
    phone: "01000000000",
    model: "keeway-superlight",
    branch: "giza",
    message: "",
    ...partial,
  };
}

describe("buildCatalogStats", () => {
  const s = buildCatalogStats(motorcycles, branches, categories, "en");

  it("counts every model", () => {
    expect(s.totalModels).toBe(motorcycles.length);
    const stockSum =
      s.stock["in-stock"] + s.stock.limited + s.stock["new-arrival"] + s.stock["sold-out"];
    expect(stockSum).toBe(motorcycles.length);
  });

  it("derives a sane price range", () => {
    expect(s.priceMin).toBeGreaterThan(0);
    expect(s.priceMax).toBeGreaterThanOrEqual(s.priceMin);
    expect(s.priceAvg).toBeGreaterThanOrEqual(s.priceMin);
    expect(s.priceAvg).toBeLessThanOrEqual(s.priceMax);
  });

  it("breaks the catalog down by category and branch", () => {
    const catSum = s.byCategory.reduce((t, c) => t + c.count, 0);
    expect(catSum).toBe(motorcycles.length);
    expect(s.byBranchAvailable).toHaveLength(branches.length);
  });
});

describe("buildLeadStats", () => {
  it("returns zeros for no leads", () => {
    const s = buildLeadStats([], NOW);
    expect(s.total).toBe(0);
    expect(s.contactedRate).toBe(0);
    expect(s.weekDeltaPct).toBeNull();
    expect(s.series30).toHaveLength(30);
  });

  it("splits status and payment", () => {
    const s = buildLeadStats(
      [
        lead({ status: "contacted", tab: "cash" }),
        lead({ status: "new", tab: "installment" }),
        lead({ status: "new", tab: "installment" }),
      ],
      NOW,
    );
    expect(s.total).toBe(3);
    expect(s.contactedCount).toBe(1);
    expect(s.newCount).toBe(2);
    expect(s.cash).toBe(1);
    expect(s.installment).toBe(2);
    expect(s.contactedRate).toBe(33);
  });

  it("buckets the last-7 vs previous-7 window and computes the delta", () => {
    const s = buildLeadStats(
      [
        lead({ createdAt: new Date(NOW - 1 * DAY).toISOString() }),
        lead({ createdAt: new Date(NOW - 2 * DAY).toISOString() }),
        lead({ createdAt: new Date(NOW - 10 * DAY).toISOString() }),
      ],
      NOW,
    );
    expect(s.last7).toBe(2);
    expect(s.prev7).toBe(1);
    expect(s.weekDeltaPct).toBe(100);
  });

  it("ranks models by interest and tracks branch-less leads", () => {
    const s = buildLeadStats(
      [
        lead({ model: "keeway-superlight" }),
        lead({ model: "keeway-superlight" }),
        lead({ model: "other-model", branch: "" }),
      ],
      NOW,
    );
    expect(s.byModel[0]).toEqual({ id: "keeway-superlight", count: 2 });
    expect(s.noBranch).toBe(1);
  });
});
