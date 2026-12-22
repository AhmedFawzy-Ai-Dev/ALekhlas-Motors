/**
 * Client-safe content-override model + pure merge logic for the admin CMS.
 *
 * The site ships a static catalogue (src/data/*). The admin can override it at
 * runtime without touching code: overrides live in `.data/content.json` and are
 * merged on top of the static base by the server (see content.server.ts). This
 * file holds only the types and the pure merge functions so they are unit-
 * testable and usable from both server and client.
 *
 * Design: field-level patches REPLACE a whole top-level field (so a localized
 * object like `tagline` or an array like `availability` is swapped wholesale,
 * never half-merged). Entities can also be created or hidden. This keeps the
 * merge predictable and type-safe.
 */
import type { Motorcycle, Branch, Category, Brand, Locale } from "@/types";

export const CONTENT_VERSION = 1 as const;

/** Structured, admin-editable site settings (contact channels + social links). */
export interface SiteSettings {
  /** WhatsApp number in international digits (no +), drives every wa.me link. */
  whatsapp: string;
  social: {
    facebook: string;
    instagram: string;
    tiktok: string;
    youtube: string;
  };
  /**
   * Public URL of the showroom backdrop shown behind every product (2D photos,
   * 3D model, catalog cards). Empty → the built-in default (/showroom/stage.webp).
   */
  showroomBackdrop: string;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  whatsapp: "201000000001",
  social: { facebook: "", instagram: "", tiktok: "", youtube: "" },
  showroomBackdrop: "",
};

/** Deep-merge stored settings over the defaults (nested `social` included). */
export function mergeSettings(ov?: Partial<SiteSettings>): SiteSettings {
  return {
    whatsapp: ov?.whatsapp?.trim() || DEFAULT_SETTINGS.whatsapp,
    social: { ...DEFAULT_SETTINGS.social, ...(ov?.social ?? {}) },
    showroomBackdrop: ov?.showroomBackdrop?.trim() || DEFAULT_SETTINGS.showroomBackdrop,
  };
}

/**
 * Per-image framing for an admin-uploaded cut-out shown on the showroom stage:
 * `scale` zooms the bike (1 = fill the frame height), `x`/`y` nudge it in percent
 * of the frame (positive y = down). Lets the dealer frame each photo on the stage.
 */
export interface ImageAdjust {
  scale: number;
  x: number;
  y: number;
}

/** Default framing — matches the built-in grounded cut-out look (0.72, centred). */
export const DEFAULT_IMAGE_ADJUST: ImageAdjust = { scale: 0.72, x: 0, y: 0 };

/** Clamp a stored/incoming adjustment into safe ranges, filling defaults. */
export function clampImageAdjust(raw: Partial<ImageAdjust> | undefined | null): ImageAdjust {
  const num = (v: unknown, def: number, min: number, max: number): number => {
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  };
  return {
    scale: num(raw?.scale, DEFAULT_IMAGE_ADJUST.scale, 0.3, 1.5),
    x: num(raw?.x, 0, -50, 50),
    y: num(raw?.y, 0, -50, 50),
  };
}

/** The toggleable/reorderable sections of the home page (Hero is always first). */
export type HomeSectionId = "categories" | "brands" | "featured" | "installment" | "offers" | "wholesale";

export interface HomeSection {
  id: HomeSectionId;
  enabled: boolean;
}

/** Default home layout: every section on, in the original design order. */
export const DEFAULT_HOME_SECTIONS: HomeSection[] = [
  { id: "categories", enabled: true },
  { id: "brands", enabled: true },
  { id: "featured", enabled: true },
  { id: "installment", enabled: true },
  { id: "offers", enabled: true },
  { id: "wholesale", enabled: true },
];

const HOME_SECTION_IDS = DEFAULT_HOME_SECTIONS.map((s) => s.id);

/**
 * Reconcile a stored home layout with the known sections: keep the stored order
 * and enabled flags for known ids, drop unknown ones, and append any section the
 * stored config is missing (so a newly added section appears by default).
 */
export function mergeHomeSections(ov?: HomeSection[]): HomeSection[] {
  if (!ov || ov.length === 0) return DEFAULT_HOME_SECTIONS.map((s) => ({ ...s }));
  const known = new Set<string>(HOME_SECTION_IDS);
  const seen = new Set<string>();
  const out: HomeSection[] = [];
  for (const s of ov) {
    if (known.has(s.id) && !seen.has(s.id)) {
      out.push({ id: s.id, enabled: s.enabled !== false });
      seen.add(s.id);
    }
  }
  for (const d of DEFAULT_HOME_SECTIONS) if (!seen.has(d.id)) out.push({ ...d });
  return out;
}

/** Overrides for one entity kind, keyed by the entity's id/slug. */
export interface EntityOverride<T> {
  /** Field patches applied over the base (and over matching created) entity. */
  patch?: Record<string, Partial<T>>;
  /** Brand-new entities added by the admin. */
  created?: T[];
  /** Ids/slugs hidden from the site (base or created). */
  hidden?: string[];
}

export interface ContentOverrides {
  version: number;
  motorcycles?: EntityOverride<Motorcycle>;
  branches?: EntityOverride<Branch>;
  categories?: EntityOverride<Category>;
  brands?: EntityOverride<Brand>;
  /** Dot-path dictionary leaf overrides per locale, e.g. "nav.motorcycles". */
  strings?: Partial<Record<Locale, Record<string, string>>>;
  /** Structured site settings (contact + social). */
  settings?: Partial<SiteSettings>;
  /** Home-page section visibility + order (Hero excluded — always shown first). */
  home?: HomeSection[];
  /** Per-image stage framing, keyed by "<brand>/<model>/<color>/<angle>". */
  imageAdjust?: Record<string, ImageAdjust>;
}

export const EMPTY_OVERRIDES: ContentOverrides = { version: CONTENT_VERSION };

/** Generic base+override merge, keyed by `idOf`. Pure; preserves base order. */
function mergeEntities<T>(
  base: T[],
  ov: EntityOverride<T> | undefined,
  idOf: (t: T) => string,
): T[] {
  if (!ov) return base.slice();
  const hidden = new Set(ov.hidden ?? []);
  const patch = ov.patch ?? {};
  const applied = (t: T): T => {
    const p = patch[idOf(t)];
    return p ? { ...t, ...p } : t;
  };

  const merged = base.filter((b) => !hidden.has(idOf(b))).map(applied);
  const seen = new Set(merged.map(idOf));
  for (const c of ov.created ?? []) {
    const id = idOf(c);
    if (hidden.has(id) || seen.has(id)) continue;
    merged.push(applied(c));
    seen.add(id);
  }
  return merged;
}

export function mergeMotorcycles(base: Motorcycle[], ov?: EntityOverride<Motorcycle>): Motorcycle[] {
  return mergeEntities(base, ov, (m) => m.slug);
}
export function mergeBranches(base: Branch[], ov?: EntityOverride<Branch>): Branch[] {
  return mergeEntities(base, ov, (b) => b.id);
}
export function mergeCategories(base: Category[], ov?: EntityOverride<Category>): Category[] {
  return mergeEntities(base, ov, (c) => c.id);
}
export function mergeBrands(base: Brand[], ov?: EntityOverride<Brand>): Brand[] {
  return mergeEntities(base, ov, (b) => b.id);
}

/**
 * Overlay dot-path string overrides onto a dictionary. Only replaces a leaf that
 * already exists and is a string, so a stray/typo path can never inject new
 * structure into the dictionary. Returns a new object; never mutates `dict`.
 */
export function applyStringOverrides<T>(dict: T, overrides?: Record<string, string>): T {
  if (!overrides || Object.keys(overrides).length === 0) return dict;
  const clone: T = structuredClone(dict);
  for (const [path, value] of Object.entries(overrides)) {
    const parts = path.split(".");
    let node: unknown = clone;
    for (let i = 0; i < parts.length - 1; i += 1) {
      if (node && typeof node === "object" && parts[i]! in (node as Record<string, unknown>)) {
        node = (node as Record<string, unknown>)[parts[i]!];
      } else {
        node = undefined;
        break;
      }
    }
    const leaf = parts[parts.length - 1]!;
    if (node && typeof node === "object" && typeof (node as Record<string, unknown>)[leaf] === "string") {
      (node as Record<string, unknown>)[leaf] = value;
    }
  }
  return clone;
}

/** Flatten a dictionary into { "a.b.c": "leaf string" } for the string editor. */
export function flattenStrings(obj: unknown, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  if (!obj || typeof obj !== "object") return out;
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out[path] = v;
    else if (v && typeof v === "object" && !Array.isArray(v)) Object.assign(out, flattenStrings(v, path));
  }
  return out;
}
