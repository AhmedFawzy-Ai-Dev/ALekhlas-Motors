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
export const productManifest: Record<string, ModelAssetEntry> = {};
