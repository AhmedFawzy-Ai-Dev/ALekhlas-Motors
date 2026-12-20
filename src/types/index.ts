export type Locale = "en" | "ar";

export interface LocalizedText {
  en: string;
  ar: string;
}

export type CategoryId =
  | "sport"
  | "naked"
  | "cruiser"
  | "adventure"
  | "scooter"
  | "electric";

export type StockStatus = "in-stock" | "limited" | "new-arrival" | "sold-out";

export interface Brand {
  id: string;
  name: string;
  /** optional partner flag (vs. authorized) */
  partner?: boolean;
}

export interface Category {
  id: CategoryId;
  name: LocalizedText;
  tagline: LocalizedText;
  /** lucide icon name */
  icon: string;
}

export interface Branch {
  id: string;
  name: LocalizedText;
  city: LocalizedText;
  indicative?: boolean;
}

export interface ColorOption {
  id: string;
  name: LocalizedText;
  /** swatch hex (UI only; never recolors a real photo) */
  hex: string;
  /** border swatches for light colors */
  border?: boolean;
}

export interface AngleView {
  id: string;
  label: LocalizedText;
}

export interface Hotspot {
  id: string;
  /** percentage position within the viewer (0-100) */
  x: number;
  y: number;
  title: LocalizedText;
  detail: LocalizedText;
  /** lucide icon name */
  icon: string;
}

/** A hotspot anchored at a position in the 3D model's (normalized) local space. */
export interface Hotspot3D {
  id: string;
  /** position in normalized model space (model is centered and scaled to ~2 units) */
  position: [number, number, number];
  title: LocalizedText;
  detail: LocalizedText;
  /** lucide icon name */
  icon: string;
  /** optional public image path shown when the hotspot is activated (the real part photo) */
  image?: string;
  /**
   * Optional explicit camera framing for this hotspot. When set, clicking it flies the camera
   * to exactly this eye position looking at `camTarget` (both in normalized model space),
   * overriding the automatic side-facing frame. Use when a part reads best from a specific
   * angle (e.g. the tank seen from the front, looking down).
   */
  camPos?: [number, number, number];
  camTarget?: [number, number, number];
}

/**
 * A registered interactive 3D model asset — either an authentic, model-specific GLB
 * or the shared generic demonstration model. UI never hardcodes a path; it asks the
 * resolver, which returns the authentic asset when one is registered and otherwise the
 * generic demo (only when explicitly enabled), so an authentic upload replaces the demo
 * automatically with no component changes.
 */
export interface Model3DAsset {
  /** public path to the compressed .glb/.gltf */
  src: string;
  /** compression techniques the asset uses (informational / loader hints) */
  compression?: Array<"draco" | "meshopt" | "ktx2">;
  /**
   * Case-insensitive name fragments of the meshes/materials that receive the
   * configurable paint colour. Empty → a surface-area heuristic picks the body.
   */
  paintMeshes?: string[];
  /** initial orbit camera distance in normalized units */
  cameraDistance?: number;
  /** hotspots in normalized model space */
  hotspots?: Hotspot3D[];
  /** attribution / licence (surfaced in the demo badge tooltip and README) */
  credit?: string;
  /**
   * The asset carries authentic baked PBR textures (e.g. a photo-derived or supplied GLB).
   * When true the viewer never recolours it — the real materials (paint, chrome, badges) are
   * shown as-is, and the colour configurator is hidden for this model.
   */
  bakedMaterials?: boolean;
}

export interface SpecItem {
  label: LocalizedText;
  value: LocalizedText;
  numeric?: boolean;
  indicative?: boolean;
}

export interface SpecGroup {
  title: LocalizedText;
  icon: string;
  items: SpecItem[];
}

export interface StoryChapter {
  id: string;
  /** motorcycle component this chapter showcases */
  component: LocalizedText;
  title: LocalizedText;
  body: LocalizedText;
  icon: string;
}

export interface BranchAvailability {
  branchId: string;
  status: StockStatus;
}

export interface Motorcycle {
  slug: string;
  brandId: string;
  name: string;
  category: CategoryId;
  /** engine displacement in cc (undefined for electric) */
  engineCc?: number;
  engineLabel: LocalizedText;
  cashPriceEGP: number;
  monthlyEstimateEGP: number;
  status: StockStatus;
  featured?: boolean;
  popularity: number;
  releasedAt: string;
  tagline: LocalizedText;
  colors: ColorOption[];
  angles: AngleView[];
  hotspots: Hotspot[];
  specGroups: SpecGroup[];
  story: StoryChapter[];
  availability: BranchAvailability[];
  /** true only when real multi-angle photography / 360 sequence exists */
  has360?: boolean;
}
