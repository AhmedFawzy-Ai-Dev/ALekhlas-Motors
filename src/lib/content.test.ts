import { describe, it, expect } from "vitest";
import {
  mergeMotorcycles,
  mergeBranches,
  mergeCategories,
  applyStringOverrides,
  flattenStrings,
} from "./content";
import type { Motorcycle, Branch, Category } from "@/types";

function bike(slug: string, over: Partial<Motorcycle> = {}): Motorcycle {
  return {
    slug,
    brandId: "keeway",
    name: slug,
    category: "naked",
    engineLabel: { en: "x", ar: "x" },
    cashPriceEGP: 100000,
    monthlyEstimateEGP: 4000,
    status: "in-stock",
    popularity: 10,
    releasedAt: "2026-01-01",
    tagline: { en: "t", ar: "ت" },
    colors: [],
    angles: [],
    hotspots: [],
    specGroups: [],
    story: [],
    availability: [],
    ...over,
  };
}

describe("mergeMotorcycles", () => {
  const base = [bike("a"), bike("b")];

  it("returns the base untouched when there are no overrides", () => {
    expect(mergeMotorcycles(base)).toEqual(base);
  });

  it("applies a field patch by slug (whole-field replace)", () => {
    const out = mergeMotorcycles(base, { patch: { a: { cashPriceEGP: 90000, status: "sold-out" } } });
    expect(out.find((m) => m.slug === "a")).toMatchObject({ cashPriceEGP: 90000, status: "sold-out" });
    expect(out.find((m) => m.slug === "b")!.cashPriceEGP).toBe(100000);
  });

  it("hides a base model", () => {
    const out = mergeMotorcycles(base, { hidden: ["b"] });
    expect(out.map((m) => m.slug)).toEqual(["a"]);
  });

  it("appends created models and still applies their patch", () => {
    const out = mergeMotorcycles(base, {
      created: [bike("c", { name: "C" })],
      patch: { c: { name: "C-edited" } },
    });
    expect(out.map((m) => m.slug)).toEqual(["a", "b", "c"]);
    expect(out.find((m) => m.slug === "c")!.name).toBe("C-edited");
  });

  it("never emits a hidden created model and de-dupes ids", () => {
    const out = mergeMotorcycles(base, { created: [bike("a"), bike("d")], hidden: ["d"] });
    expect(out.map((m) => m.slug)).toEqual(["a", "b"]);
  });
});

describe("mergeBranches / mergeCategories", () => {
  it("merges branches by id", () => {
    const base: Branch[] = [{ id: "cairo", name: { en: "Cairo", ar: "القاهرة" }, city: { en: "C", ar: "ق" } }];
    const out = mergeBranches(base, { patch: { cairo: { name: { en: "Cairo HQ", ar: "القاهرة" } } } });
    expect(out[0]!.name.en).toBe("Cairo HQ");
  });

  it("merges categories by id and supports create", () => {
    const base: Category[] = [{ id: "sport", name: { en: "Sport", ar: "رياضي" }, tagline: { en: "", ar: "" }, icon: "Gauge" }];
    const out = mergeCategories(base, {
      created: [{ id: "adventure", name: { en: "Adventure", ar: "أدفنشر" }, tagline: { en: "", ar: "" }, icon: "Route" }],
    });
    expect(out.map((c) => c.id)).toEqual(["sport", "adventure"]);
  });
});

describe("applyStringOverrides", () => {
  const dict = { nav: { home: "Home", motorcycles: "Motorcycles" }, count: 3 };

  it("replaces an existing string leaf without mutating the source", () => {
    const out = applyStringOverrides(dict, { "nav.home": "Start" });
    expect(out.nav.home).toBe("Start");
    expect(dict.nav.home).toBe("Home");
  });

  it("ignores paths that do not resolve to a string leaf", () => {
    const out = applyStringOverrides(dict, { "nav.missing": "x", count: "9", "a.b.c": "y" });
    expect(out).toEqual(dict);
  });

  it("is a no-op for empty overrides", () => {
    expect(applyStringOverrides(dict, {})).toBe(dict);
    expect(applyStringOverrides(dict, undefined)).toBe(dict);
  });
});

describe("flattenStrings", () => {
  it("flattens nested string leaves and skips arrays/non-strings", () => {
    const flat = flattenStrings({ a: "1", b: { c: "2" }, list: ["x"], n: 5 });
    expect(flat).toEqual({ a: "1", "b.c": "2" });
  });
});
