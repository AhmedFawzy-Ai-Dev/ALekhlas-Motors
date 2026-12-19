/**
 * 3D model manifest — the single registry of interactive 3D assets.
 *
 * Two layers, resolved by `src/lib/model3d.ts`:
 *   1. `authentic3dManifest` — real, model-specific GLBs keyed by `${brandId}/${modelSlug}`.
 *      Empty until the dealership supplies authentic, accurate models (later via the admin
 *      dashboard). When an entry exists it ALWAYS wins over the generic demo.
 *   2. `generic3dAsset` — ONE shared, clearly-labelled demonstration motorcycle reused across
 *      every model that has no authentic GLB yet. It is a generic representation, never a
 *      replica of any specific ALEKHLAS MOTORS product, and is gated off in production by
 *      default (see NEXT_PUBLIC_ENABLE_GENERIC_3D in src/lib/model3d.ts).
 *
 * Asset format convention (all under /public):
 *   models/<brandId>/<modelSlug>.glb        authentic, per-model (Draco/Meshopt + optional KTX2)
 *   models/generic-motorcycle.glb           shared demonstration asset
 *   draco/                                   Draco decoder (only if authentic GLBs use Draco)
 *   basis/                                   KTX2/Basis transcoder (only if assets use KTX2)
 */

import type { Model3DAsset } from "@/types";

/** Authentic, accurate, model-specific GLBs. Empty by design — fill via upload later. */
export const authentic3dManifest: Record<string, Model3DAsset> = {};

/**
 * Shared generic demonstration model. Reused for every model until an authentic GLB is
 * registered above. Hotspots are placed in NORMALIZED model space (the loader centres the
 * model and scales its largest dimension to ~2 units), so they land sensibly on any
 * reasonably-proportioned motorcycle mesh. These are representative component anchors on a
 * generic bike — not measured positions on a specific product.
 */
export const generic3dAsset: Model3DAsset = {
  src: "/models/generic-motorcycle.glb",
  // Meshopt geometry + WebP textures + mesh quantization (all decode natively in three; no
  // extra decoder files). Source: "Black Cruiser Motorcycle", mint.gg, CC0 1.0 Universal
  // (public domain, no attribution required) — optimized to ~446 KB via gltf-transform.
  compression: ["meshopt"],
  paintMeshes: ["body", "paint", "tank", "fairing", "fender", "cowl", "panel"],
  cameraDistance: 4.2,
  credit:
    "Generic demonstration motorcycle — CC0 1.0 (mint.gg, public domain). Representative model only, not a replica of any ALEKHLAS MOTORS product.",
  hotspots: [
    {
      id: "headlamp",
      position: [0, 0.25, 0.95],
      title: { en: "Front Lighting", ar: "الإضاءة الأمامية" },
      detail: {
        en: "Representative headlamp cluster position (demonstration model).",
        ar: "موضع تمثيلي لمجموعة المصابيح الأمامية (نموذج توضيحي).",
      },
      icon: "Lightbulb",
    },
    {
      id: "engine",
      position: [0, -0.15, 0.1],
      title: { en: "Powertrain", ar: "مجموعة الحركة" },
      detail: {
        en: "Representative engine / powertrain area (demonstration model).",
        ar: "منطقة تمثيلية للمحرك / مجموعة الحركة (نموذج توضيحي).",
      },
      icon: "Cog",
    },
    {
      id: "tank",
      position: [0, 0.35, 0.05],
      title: { en: "Fuel Tank & Ergonomics", ar: "خزان الوقود والراحة" },
      detail: {
        en: "Representative tank / rider-triangle position (demonstration model).",
        ar: "موضع تمثيلي للخزان ووضعية القيادة (نموذج توضيحي).",
      },
      icon: "Gauge",
    },
    {
      id: "rear",
      position: [-0.1, 0.25, -0.9],
      title: { en: "Rear & Tail", ar: "المؤخرة والذيل" },
      detail: {
        en: "Representative tail / seat position (demonstration model).",
        ar: "موضع تمثيلي للذيل والمقعد (نموذج توضيحي).",
      },
      icon: "Flame",
    },
  ],
};
