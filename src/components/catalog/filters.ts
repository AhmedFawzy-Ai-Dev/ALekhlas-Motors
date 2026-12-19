import type { CategoryId, Motorcycle } from "@/types";

export type EngineBucket = 150 | 200 | 250 | "300+";

export interface Filters {
  query: string;
  brands: string[];
  category: CategoryId | "all";
  engines: EngineBucket[];
  maxPrice: number;
  inStockOnly: boolean;
  colors: string[];
  favoritesOnly: boolean;
}

export const engineBuckets: EngineBucket[] = [150, 200, 250, "300+"];

/** Filter swatch buckets mapping to concrete model color ids. */
export const colorBuckets: { id: string; label: { en: string; ar: string }; hex: string; border?: boolean; ids: string[] }[] = [
  { id: "navy", label: { en: "Navy", ar: "كحلي" }, hex: "#071D49", ids: ["navy"] },
  { id: "blue", label: { en: "Blue", ar: "أزرق" }, hex: "#155691", ids: ["brand-blue", "racing-blue", "electric-blue"] },
  { id: "black", label: { en: "Black", ar: "أسود" }, hex: "#0B1C30", ids: ["matte-black", "gloss-black"] },
  { id: "white", label: { en: "White", ar: "أبيض" }, hex: "#FFFFFF", border: true, ids: ["pearl-white"] },
  { id: "silver", label: { en: "Silver", ar: "فضي" }, hex: "#DEE3ED", border: true, ids: ["silver", "chrome-slate", "slate-grey"] },
];

export function matchesEngine(cc: number | undefined, buckets: EngineBucket[]): boolean {
  if (buckets.length === 0) return true;
  if (cc === undefined) return false;
  return buckets.some((b) => (b === "300+" ? cc >= 300 : cc === b));
}

export function matchesColor(modelColorIds: string[], selected: string[]): boolean {
  if (selected.length === 0) return true;
  const allowed = new Set(colorBuckets.filter((b) => selected.includes(b.id)).flatMap((b) => b.ids));
  return modelColorIds.some((id) => allowed.has(id));
}

export function applyFilters(
  list: Motorcycle[],
  f: Filters,
  favorites: string[],
  brandLabel: (id: string) => string,
): Motorcycle[] {
  const q = f.query.trim().toLowerCase();
  return list.filter((m) => {
    if (f.favoritesOnly && !favorites.includes(m.slug)) return false;
    if (q && !(m.name.toLowerCase().includes(q) || brandLabel(m.brandId).toLowerCase().includes(q))) return false;
    if (f.brands.length > 0 && !f.brands.includes(m.brandId)) return false;
    if (f.category !== "all" && m.category !== f.category) return false;
    if (!matchesEngine(m.engineCc, f.engines)) return false;
    if (m.cashPriceEGP > f.maxPrice) return false;
    if (f.inStockOnly && m.status === "sold-out") return false;
    if (!matchesColor(m.colors.map((c) => c.id), f.colors)) return false;
    return true;
  });
}

export function sortList(list: Motorcycle[], sort: string): Motorcycle[] {
  const copy = [...list];
  switch (sort) {
    case "priceAsc":
      return copy.sort((a, b) => a.cashPriceEGP - b.cashPriceEGP);
    case "priceDesc":
      return copy.sort((a, b) => b.cashPriceEGP - a.cashPriceEGP);
    case "newest":
      return copy.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
    default:
      return copy.sort((a, b) => b.popularity - a.popularity);
  }
}
