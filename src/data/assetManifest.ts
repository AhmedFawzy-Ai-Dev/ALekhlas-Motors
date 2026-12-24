/**
 * Product asset manifest — the single registry of AUTHENTIC product media.
 *
 * Empty `images` means "no authentic photo yet → branded studio placeholder".
 * To publish real photos for a model WITHOUT touching any UI component:
 *   1. Drop files under public/products/<brandId>/<modelSlug>/<colorId>/<angleId>.webp
 *   2. Add their paths here (or let the future admin dashboard write this file).
 *
 * Keys use `${brandId}/${modelSlug}`; image keys use
 * `${brandId}/${modelSlug}/${colorId}/${angleId}` and map to a /public path.
 */

export interface ModelAssetEntry {
  defaultColor: string;
  defaultAngle: string;
  /** map of "<brand>/<model>/<color>/<angle>" -> public path */
  images: Record<string, string>;
  /** optional 360 frame sequences keyed by colorId */
  sequences?: Record<string, string[]>;
  /** optional walkaround video public path */
  video?: string;
}

/**
 * Seeded empty: the showroom ships looking premium using cinematic backdrops +
 * branded studio placeholders until the dealership supplies authentic photography.
 * Example (commented) shows the exact shape to fill in later:
 *
 * "haojiang/haojiang-z250": {
 *   defaultColor: "navy",
 *   defaultAngle: "front",
 *   images: {
 *     "haojiang/haojiang-z250/navy/front": "/products/haojiang/haojiang-z250/navy/front.webp",
 *     "haojiang/haojiang-z250/navy/side":  "/products/haojiang/haojiang-z250/navy/side.webp",
 *   },
 *   sequences: { navy: ["/products/haojiang/haojiang-z250/360/01.webp", ...] },
 *   video: "/products/haojiang/haojiang-z250/video.mp4",
 * },
 */
export const productManifest: Record<string, ModelAssetEntry> = {
  // Morbidelli NZ250 — official studio side profile (Sky Blue), white-background
  // catalog photography shown full-frame (object-cover).
  "morbidelli/morbidelli-nz250": {
    defaultColor: "sky-blue",
    defaultAngle: "side",
    images: {
      "morbidelli/morbidelli-nz250/sky-blue/side": "/products/morbidelli/morbidelli-nz250/sky-blue/side.webp",
    },
  },

  // Keeway Superlight 200 — authentic official studio photography (matte black),
  // showing the real chrome, badges, engine and exhaust detail. Angle ids match the
  // model's custom angle list in motorcycles.ts.
  "keeway/keeway-superlight": {
    defaultColor: "gloss-black",
    defaultAngle: "side",
    images: {
      "keeway/keeway-superlight/gloss-black/side": "/products/keeway/keeway-superlight/gloss-black/side.webp",
      "keeway/keeway-superlight/gloss-black/front": "/products/keeway/keeway-superlight/gloss-black/front.webp",
      "keeway/keeway-superlight/gloss-black/tank": "/products/keeway/keeway-superlight/gloss-black/tank.webp",
      "keeway/keeway-superlight/gloss-black/engine": "/products/keeway/keeway-superlight/gloss-black/engine.webp",
      "keeway/keeway-superlight/gloss-black/exhaust": "/products/keeway/keeway-superlight/gloss-black/exhaust.webp",
      "keeway/keeway-superlight/gloss-black/seat": "/products/keeway/keeway-superlight/gloss-black/seat.webp",
      "keeway/keeway-superlight/gloss-black/wheel": "/products/keeway/keeway-superlight/gloss-black/wheel.webp",
    },
  },

  // Dayun D-MAX PRO 200 — clean white-background studio photo of the maxi-scooter
  // (matte black), shown full-frame (object-cover).
  "dayun/dayun-dmax-pro-200": {
    defaultColor: "matte-black",
    defaultAngle: "side",
    images: {
      "dayun/dayun-dmax-pro-200/matte-black/side": "/products/dayun/dayun-dmax-pro-200/matte-black/side.webp",
    },
  },

  // Keeway Now 50 — clean white-background studio side profile (yellow), shown full-frame.
  "keeway/keeway-now-50": {
    defaultColor: "sun-yellow",
    defaultAngle: "side",
    images: {
      "keeway/keeway-now-50/sun-yellow/side": "/products/keeway/keeway-now-50/sun-yellow/side.webp",
    },
  },

  // Keeway XDV — clean white-background studio side profile (matte black), shown full-frame.
  "keeway/keeway-xdv": {
    defaultColor: "matte-black",
    defaultAngle: "side",
    images: {
      "keeway/keeway-xdv/matte-black/side": "/products/keeway/keeway-xdv/matte-black/side.webp",
    },
  },

  // Dayun Apollo 200i — clean white-background studio side profile (matte black), shown full-frame.
  "dayun/dayun-apollo-200i": {
    defaultColor: "matte-black",
    defaultAngle: "side",
    images: {
      "dayun/dayun-apollo-200i/matte-black/side": "/products/dayun/dayun-apollo-200i/matte-black/side.webp",
    },
  },

  // Dayun X-Road 200i — clean white-background studio 3/4 (matte black), letterboxed to
  // landscape and shown full-frame.
  "dayun/dayun-xroad-200i": {
    defaultColor: "matte-black",
    defaultAngle: "side",
    images: {
      "dayun/dayun-xroad-200i/matte-black/side": "/products/dayun/dayun-xroad-200i/matte-black/side.webp",
    },
  },

  // --- Batch from ALEKHLAS MOTORS showroom reference photography (background removed,
  // isolated on white, letterboxed to landscape and shown full-frame). ---

  "benelli/benelli-vlm": {
    defaultColor: "matte-black",
    defaultAngle: "side",
    images: {
      "benelli/benelli-vlm/matte-black/side": "/products/benelli/benelli-vlm/matte-black/side.webp",
    },
  },
  "benelli/benelli-vlr": {
    defaultColor: "red",
    defaultAngle: "side",
    images: {
      "benelli/benelli-vlr/red/side": "/products/benelli/benelli-vlr/red/side.webp",
    },
  },
  "haojiang/haojiang-nmax": {
    defaultColor: "red",
    defaultAngle: "side",
    images: {
      "haojiang/haojiang-nmax/red/side": "/products/haojiang/haojiang-nmax/red/side.webp",
    },
  },
  "dayun/dayun-gy3": {
    defaultColor: "pearl-white",
    defaultAngle: "side",
    images: {
      "dayun/dayun-gy3/pearl-white/side": "/products/dayun/dayun-gy3/pearl-white/side.webp",
    },
  },
  "keeway/keeway-voltaway": {
    defaultColor: "red",
    defaultAngle: "side",
    images: {
      "keeway/keeway-voltaway/red/side": "/products/keeway/keeway-voltaway/red/side.webp",
    },
  },
  "dayun/dayun-edv-max": {
    defaultColor: "pearl-white",
    defaultAngle: "side",
    images: {
      "dayun/dayun-edv-max/pearl-white/side": "/products/dayun/dayun-edv-max/pearl-white/side.webp",
    },
  },
  "haojiang/haojiang-250tx": {
    defaultColor: "slate-grey",
    defaultAngle: "side",
    images: {
      "haojiang/haojiang-250tx/slate-grey/side": "/products/haojiang/haojiang-250tx/slate-grey/side.webp",
    },
  },
  "haojiang/haojiang-z250": {
    defaultColor: "red",
    defaultAngle: "side",
    images: {
      "haojiang/haojiang-z250/red/side": "/products/haojiang/haojiang-z250/red/side.webp",
    },
  },
  "keeway/keeway-rkv": {
    defaultColor: "matte-black",
    defaultAngle: "side",
    images: {
      "keeway/keeway-rkv/matte-black/side": "/products/keeway/keeway-rkv/matte-black/side.webp",
    },
  },
};
