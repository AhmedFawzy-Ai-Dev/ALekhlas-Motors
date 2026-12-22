"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { resolveProductImage } from "@/lib/assets";
import { pickFromIndex, type UploadsIndex, UPLOADS_INDEX_URL } from "@/lib/uploads";
import { StudioPlaceholder } from "@/components/cinematic/StudioPlaceholder";

/**
 * Single entry point for all product imagery.
 *
 * Server render resolves an authentic photo from the build-time asset manifest,
 * or the branded studio placeholder. On the client it additionally merges the
 * runtime uploads index (photos added via the admin dashboard), so freshly
 * uploaded photos appear on the static site immediately — with a graceful fade
 * and a placeholder fallback if the file fails to load. A wrong photo is never
 * shown: only explicitly uploaded/registered assets resolve to a photo.
 */

// Module-level shared fetch so many <ProductImage> on a page share one request.
let indexPromise: Promise<UploadsIndex> | null = null;
function loadUploadsIndex(): Promise<UploadsIndex> {
  if (!indexPromise) {
    indexPromise = fetch(UPLOADS_INDEX_URL, { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<UploadsIndex>) : {}))
      .catch(() => ({}));
  }
  return indexPromise;
}

/** Let the admin dashboard force a refresh after an upload. */
export function invalidateUploadsIndex() {
  indexPromise = null;
}

export function ProductImage({
  brandId,
  modelSlug,
  colorId,
  angleId,
  alt,
  placeholderLabel,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority,
  className,
  imageClassName,
  compact,
}: {
  brandId: string;
  modelSlug: string;
  colorId?: string;
  angleId?: string;
  alt: string;
  placeholderLabel?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  compact?: boolean;
}) {
  const resolved = resolveProductImage({ brandId, modelSlug, colorId, angleId });
  const initial = resolved.kind === "photo" ? resolved.src : null;

  const [src, setSrc] = useState<string | null>(initial);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(Boolean(initial));

  useEffect(() => {
    let active = true;
    loadUploadsIndex().then((index) => {
      if (!active) return;
      const hit = pickFromIndex(index, brandId, modelSlug, colorId, angleId);
      if (hit && hit !== src) {
        setSrc(hit);
        setFailed(false);
        setLoaded(false);
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandId, modelSlug, colorId, angleId]);

  const showPhoto = src && !failed;
  // Admin-uploaded photos are background-free cut-outs (served from /api/…): show the whole bike
  // standing on the stage floor — contained and anchored to the bottom so the showroom backdrop
  // reads behind and beside it. Build-time studio photos keep their full-frame cover crop.
  const isUpload = Boolean(src && (src.startsWith("/api/") || /^https?:\/\//.test(src)));
  const grounded = isUpload && !compact;

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      {showPhoto ? (
        <Image
          key={src}
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={isUpload}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "bike-card-img transition-opacity duration-500",
            // Grounded cut-outs: contain + anchor to the floor, and leave breathing room around
            // the bike (scale down from its base) so it isn't zoomed in tight — the showroom
            // reads around it.
            grounded ? "scale-[0.82] object-contain object-bottom origin-bottom" : "object-cover",
            loaded ? "opacity-100" : "opacity-0",
            imageClassName,
          )}
        />
      ) : (
        <StudioPlaceholder label={placeholderLabel} compact={compact} className="bike-card-img" />
      )}
    </div>
  );
}
