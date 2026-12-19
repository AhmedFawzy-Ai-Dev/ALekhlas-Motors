import type { Model3DAsset } from "@/types";
import { authentic3dManifest, generic3dAsset } from "@/data/model3dManifest";

/**
 * Interactive 3D resolution.
 *
 * Order of precedence:
 *   1. An authentic, model-specific GLB registered in `authentic3dManifest` — always used.
 *   2. The generic demonstration model — ONLY when generic previews are enabled.
 *   3. Otherwise none → the UI keeps the static 2D poster / gallery (no 3D affordance).
 *
 * Generic demonstration previews are DISABLED IN PRODUCTION BY DEFAULT. They turn on only
 * when `NEXT_PUBLIC_ENABLE_GENERIC_3D === "true"`. In local development they are enabled by
 * default so the feature can be built and reviewed. An authentic GLB is always shown
 * regardless of this flag (it is a real product model, not a demonstration placeholder).
 */
export const GENERIC_3D_ENABLED: boolean =
  process.env.NEXT_PUBLIC_ENABLE_GENERIC_3D === "true" ||
  (process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_ENABLE_GENERIC_3D !== "false");

export type Resolved3D =
  | { kind: "authentic"; asset: Model3DAsset }
  | { kind: "generic"; asset: Model3DAsset }
  | { kind: "none" };

function key(brandId: string, modelSlug: string): string {
  return `${brandId}/${modelSlug}`;
}

/** Resolve the 3D asset for a model, honouring authentic-over-generic and the prod gate. */
export function resolveModel3D(brandId: string, modelSlug: string): Resolved3D {
  const authentic = authentic3dManifest[key(brandId, modelSlug)];
  if (authentic) return { kind: "authentic", asset: authentic };
  if (GENERIC_3D_ENABLED && generic3dAsset.src) {
    return { kind: "generic", asset: generic3dAsset };
  }
  return { kind: "none" };
}

/** Whether a model should expose an "Explore in 3D" affordance at all. */
export function has3DExperience(brandId: string, modelSlug: string): boolean {
  return resolveModel3D(brandId, modelSlug).kind !== "none";
}
