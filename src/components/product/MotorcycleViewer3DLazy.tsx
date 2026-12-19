"use client";

import dynamic from "next/dynamic";
import type { Locale, ColorOption } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import type { Resolved3D } from "@/lib/model3d";
import { Icon } from "@/components/ui/Icon";
import { Viewer3DErrorBoundary } from "./viewer3d/Viewer3DErrorBoundary";

/**
 * Client-only lazy boundary for the interactive 3D viewer. The entire React Three Fiber
 * / Three.js / Drei stack lives behind this dynamic import with `ssr: false`, so it is
 * code-split into its own chunk and only fetched when the user chooses "Explore in 3D".
 * The initial page bundle, SSR output and Lighthouse load path are unaffected.
 */
const MotorcycleViewer3D = dynamic(() => import("./viewer3d/MotorcycleViewer3D"), {
  ssr: false,
  loading: () => <LoadingState />,
});

function LoadingState({ label }: { label?: string }) {
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-gutter-sm rounded-md border border-outline-variant bg-surface-container">
      <Icon name="Loader" className="h-7 w-7 animate-spin text-primary" />
      {label ? <span className="font-label text-label-sm text-on-surface-variant">{label}</span> : null}
    </div>
  );
}

export function MotorcycleViewer3DLazy({
  resolved,
  colors,
  locale,
  dict,
  onExit,
}: {
  resolved: Resolved3D;
  colors: ColorOption[];
  locale: Locale;
  dict: Dictionary;
  onExit: () => void;
}) {
  if (resolved.kind === "none") return null;

  const fallback = (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-gutter-sm rounded-md border border-outline-variant bg-surface-container p-gutter-lg text-center">
      <Icon name="TriangleAlert" className="h-7 w-7 text-on-surface-variant" />
      <span className="font-label text-label-sm text-on-surface-variant">{dict.details.load3dFailed}</span>
      <button
        type="button"
        onClick={onExit}
        className="rounded border border-outline-variant px-3 py-1.5 font-label text-label-sm text-on-surface hover:border-primary"
      >
        {dict.details.exit3d}
      </button>
    </div>
  );

  return (
    <Viewer3DErrorBoundary fallback={fallback}>
      <MotorcycleViewer3D resolved={resolved} colors={colors} locale={locale} dict={dict} onExit={onExit} />
    </Viewer3DErrorBoundary>
  );
}
