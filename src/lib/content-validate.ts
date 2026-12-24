/**
 * Pure validation + sanitisation for admin content edits. Shared by the API
 * route (which must never trust the client) and usable by the admin UI. Every
 * function returns clean, typed data or a list of field error codes — it never
 * throws and never lets an unknown field through.
 */
import type {
  Motorcycle,
  Branch,
  Category,
  Brand,
  StockStatus,
  CategoryId,
  LocalizedText,
  ColorOption,
  BranchAvailability,
  SpecGroup,
  StoryChapter,
} from "@/types";
import type { SiteSettings } from "./content";
import { STD_ANGLES } from "@/data/motorcycles";

export const STOCK_STATUSES: readonly StockStatus[] = ["in-stock", "limited", "new-arrival", "sold-out"];

export interface Refs {
  brandIds: string[];
  categoryIds: string[];
  branchIds: string[];
}

const str = (v: unknown, max = 200): string => String(v ?? "").trim().slice(0, max);

/** A kebab/lowercase id usable as a slug or entity id. */
export function toId(v: unknown): string {
  return str(v, 60)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidId(v: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);
}

/** Coerce to { en, ar } strings, falling back to the other locale then "". */
export function loc(raw: unknown, max = 400): LocalizedText {
  const o = (raw ?? {}) as Record<string, unknown>;
  const en = str(o.en, max);
  const ar = str(o.ar, max);
  return { en: en || ar, ar: ar || en };
}

function num(v: unknown, min = 0, max = 100_000_000): number | null {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return Math.round(n);
}

function status(v: unknown): StockStatus | null {
  return STOCK_STATUSES.includes(v as StockStatus) ? (v as StockStatus) : null;
}

/* ----------------------------------------------------------------------- */
/* Arrays                                                                  */
/* ----------------------------------------------------------------------- */

function sanitizeColors(raw: unknown): ColorOption[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 12).map((c, i) => {
    const o = (c ?? {}) as Record<string, unknown>;
    const hex = str(o.hex, 9);
    return {
      id: toId(o.id) || `c${i + 1}`,
      name: loc(o.name, 60),
      hex: /^#[0-9a-fA-F]{3,8}$/.test(hex) ? hex : "#111111",
      ...(o.border ? { border: true } : {}),
    };
  });
}

function sanitizeAvailability(raw: unknown, branchIds: string[]): BranchAvailability[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: BranchAvailability[] = [];
  for (const a of raw) {
    const o = (a ?? {}) as Record<string, unknown>;
    const branchId = str(o.branchId, 60);
    const st = status(o.status);
    if (!branchIds.includes(branchId) || !st || seen.has(branchId)) continue;
    seen.add(branchId);
    out.push({ branchId, status: st });
  }
  return out;
}

function sanitizeSpecGroups(raw: unknown): SpecGroup[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 12).map((g) => {
    const o = (g ?? {}) as Record<string, unknown>;
    const items = Array.isArray(o.items) ? o.items : [];
    return {
      title: loc(o.title, 80),
      icon: str(o.icon, 40) || "Info",
      items: items.slice(0, 20).map((it) => {
        const io = (it ?? {}) as Record<string, unknown>;
        return {
          label: loc(io.label, 80),
          value: loc(io.value, 160),
          ...(io.numeric ? { numeric: true } : {}),
          ...(io.indicative ? { indicative: true } : {}),
        };
      }),
    };
  });
}

function sanitizeStory(raw: unknown): StoryChapter[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 12).map((c, i) => {
    const o = (c ?? {}) as Record<string, unknown>;
    return {
      id: toId(o.id) || `chapter-${i + 1}`,
      component: loc(o.component, 80),
      title: loc(o.title, 120),
      body: loc(o.body, 600),
      icon: str(o.icon, 40) || "Info",
    };
  });
}

/* ----------------------------------------------------------------------- */
/* Motorcycles                                                             */
/* ----------------------------------------------------------------------- */

/** Pick + coerce only the editable fields present in `raw`. */
export function sanitizeMotorcyclePatch(raw: Record<string, unknown>, refs: Refs): Partial<Motorcycle> {
  const out: Partial<Motorcycle> = {};
  if ("name" in raw) out.name = str(raw.name, 80);
  if ("brandId" in raw && refs.brandIds.includes(str(raw.brandId))) out.brandId = str(raw.brandId);
  if ("category" in raw && refs.categoryIds.includes(str(raw.category))) out.category = str(raw.category) as CategoryId;
  if ("engineCc" in raw) {
    const n = num(raw.engineCc, 0, 5000);
    if (n !== null) out.engineCc = n;
  }
  if ("engineLabel" in raw) out.engineLabel = loc(raw.engineLabel, 60);
  if ("cashPriceEGP" in raw) {
    const n = num(raw.cashPriceEGP);
    if (n !== null) out.cashPriceEGP = n;
  }
  if ("monthlyEstimateEGP" in raw) {
    const n = num(raw.monthlyEstimateEGP);
    if (n !== null) out.monthlyEstimateEGP = n;
  }
  if ("status" in raw) {
    const s = status(raw.status);
    if (s) out.status = s;
  }
  if ("featured" in raw) out.featured = Boolean(raw.featured);
  if ("popularity" in raw) {
    const n = num(raw.popularity, 0, 100);
    if (n !== null) out.popularity = n;
  }
  if ("tagline" in raw) out.tagline = loc(raw.tagline, 200);
  if ("colors" in raw) out.colors = sanitizeColors(raw.colors);
  if ("availability" in raw) out.availability = sanitizeAvailability(raw.availability, refs.branchIds);
  if ("specGroups" in raw) out.specGroups = sanitizeSpecGroups(raw.specGroups);
  if ("story" in raw) out.story = sanitizeStory(raw.story);
  return out;
}

export type Built<T> = { ok: true; value: T } | { ok: false; errors: string[] };

/** Build a complete new Motorcycle from raw admin input, with sane defaults. */
export function buildMotorcycle(raw: Record<string, unknown>, refs: Refs, existingSlugs: string[]): Built<Motorcycle> {
  const errors: string[] = [];
  const slug = toId(raw.slug) || toId(raw.name);
  if (!slug || !isValidId(slug)) errors.push("slug");
  else if (existingSlugs.includes(slug)) errors.push("slug-taken");
  const name = str(raw.name, 80);
  if (name.length < 2) errors.push("name");
  const brandId = str(raw.brandId);
  if (!refs.brandIds.includes(brandId)) errors.push("brandId");
  const category = str(raw.category);
  if (!refs.categoryIds.includes(category)) errors.push("category");
  const cash = num(raw.cashPriceEGP);
  if (cash === null) errors.push("cashPriceEGP");
  const monthly = num(raw.monthlyEstimateEGP);
  if (monthly === null) errors.push("monthlyEstimateEGP");
  const st = status(raw.status) ?? "in-stock";
  if (errors.length) return { ok: false, errors };

  const patch = sanitizeMotorcyclePatch(raw, refs);
  const value: Motorcycle = {
    slug,
    brandId,
    name,
    category: category as CategoryId,
    engineLabel: loc(raw.engineLabel, 60),
    cashPriceEGP: cash!,
    monthlyEstimateEGP: monthly!,
    status: st,
    popularity: num(raw.popularity, 0, 100) ?? 50,
    releasedAt: new Date().toISOString().slice(0, 10),
    tagline: loc(raw.tagline, 200),
    colors: Array.isArray(raw.colors) && raw.colors.length ? sanitizeColors(raw.colors) : [],
    // Give admin-created models the standard gallery angles so their photo gallery
    // works and the admin can upload a photo per angle (the upload route validates
    // the angle id against the model's angles).
    angles: STD_ANGLES,
    hotspots: [],
    specGroups: Array.isArray(raw.specGroups) ? sanitizeSpecGroups(raw.specGroups) : [],
    story: [],
    availability: refs.branchIds.map((branchId) => ({ branchId, status: st })),
    ...patch,
  };
  if ("engineCc" in raw && patch.engineCc !== undefined) value.engineCc = patch.engineCc;
  return { ok: true, value };
}

/* ----------------------------------------------------------------------- */
/* Branches                                                                */
/* ----------------------------------------------------------------------- */

export function sanitizeBranchPatch(raw: Record<string, unknown>): Partial<Branch> {
  const out: Partial<Branch> = {};
  if ("name" in raw) out.name = loc(raw.name, 120);
  if ("city" in raw) out.city = loc(raw.city, 80);
  if ("indicative" in raw) out.indicative = Boolean(raw.indicative);
  return out;
}

export function buildBranch(raw: Record<string, unknown>, existingIds: string[]): Built<Branch> {
  const errors: string[] = [];
  const id = toId(raw.id) || toId((raw.name as Record<string, unknown>)?.en);
  if (!id || !isValidId(id)) errors.push("id");
  else if (existingIds.includes(id)) errors.push("id-taken");
  const name = loc(raw.name, 120);
  if (!name.en && !name.ar) errors.push("name");
  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { id, name, city: loc(raw.city, 80), indicative: Boolean(raw.indicative) } };
}

/* ----------------------------------------------------------------------- */
/* Categories                                                              */
/* ----------------------------------------------------------------------- */

export function sanitizeCategoryPatch(raw: Record<string, unknown>): Partial<Category> {
  const out: Partial<Category> = {};
  if ("name" in raw) out.name = loc(raw.name, 80);
  if ("tagline" in raw) out.tagline = loc(raw.tagline, 160);
  if ("icon" in raw) out.icon = str(raw.icon, 40);
  return out;
}

export function buildCategory(raw: Record<string, unknown>, existingIds: string[]): Built<Category> {
  const errors: string[] = [];
  const id = toId(raw.id) || toId((raw.name as Record<string, unknown>)?.en);
  if (!id || !isValidId(id)) errors.push("id");
  else if (existingIds.includes(id)) errors.push("id-taken");
  const name = loc(raw.name, 80);
  if (!name.en && !name.ar) errors.push("name");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { id: id as CategoryId, name, tagline: loc(raw.tagline, 160), icon: str(raw.icon, 40) || "Bike" },
  };
}

/* ----------------------------------------------------------------------- */
/* Brands (manufacturers)                                                  */
/* ----------------------------------------------------------------------- */

export function sanitizeBrandPatch(raw: Record<string, unknown>): Partial<Brand> {
  const out: Partial<Brand> = {};
  if ("name" in raw) out.name = str(raw.name, 60);
  if ("partner" in raw) out.partner = Boolean(raw.partner);
  return out;
}

export function buildBrand(raw: Record<string, unknown>, existingIds: string[]): Built<Brand> {
  const errors: string[] = [];
  const id = toId(raw.id) || toId(raw.name);
  if (!id || !isValidId(id)) errors.push("id");
  else if (existingIds.includes(id)) errors.push("id-taken");
  const name = str(raw.name, 60);
  if (name.length < 2) errors.push("name");
  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { id, name, partner: Boolean(raw.partner) } };
}

/* ----------------------------------------------------------------------- */
/* Site settings (contact + social)                                        */
/* ----------------------------------------------------------------------- */

const socialUrl = (v: unknown): string => {
  const t = str(v, 200);
  if (!t) return "";
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
};

/** A safe asset URL: "" (reset), a site-relative path (/media…, /showroom…), or http(s). */
const assetUrl = (v: unknown): string => {
  const t = str(v, 400);
  if (!t) return "";
  if (t.startsWith("/")) return t;
  return /^https?:\/\//i.test(t) ? t : "";
};

export function sanitizeSettings(raw: Record<string, unknown>): Partial<SiteSettings> {
  const out: Partial<SiteSettings> = {};
  if ("whatsapp" in raw) out.whatsapp = str(raw.whatsapp, 20).replace(/[^0-9]/g, "");
  if (raw.social && typeof raw.social === "object") {
    const s = raw.social as Record<string, unknown>;
    out.social = {
      facebook: socialUrl(s.facebook),
      instagram: socialUrl(s.instagram),
      tiktok: socialUrl(s.tiktok),
      youtube: socialUrl(s.youtube),
    };
  }
  if ("showroomBackdrop" in raw) out.showroomBackdrop = assetUrl(raw.showroomBackdrop);
  return out;
}
