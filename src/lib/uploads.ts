/**
 * Shared (client-safe) helpers for the product-image upload system.
 *
 * Authentic product photos uploaded via the admin dashboard are written under
 * /public following the asset convention, and recorded in a small index served
 * at `UPLOADS_INDEX_URL`. The client `ProductImage` merges that index at runtime,
 * so uploads appear on the static site immediately — no rebuild — while a wrong
 * photo is still never shown (only explicit uploads resolve to a photo).
 *
 * This module must stay free of Node APIs so it can be imported from client code.
 * Filesystem writes live in `uploads.server.ts`.
 */

/**
 * URL of the uploads index. Served by a dynamic API route (not a static file),
 * because `next start` does not serve files created after the server booted.
 */
export const UPLOADS_INDEX_URL = "/api/admin/uploads";

/** Base route that streams uploaded media from disk (works for post-boot files). */
export const MEDIA_ROUTE = "/api/media";

/** Map of "<brand>/<model>/<color>/<angle>" -> public image path. */
export type UploadsIndex = Record<string, string>;

/** Canonical key for a single product image. */
export function uploadKey(
  brandId: string,
  modelSlug: string,
  colorId: string,
  angleId: string,
): string {
  return `${brandId}/${modelSlug}/${colorId}/${angleId}`;
}

/** Accepted upload MIME types mapped to the extension stored on disk. */
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/avif": "avif",
};

/** All extensions the system may have written for one image slot. */
export const KNOWN_IMAGE_EXTS = ["webp", "jpg", "jpeg", "png", "avif"] as const;

/** Maximum accepted upload size (bytes). */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

/* ------------------------------------------------------------------ */
/* Authentic interactive 3D models (one GLB per model)                */
/* ------------------------------------------------------------------ */

/** URL of the runtime 3D-model index (dynamic route; serves post-boot files). */
export const MODELS_INDEX_URL = "/api/admin/models";

/** Map of "<brand>/<model>" -> served GLB URL. */
export type ModelsIndex = Record<string, string>;

/** Canonical key for a model's authentic 3D asset. */
export function modelKey(brandId: string, modelSlug: string): string {
  return `${brandId}/${modelSlug}`;
}

/**
 * Accepted 3D MIME types. GLB is frequently sent as application/octet-stream or
 * with an empty type, so the upload route also verifies the glTF magic bytes.
 */
export const ALLOWED_MODEL_TYPES: Record<string, string> = {
  "model/gltf-binary": "glb",
  "application/octet-stream": "glb",
  "": "glb",
};

/** Maximum accepted GLB size (bytes). */
export const MAX_MODEL_BYTES = 50 * 1024 * 1024; // 50 MB

/**
 * Pick the best uploaded image for a query from an index, mirroring the
 * server resolver's fallbacks: exact color+angle → any angle of that color →
 * any image registered for the model. Returns null when nothing matches.
 */
export function pickFromIndex(
  index: UploadsIndex,
  brandId: string,
  modelSlug: string,
  colorId?: string,
  angleId?: string,
): string | null {
  if (colorId && angleId) {
    const exact = index[uploadKey(brandId, modelSlug, colorId, angleId)];
    if (exact) return exact;
  }
  const modelPrefix = `${brandId}/${modelSlug}/`;
  if (colorId) {
    const colorPrefix = `${brandId}/${modelSlug}/${colorId}/`;
    for (const [k, v] of Object.entries(index)) {
      if (k.startsWith(colorPrefix)) return v;
    }
  }
  for (const [k, v] of Object.entries(index)) {
    if (k.startsWith(modelPrefix)) return v;
  }
  return null;
}
