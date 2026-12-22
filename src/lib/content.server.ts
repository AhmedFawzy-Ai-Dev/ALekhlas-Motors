/**
 * Server-only persistence + accessors for admin content overrides.
 *
 * Overrides are stored as a single JSON document in `.data/content.json`
 * (same durability model as leads: fine for a single-node showroom deploy; swap
 * for a DB by replacing read/write). Every public server page reads the catalogue
 * through the `get*` accessors here so admin edits appear on the live site.
 */
import { promises as fs } from "fs";
import path from "path";
import { getSupabase } from "./supabase.server";
import type { Motorcycle, Branch, Category, Brand, Locale } from "@/types";
import { motorcycles as baseMotorcycles } from "@/data/motorcycles";
import { branches as baseBranches } from "@/data/branches";
import { categories as baseCategories } from "@/data/categories";
import { brands as baseBrands } from "@/data/brands";
import { getDictionary, type Dictionary } from "@/i18n/getDictionary";
import {
  type ContentOverrides,
  type SiteSettings,
  type HomeSection,
  type ImageAdjust,
  CONTENT_VERSION,
  EMPTY_OVERRIDES,
  DEFAULT_SETTINGS,
  clampImageAdjust,
  mergeMotorcycles,
  mergeBranches,
  mergeCategories,
  mergeBrands,
  mergeSettings,
  mergeHomeSections,
  applyStringOverrides,
} from "./content";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "content.json");
/** Single-row table holding the override document as JSONB (id = 1). */
const TABLE = "content_overrides";

/* ----------------------------------------------------------------------- */
/* Read / write — Supabase (Postgres) when configured, else local file.    */
/* ----------------------------------------------------------------------- */

function normalise(parsed: unknown): ContentOverrides {
  if (parsed && typeof parsed === "object") {
    return { ...EMPTY_OVERRIDES, ...(parsed as ContentOverrides), version: CONTENT_VERSION };
  }
  return { ...EMPTY_OVERRIDES };
}

/** Read the override document, tolerating a missing/corrupt source. */
export async function readOverrides(): Promise<ContentOverrides> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb.from(TABLE).select("data").eq("id", 1).maybeSingle();
    if (error || !data) return { ...EMPTY_OVERRIDES };
    return normalise((data as { data: unknown }).data);
  }
  try {
    return normalise(JSON.parse(await fs.readFile(FILE, "utf8")));
  } catch {
    return { ...EMPTY_OVERRIDES };
  }
}

/** Persist the override document (upsert the single row, or atomic file write). */
async function writeOverrides(ov: ContentOverrides): Promise<void> {
  const doc = { ...ov, version: CONTENT_VERSION };
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from(TABLE).upsert({ id: 1, data: doc, updated_at: new Date().toISOString() });
    if (error) throw new Error(`content overrides write failed: ${error.message}`);
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const body = JSON.stringify(doc, null, 2);
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, body, "utf8");
  await fs.rename(tmp, FILE);
}

/** Read-modify-write helper. */
async function mutate(fn: (ov: ContentOverrides) => void): Promise<ContentOverrides> {
  const ov = await readOverrides();
  fn(ov);
  await writeOverrides(ov);
  return ov;
}

/* ----------------------------------------------------------------------- */
/* Merged accessors (used by public pages)                                 */
/* ----------------------------------------------------------------------- */

export async function getMotorcycles(): Promise<Motorcycle[]> {
  const ov = await readOverrides();
  return mergeMotorcycles(baseMotorcycles, ov.motorcycles);
}
export async function getMotorcycle(slug: string): Promise<Motorcycle | undefined> {
  return (await getMotorcycles()).find((m) => m.slug === slug);
}
export async function getFeaturedMotorcycles(): Promise<Motorcycle[]> {
  // Higher popularity first — this is the admin-controlled display order.
  return (await getMotorcycles()).filter((m) => m.featured).sort((a, b) => b.popularity - a.popularity);
}
export async function getRelatedMotorcycles(slug: string, limit = 3): Promise<Motorcycle[]> {
  const all = await getMotorcycles();
  const current = all.find((m) => m.slug === slug);
  if (!current) return all.filter((m) => m.slug !== slug).slice(0, limit);
  const sameCat = all.filter((m) => m.slug !== slug && m.category === current.category);
  const rest = all.filter((m) => m.slug !== slug && m.category !== current.category);
  return [...sameCat, ...rest].slice(0, limit);
}
export async function getBranches(): Promise<Branch[]> {
  const ov = await readOverrides();
  return mergeBranches(baseBranches, ov.branches);
}
export async function getCategories(): Promise<Category[]> {
  const ov = await readOverrides();
  return mergeCategories(baseCategories, ov.categories);
}
export async function getBrands(): Promise<Brand[]> {
  const ov = await readOverrides();
  return mergeBrands(baseBrands, ov.brands);
}
export async function getSettings(): Promise<SiteSettings> {
  const ov = await readOverrides();
  return mergeSettings(ov.settings);
}
export async function getHomeSections(): Promise<HomeSection[]> {
  const ov = await readOverrides();
  return mergeHomeSections(ov.home);
}
export async function getImageAdjustments(): Promise<Record<string, ImageAdjust>> {
  const ov = await readOverrides();
  return ov.imageAdjust ?? {};
}
export async function getEffectiveDictionary(locale: Locale): Promise<Dictionary> {
  const ov = await readOverrides();
  return applyStringOverrides(getDictionary(locale), ov.strings?.[locale]);
}

/* ----------------------------------------------------------------------- */
/* Writers — motorcycles                                                   */
/* ----------------------------------------------------------------------- */

export const patchMotorcycle = (slug: string, fields: Partial<Motorcycle>) =>
  mutate((ov) => {
    const m = (ov.motorcycles ??= {});
    m.patch = { ...m.patch, [slug]: { ...m.patch?.[slug], ...fields } };
  });

export const createMotorcycle = (model: Motorcycle) =>
  mutate((ov) => {
    const m = (ov.motorcycles ??= {});
    m.created = [...(m.created ?? []).filter((c) => c.slug !== model.slug), model];
    m.hidden = (m.hidden ?? []).filter((s) => s !== model.slug);
  });

/** Hide a base model, or fully drop a created one. */
export const deleteMotorcycle = (slug: string) =>
  mutate((ov) => {
    const m = (ov.motorcycles ??= {});
    const wasCreated = (m.created ?? []).some((c) => c.slug === slug);
    if (wasCreated) {
      m.created = (m.created ?? []).filter((c) => c.slug !== slug);
    } else {
      m.hidden = Array.from(new Set([...(m.hidden ?? []), slug]));
    }
    if (m.patch) delete m.patch[slug];
  });

/* ----------------------------------------------------------------------- */
/* Writers — branches                                                      */
/* ----------------------------------------------------------------------- */

export const patchBranch = (id: string, fields: Partial<Branch>) =>
  mutate((ov) => {
    const b = (ov.branches ??= {});
    b.patch = { ...b.patch, [id]: { ...b.patch?.[id], ...fields } };
  });

export const createBranch = (branch: Branch) =>
  mutate((ov) => {
    const b = (ov.branches ??= {});
    b.created = [...(b.created ?? []).filter((c) => c.id !== branch.id), branch];
    b.hidden = (b.hidden ?? []).filter((s) => s !== branch.id);
  });

export const deleteBranch = (id: string) =>
  mutate((ov) => {
    const b = (ov.branches ??= {});
    const wasCreated = (b.created ?? []).some((c) => c.id === id);
    if (wasCreated) b.created = (b.created ?? []).filter((c) => c.id !== id);
    else b.hidden = Array.from(new Set([...(b.hidden ?? []), id]));
    if (b.patch) delete b.patch[id];
  });

/* ----------------------------------------------------------------------- */
/* Writers — categories                                                    */
/* ----------------------------------------------------------------------- */

export const patchCategory = (id: string, fields: Partial<Category>) =>
  mutate((ov) => {
    const c = (ov.categories ??= {});
    c.patch = { ...c.patch, [id]: { ...c.patch?.[id], ...fields } };
  });

export const createCategory = (category: Category) =>
  mutate((ov) => {
    const c = (ov.categories ??= {});
    c.created = [...(c.created ?? []).filter((x) => x.id !== category.id), category];
    c.hidden = (c.hidden ?? []).filter((s) => s !== category.id);
  });

export const deleteCategory = (id: string) =>
  mutate((ov) => {
    const c = (ov.categories ??= {});
    const wasCreated = (c.created ?? []).some((x) => x.id === id);
    if (wasCreated) c.created = (c.created ?? []).filter((x) => x.id !== id);
    else c.hidden = Array.from(new Set([...(c.hidden ?? []), id]));
    if (c.patch) delete c.patch[id];
  });

/* ----------------------------------------------------------------------- */
/* Writers — brands (manufacturers)                                        */
/* ----------------------------------------------------------------------- */

export const patchBrand = (id: string, fields: Partial<Brand>) =>
  mutate((ov) => {
    const b = (ov.brands ??= {});
    b.patch = { ...b.patch, [id]: { ...b.patch?.[id], ...fields } };
  });

export const createBrand = (brand: Brand) =>
  mutate((ov) => {
    const b = (ov.brands ??= {});
    b.created = [...(b.created ?? []).filter((c) => c.id !== brand.id), brand];
    b.hidden = (b.hidden ?? []).filter((s) => s !== brand.id);
  });

export const deleteBrand = (id: string) =>
  mutate((ov) => {
    const b = (ov.brands ??= {});
    const wasCreated = (b.created ?? []).some((c) => c.id === id);
    if (wasCreated) b.created = (b.created ?? []).filter((c) => c.id !== id);
    else b.hidden = Array.from(new Set([...(b.hidden ?? []), id]));
    if (b.patch) delete b.patch[id];
  });

/* ----------------------------------------------------------------------- */
/* Writers — site settings                                                 */
/* ----------------------------------------------------------------------- */

export const setSettings = (patch: Partial<SiteSettings>) =>
  mutate((ov) => {
    const cur = ov.settings ?? {};
    ov.settings = {
      ...cur,
      ...patch,
      social: { ...DEFAULT_SETTINGS.social, ...(cur.social ?? {}), ...(patch.social ?? {}) },
    };
  });

/** Store the home-page layout (sanitized + reconciled against known sections). */
export const setHomeSections = (sections: HomeSection[]) =>
  mutate((ov) => {
    ov.home = mergeHomeSections(sections);
  });

/* ----------------------------------------------------------------------- */
/* Writers — per-image stage framing                                       */
/* ----------------------------------------------------------------------- */

/** Store the framing (zoom + nudge) for one product image. */
export const setImageAdjust = (key: string, adjust: Partial<ImageAdjust>) =>
  mutate((ov) => {
    ov.imageAdjust = { ...ov.imageAdjust, [key]: clampImageAdjust(adjust) };
  });

/** Drop a stored framing (revert the image to the default look). */
export const clearImageAdjust = (key: string) =>
  mutate((ov) => {
    if (ov.imageAdjust) delete ov.imageAdjust[key];
  });

/* ----------------------------------------------------------------------- */
/* Writers — strings                                                       */
/* ----------------------------------------------------------------------- */

export const setString = (locale: Locale, pathKey: string, value: string) =>
  mutate((ov) => {
    if (!ov.strings) ov.strings = {};
    ov.strings[locale] = { ...ov.strings[locale], [pathKey]: value };
  });

export const clearString = (locale: Locale, pathKey: string) =>
  mutate((ov) => {
    if (ov.strings?.[locale]) delete ov.strings[locale]![pathKey];
  });
