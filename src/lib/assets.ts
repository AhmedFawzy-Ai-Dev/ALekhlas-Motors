import { productManifest } from "@/data/assetManifest";

/**
 * ALEKHLAS MOTORS reusable product-asset system.
 *
 * Convention (all paths under /public):
 *   products/<brandId>/<modelSlug>/<colorId>/<angleId>.<ext>
 *   products/<brandId>/<modelSlug>/360/<frame>.<ext>      (optional 360 sequence)
 *   products/<brandId>/<modelSlug>/video.mp4              (optional walkaround video)
 *   products/<brandId>/<modelSlug>/components/<id>.<ext>  (optional component close-ups)
 *
 * UI components NEVER hardcode a path. They ask this resolver for an image; if no
 * authentic photo is registered in the manifest, the resolver reports "placeholder"
 * and the UI renders a branded studio placeholder instead. Dropping real photos in
 * and registering them in `assetManifest.ts` (or, later, via the admin dashboard)
 * makes them appear automatically with no component changes — and a wrong photo is
 * never shown for a model because only explicitly-registered assets resolve to photos.
 */

export interface ProductImageQuery {
  brandId: string;
  modelSlug: string;
  colorId?: string;
  angleId?: string;
}

export type ResolvedImage =
  | { kind: "photo"; src: string }
  | { kind: "placeholder" };

function manifestKey(brandId: string, modelSlug: string, colorId: string, angleId: string): string {
  return `${brandId}/${modelSlug}/${colorId}/${angleId}`;
}

/** Resolve a single product image, falling back to a branded placeholder. */
export function resolveProductImage(q: ProductImageQuery): ResolvedImage {
  const model = productManifest[`${q.brandId}/${q.modelSlug}`];
  if (!model) return { kind: "placeholder" };

  const color = q.colorId ?? model.defaultColor;
  const angle = q.angleId ?? model.defaultAngle;

  const exact = model.images[manifestKey(q.brandId, q.modelSlug, color, angle)];
  if (exact) return { kind: "photo", src: exact };

  // fall back to the model's default color at the requested angle
  const defaultColorKey = manifestKey(q.brandId, q.modelSlug, model.defaultColor, angle);
  if (model.images[defaultColorKey]) {
    return { kind: "photo", src: model.images[defaultColorKey] };
  }
  return { kind: "placeholder" };
}

/** Whether a model has a registered 360 frame sequence. */
export function get360Sequence(brandId: string, modelSlug: string, colorId?: string): string[] | null {
  const model = productManifest[`${brandId}/${modelSlug}`];
  if (!model?.sequences) return null;
  const color = colorId ?? model.defaultColor;
  return model.sequences[color] ?? model.sequences[model.defaultColor] ?? null;
}

/** Whether a model has a registered walkaround video. */
export function getWalkaroundVideo(brandId: string, modelSlug: string): string | null {
  const model = productManifest[`${brandId}/${modelSlug}`];
  return model?.video ?? null;
}

/** Cinematic/ambiance background photography (always-available licensed stock). */
export const cinematicBackgrounds = {
  heroShowroom: "/images/cinematic/hero-showroom.jpg",
  showroomInterior: "/images/cinematic/showroom-interior.jpg",
  architectural: "/images/cinematic/architectural.jpg",
  workshop: "/images/cinematic/workshop.jpg",
  openRoad: "/images/cinematic/open-road.jpg",
  financing: "/images/cinematic/financing.jpg",
  branch: "/images/cinematic/branch.jpg",
} as const;

export type CinematicBackgroundKey = keyof typeof cinematicBackgrounds;
