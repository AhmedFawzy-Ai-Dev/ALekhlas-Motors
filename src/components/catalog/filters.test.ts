import { describe, it, expect } from "vitest";
import type { Motorcycle } from "@/types";
import { matchesEngine, matchesColor, applyFilters, sortList, type Filters } from "./filters";

/** Minimal Motorcycle factory — only the fields the filters read. */
function mk(p: Partial<Motorcycle> & { slug: string }): Motorcycle {
  return {
    slug: p.slug,
    name: p.name ?? p.slug,
    brandId: p.brandId ?? "keeway",
    category: p.category ?? "naked",
    engineCc: p.engineCc ?? 250,
    cashPriceEGP: p.cashPriceEGP ?? 100_000,
    status: p.status ?? "in-stock",
    colors: p.colors ?? [{ id: "navy" }],
    releasedAt: p.releasedAt ?? "2026-01-01",
    popularity: p.popularity ?? 1,
  } as unknown as Motorcycle;
}

const baseFilters: Filters = {
  query: "",
  brands: [],
  category: "all",
  engines: [],
  maxPrice: Number.MAX_SAFE_INTEGER,
  inStockOnly: false,
  colors: [],
  favoritesOnly: false,
};

describe("matchesEngine", () => {
  it("passes everything when no buckets are selected", () => {
    expect(matchesEngine(250, [])).toBe(true);
    expect(matchesEngine(undefined, [])).toBe(true);
  });
  it("rejects an unknown cc when buckets are selected", () => {
    expect(matchesEngine(undefined, [250])).toBe(false);
  });
  it("matches exact buckets and the 300+ open bucket", () => {
    expect(matchesEngine(250, [250])).toBe(true);
    expect(matchesEngine(200, [150, 250])).toBe(false);
    expect(matchesEngine(400, ["300+"])).toBe(true);
    expect(matchesEngine(299, ["300+"])).toBe(false);
  });
});

describe("matchesColor", () => {
  it("passes when nothing is selected", () => {
    expect(matchesColor(["navy"], [])).toBe(true);
  });
  it("maps swatch buckets to concrete color ids", () => {
    expect(matchesColor(["brand-blue"], ["blue"])).toBe(true); // 'blue' bucket includes brand-blue
    expect(matchesColor(["navy"], ["blue"])).toBe(false);
  });
});

describe("applyFilters", () => {
  const brandLabel = (id: string) => (id === "keeway" ? "Keeway" : "Benelli");
  const list = [
    mk({ slug: "a", name: "Zeta", brandId: "keeway", category: "naked", engineCc: 250, cashPriceEGP: 100_000, status: "in-stock", colors: [{ id: "navy" }] as Motorcycle["colors"] }),
    mk({ slug: "b", name: "Cruiser", brandId: "benelli", category: "cruiser", engineCc: 400, cashPriceEGP: 250_000, status: "sold-out", colors: [{ id: "brand-blue" }] as Motorcycle["colors"] }),
    mk({ slug: "c", name: "Scout", brandId: "keeway", category: "naked", engineCc: 150, cashPriceEGP: 60_000, status: "in-stock", colors: [{ id: "matte-black" }] as Motorcycle["colors"] }),
  ];

  it("returns everything with the empty filter", () => {
    expect(applyFilters(list, baseFilters, [], brandLabel)).toHaveLength(3);
  });
  it("filters by text query against name and brand", () => {
    expect(applyFilters(list, { ...baseFilters, query: "scout" }, [], brandLabel).map((m) => m.slug)).toEqual(["c"]);
    expect(applyFilters(list, { ...baseFilters, query: "benelli" }, [], brandLabel).map((m) => m.slug)).toEqual(["b"]);
  });
  it("filters by brand, category, engine, price and stock", () => {
    expect(applyFilters(list, { ...baseFilters, brands: ["keeway"] }, [], brandLabel).map((m) => m.slug)).toEqual(["a", "c"]);
    expect(applyFilters(list, { ...baseFilters, category: "cruiser" }, [], brandLabel).map((m) => m.slug)).toEqual(["b"]);
    expect(applyFilters(list, { ...baseFilters, engines: [150] }, [], brandLabel).map((m) => m.slug)).toEqual(["c"]);
    expect(applyFilters(list, { ...baseFilters, maxPrice: 120_000 }, [], brandLabel).map((m) => m.slug)).toEqual(["a", "c"]);
    expect(applyFilters(list, { ...baseFilters, inStockOnly: true }, [], brandLabel).map((m) => m.slug)).toEqual(["a", "c"]);
  });
  it("filters by favorites and color buckets", () => {
    expect(applyFilters(list, { ...baseFilters, favoritesOnly: true }, ["b"], brandLabel).map((m) => m.slug)).toEqual(["b"]);
    expect(applyFilters(list, { ...baseFilters, colors: ["blue"] }, [], brandLabel).map((m) => m.slug)).toEqual(["b"]);
  });
});

describe("sortList", () => {
  const list = [
    mk({ slug: "cheap", cashPriceEGP: 60_000, releasedAt: "2025-01-01", popularity: 1 }),
    mk({ slug: "mid", cashPriceEGP: 100_000, releasedAt: "2026-06-01", popularity: 9 }),
    mk({ slug: "dear", cashPriceEGP: 250_000, releasedAt: "2024-01-01", popularity: 5 }),
  ];
  it("sorts by price ascending/descending", () => {
    expect(sortList(list, "priceAsc").map((m) => m.slug)).toEqual(["cheap", "mid", "dear"]);
    expect(sortList(list, "priceDesc").map((m) => m.slug)).toEqual(["dear", "mid", "cheap"]);
  });
  it("sorts by newest release date", () => {
    expect(sortList(list, "newest")[0]!.slug).toBe("mid");
  });
  it("defaults to popularity and does not mutate the input", () => {
    const original = list.map((m) => m.slug);
    expect(sortList(list, "whatever")[0]!.slug).toBe("mid");
    expect(list.map((m) => m.slug)).toEqual(original);
  });
});
