"use client";

import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

/** Built-in fallback backdrop (used until the admin uploads a custom one). */
export const DEFAULT_SHOWROOM_BACKDROP = "/showroom/stage.webp";

/**
 * Showroom backdrop shown behind every product — its 2D photo and its interactive 3D model —
 * so the motorcycle reads as if it is standing inside the ALEKHLAS MOTORS showroom hall.
 *
 * The image is admin-editable: it comes from the live site settings (`showroomBackdrop`,
 * changed from the dashboard), falling back to the built-in default. `src` can still be passed
 * to force a specific image.
 *
 * Purely decorative (aria-hidden, pointer-events-none). Drop it as the FIRST child of a
 * `relative overflow-hidden` stage container; the real content (photo / transparent WebGL
 * canvas) renders on top, and shows this through wherever it is transparent.
 */
export function ProductStageBackdrop({ src }: { src?: string }) {
  const { showroomBackdrop } = useSiteSettings();
  const image = src || showroomBackdrop || DEFAULT_SHOWROOM_BACKDROP;
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${image}')` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30"
      />
    </>
  );
}
