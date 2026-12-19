import { describe, it, expect } from "vitest";
import { motorcycles, getMotorcycle, featuredMotorcycles, relatedMotorcycles } from "./motorcycles";

describe("motorcycle data helpers", () => {
  const sample = motorcycles[0]!;

  it("has a non-empty catalog with unique slugs", () => {
    expect(motorcycles.length).toBeGreaterThan(0);
    expect(new Set(motorcycles.map((m) => m.slug)).size).toBe(motorcycles.length);
  });

  it("getMotorcycle finds by slug and returns undefined otherwise", () => {
    expect(getMotorcycle(sample.slug)?.slug).toBe(sample.slug);
    expect(getMotorcycle("does-not-exist")).toBeUndefined();
  });

  it("featuredMotorcycles returns only flagged models", () => {
    const featured = featuredMotorcycles();
    expect(featured.every((m) => m.featured)).toBe(true);
  });

  it("relatedMotorcycles excludes the current model and respects the limit", () => {
    const related = relatedMotorcycles(sample.slug, 3);
    expect(related.length).toBeLessThanOrEqual(3);
    expect(related.some((m) => m.slug === sample.slug)).toBe(false);
  });

  it("relatedMotorcycles prefers same-category models first", () => {
    const related = relatedMotorcycles(sample.slug, motorcycles.length);
    const sameCatCount = motorcycles.filter((m) => m.slug !== sample.slug && m.category === sample.category).length;
    // The first N results (N = same-category count) should all share the category.
    expect(related.slice(0, sameCatCount).every((m) => m.category === sample.category)).toBe(true);
  });
});
