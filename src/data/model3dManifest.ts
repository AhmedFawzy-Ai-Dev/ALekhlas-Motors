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

/** Authentic, accurate, model-specific GLBs. Keyed by `${brandId}/${modelSlug}`. */
export const authentic3dManifest: Record<string, Model3DAsset> = {
  // Morbidelli NZ250 — interactive 3D model of the naked street bike, optimized for the
  // web (meshopt geometry + 2K WebP PBR textures, ~1.6 MB) from a single fused, textured
  // GLB. Baked authentic materials are shown as-is, so paintMeshes is empty and
  // bakedMaterials is true (the viewer never recolours it).
  "morbidelli/morbidelli-nz250": {
    src: "/models/morbidelli/nz250.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit:
      "3D model of the Morbidelli NZ250, optimized for the web (meshopt geometry + 2K WebP PBR textures).",
    hotspots: [],
  },

  // Keeway RKZ 200 — generated from ALEKHLAS MOTORS reference photography
  // (image-to-3d, black/red streetfighter finish), simplified to ~55k triangles and
  // optimized for the web (meshopt geometry + 2K WebP PBR textures, ~1.7 MB). Baked
  // authentic materials are shown as-is, so paintMeshes is empty.
  "keeway/keeway-rkz": {
    src: "/models/keeway/keeway-rkz.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit:
      "Authentic 3D model of the Keeway RKZ 200, built from ALEKHLAS MOTORS reference photography.",
    hotspots: [],
  },

  // Keeway Superlight 200 — generated from ALEKHLAS MOTORS showroom reference
  // photography (image-to-3d), remeshed to ~80k triangles and optimized for the web
  // (meshopt geometry + 2K WebP PBR textures, ~2.2 MB). Shows the bike in its real matte-black
  // finish; paintMeshes is empty so the baked authentic materials are shown as-is.
  "keeway/keeway-superlight": {
    src: "/models/keeway/keeway-superlight.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit:
      "Authentic 3D model of the Keeway Superlight 200, built from ALEKHLAS MOTORS showroom reference photography.",
    hotspots: [
      {
        id: "front-light",
        position: [-0.92, 0.28, 0],
        title: { en: "Front Headlamp", ar: "الفانوس الأمامي" },
        detail: {
          en: "Round chrome-ringed headlamp.",
          ar: "فانوس أمامي دائري بإطار كروم.",
        },
        icon: "Lightbulb",
        image: "/products/keeway/keeway-superlight/gloss-black/front.webp",
      },
      {
        id: "rear-light",
        position: [0.92, 0.12, 0],
        title: { en: "Rear & Tail Lamp", ar: "المؤخرة والفانوس الخلفي" },
        detail: {
          en: "Rear fender, dual exhaust and round tail lamp.",
          ar: "رفرف خلفي، عادم مزدوج ومصباح خلفي دائري.",
        },
        icon: "Flame",
        image: "/products/keeway/keeway-superlight/gloss-black/exhaust.webp",
      },
      {
        id: "tank",
        position: [-0.3, 0.28, 0],
        // Rider's-eye framing: camera above/behind the tank looking forward and down over
        // the tank top toward the cockpit (tank fills the lower frame, gauge/bars beyond).
        camPos: [0.61, 1.9, 0],
        camTarget: [-0.45, 0.2, 0],
        title: { en: "Fuel Tank", ar: "خزان الوقود" },
        detail: {
          en: "Matte-black teardrop tank with the chrome 'Superlight' badge.",
          ar: "خزان دمعة أسود مطفي بشعار «Superlight» الكروم.",
        },
        icon: "Gauge",
        image: "/products/keeway/keeway-superlight/gloss-black/tank.webp",
      },
      {
        id: "engine-right",
        position: [-0.05, -0.18, 0.24],
        title: { en: "Engine (Right)", ar: "المحرك (يمين)" },
        detail: {
          en: "Air-cooled single — right side, chrome covers.",
          ar: "محرك أحادي مبرّد بالهواء — الجهة اليمنى بأغطية كروم.",
        },
        icon: "Cog",
        image: "/products/keeway/keeway-superlight/gloss-black/engine.webp",
      },
      {
        id: "engine-left",
        position: [-0.05, -0.18, -0.24],
        title: { en: "Engine (Left)", ar: "المحرك (شمال)" },
        detail: {
          en: "Air-cooled single — left side, Keeway casing.",
          ar: "محرك أحادي مبرّد بالهواء — الجهة اليسرى بغطاء Keeway.",
        },
        icon: "Cog",
        image: "/products/keeway/keeway-superlight/gloss-black/engine.webp",
      },
    ],
  },

  // Dayun D-MAX PRO 200 — generated from a clean studio reference photo (image-to-3d,
  // matte-black maxi-scooter), simplified to ~230k triangles and optimized for the web
  // (meshopt geometry + 2K WebP PBR textures, ~2.6 MB). Baked authentic materials are shown
  // as-is, so paintMeshes is empty and bakedMaterials is true (the viewer never recolours it).
  "dayun/dayun-dmax-pro-200": {
    src: "/models/dayun/dmax-pro-200.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit:
      "3D model of the Dayun D-MAX PRO 200, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },

  // Keeway Now 50 — generated from a clean studio reference photo (image-to-3d, yellow
  // retro scooter), simplified to ~235k triangles and optimized for the web (meshopt
  // geometry + 2K WebP PBR textures, ~2.5 MB). Baked authentic materials are shown as-is,
  // so paintMeshes is empty and bakedMaterials is true (the viewer never recolours it).
  "keeway/keeway-now-50": {
    src: "/models/keeway/keeway-now-50.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit:
      "3D model of the Keeway Now 50, built from a clean studio reference photo and optimized for the web.",
    hotspots: [],
  },

  // Keeway XDV — generated from a clean studio reference photo (image-to-3d, black/grey
  // adventure maxi-scooter), simplified to ~335k triangles and optimized for the web
  // (meshopt geometry + 2K WebP PBR textures, ~3.4 MB). Baked authentic materials are shown
  // as-is, so paintMeshes is empty and bakedMaterials is true.
  "keeway/keeway-xdv": {
    src: "/models/keeway/keeway-xdv.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit:
      "3D model of the Keeway XDV, built from a clean studio reference photo and optimized for the web.",
    hotspots: [],
  },

  // Dayun Apollo 200i — generated from a clean studio reference photo (image-to-3d,
  // black/white maxi-scooter), simplified to ~270k triangles and optimized for the web
  // (meshopt geometry + 2K WebP PBR textures, ~2.7 MB). Baked authentic materials are shown
  // as-is, so paintMeshes is empty and bakedMaterials is true.
  "dayun/dayun-apollo-200i": {
    src: "/models/dayun/dayun-apollo-200i.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit:
      "3D model of the Dayun Apollo 200i, built from a clean studio reference photo and optimized for the web.",
    hotspots: [],
  },

  // Dayun X-Road 200i — generated from a clean studio reference photo (image-to-3d, black
  // adventure maxi-scooter), simplified to ~235k triangles and optimized for the web
  // (meshopt geometry + 2K WebP PBR textures, ~2.6 MB). Baked authentic materials are shown
  // as-is, so paintMeshes is empty and bakedMaterials is true.
  "dayun/dayun-xroad-200i": {
    src: "/models/dayun/dayun-xroad-200i.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit:
      "3D model of the Dayun X-Road 200i, built from a clean studio reference photo and optimized for the web.",
    hotspots: [],
  },

  // --- Batch generated from ALEKHLAS MOTORS showroom reference photography
  // (background removed + isolated, image-to-3d), simplified and optimized for the web
  // (meshopt geometry + 2K WebP PBR textures). Baked authentic materials, no recolour. ---

  "benelli/benelli-vlm": {
    src: "/models/benelli/benelli-vlm.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Benelli VLM, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
  "benelli/benelli-vlr": {
    src: "/models/benelli/benelli-vlr.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Benelli VLR, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
  "haojiang/haojiang-nmax": {
    src: "/models/haojiang/haojiang-nmax.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Haojiang N-Max, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
  "dayun/dayun-gy3": {
    src: "/models/dayun/dayun-gy3.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Dayun GY3, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
  "keeway/keeway-voltaway": {
    src: "/models/keeway/keeway-voltaway.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Keeway Voltaway, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
  "dayun/dayun-edv-max": {
    src: "/models/dayun/dayun-edv-max.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Dayun EDV-Max, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
  "haojiang/haojiang-250tx": {
    src: "/models/haojiang/haojiang-250tx.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Haojiang 250-TX, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
  "haojiang/haojiang-z250": {
    src: "/models/haojiang/haojiang-z250.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Haojiang Z250, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
  "keeway/keeway-rkv": {
    src: "/models/keeway/keeway-rkv.glb",
    compression: ["meshopt"],
    paintMeshes: [],
    bakedMaterials: true,
    cameraDistance: 4.2,
    credit: "3D model of the Keeway RKV, built from ALEKHLAS MOTORS reference photography and optimized for the web.",
    hotspots: [],
  },
};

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
