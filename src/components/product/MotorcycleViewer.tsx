"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale, Motorcycle, Model3DAsset } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { lt } from "@/lib/localize";
import { get360Sequence, getWalkaroundVideo } from "@/lib/assets";
import { resolveModel3D, type Resolved3D } from "@/lib/model3d";
import { MODELS_INDEX_URL, modelKey } from "@/lib/uploads";
import { detectWebGL } from "@/lib/device3d";
import { ProductImage } from "./ProductImage";
import { MotorcycleViewer3DLazy } from "./MotorcycleViewer3DLazy";
import { StatusBadge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";

type Mode = "gallery" | "360";

export function MotorcycleViewer({
  m,
  locale,
  dict,
}: {
  m: Motorcycle;
  locale: Locale;
  dict: Dictionary;
}) {
  const reduce = useReducedMotion();
  const [colorId, setColorId] = useState(m.colors[0]?.id);
  const [angleId, setAngleId] = useState(m.angles[0]?.id ?? "front");
  const [zoom, setZoom] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("gallery");
  const [mode3d, setMode3d] = useState(false);
  const [webgl, setWebgl] = useState(false);
  // Once the visitor picks a 2D photo or exits 3D, stop auto-opening the 3D view.
  const viewPicked = useRef(false);

  const [uploadedModel, setUploadedModel] = useState<Model3DAsset | null>(null);

  // Merge any admin-uploaded authentic GLB at runtime (served via API, like images).
  // An uploaded model is authentic → it always wins over the generic demonstration asset.
  useEffect(() => {
    let cancelled = false;
    fetch(`${MODELS_INDEX_URL}?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, string>>) : ({} as Record<string, string>)))
      .then((idx) => {
        if (cancelled) return;
        const src = idx?.[modelKey(m.brandId, m.slug)];
        setUploadedModel(
          typeof src === "string" && src
            ? {
                src,
                paintMeshes: [],
                bakedMaterials: true,
                cameraDistance: 4.2,
                hotspots: [],
                credit: "Authentic 3D model supplied by ALEKHLAS MOTORS.",
              }
            : null,
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [m.brandId, m.slug]);

  const resolved3d = useMemo<Resolved3D>(
    () => (uploadedModel ? { kind: "authentic", asset: uploadedModel } : resolveModel3D(m.brandId, m.slug)),
    [m.brandId, m.slug, uploadedModel],
  );

  // WebGL is feature-detected after mount, and ONLY when a 3D asset actually exists for this
  // model — so production pages with no 3D (the default) never create a probe WebGL context.
  // This keeps SSR output and first paint identical; the 3D affordance is pure progressive
  // enhancement that appears only on capable devices.
  useEffect(() => {
    if (resolved3d.kind === "none") return;
    setWebgl(detectWebGL());
  }, [resolved3d.kind]);

  const can3d = webgl && resolved3d.kind !== "none";

  // Show the interactive 3D model first when it is available — no click required — unless
  // the visitor has already chosen a 2D photo or exited the 3D view.
  useEffect(() => {
    if (can3d && !viewPicked.current) setMode3d(true);
  }, [can3d]);

  const sequence = useMemo(() => get360Sequence(m.brandId, m.slug, colorId), [m.brandId, m.slug, colorId]);
  const video = useMemo(() => getWalkaroundVideo(m.brandId, m.slug), [m.brandId, m.slug]);
  const activeColor = m.colors.find((c) => c.id === colorId);
  const accent = activeColor?.hex && activeColor.hex !== "#FFFFFF" ? activeColor.hex : "#009FE3";
  const hotspot = m.hotspots.find((h) => h.id === activeHotspot);

  // The interactive 3D model is shown first when available (no click required); the photo
  // thumbnails below switch the main viewport to a 2D detail shot, and the 3D viewer carries
  // its own colour, hotspot and tool controls, returning here via onExit.
  const show3d = mode3d && resolved3d.kind !== "none";

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Main viewport */}
      {show3d ? (
        <MotorcycleViewer3DLazy
          resolved={resolved3d}
          colors={m.colors}
          locale={locale}
          dict={dict}
          onExit={() => {
            viewPicked.current = true;
            setMode3d(false);
          }}
        />
      ) : (
      <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-outline-variant bg-surface-container">
        <div className={cn("h-full w-full transition-transform duration-surface-enter ease-surface-enter", zoom && "scale-125")}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${colorId}-${angleId}-${mode}`}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full w-full"
            >
              <ProductImage
                brandId={m.brandId}
                modelSlug={m.slug}
                colorId={colorId}
                angleId={angleId}
                alt={`${m.name} — ${lt(m.angles.find((a) => a.id === angleId)?.label ?? { en: "", ar: "" }, locale)}`}
                placeholderLabel={dict.details.photoPending}
                sizes="(max-width: 1024px) 100vw, 58vw"
                priority
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <StatusBadge status={m.status} dict={dict} className="absolute top-4 ltr:left-4 rtl:right-4" />

        {/* Explore in 3D (progressive enhancement; hidden in prod unless an authentic
            GLB is registered or generic demo previews are explicitly enabled) */}
        {can3d && (
          <button
            type="button"
            onClick={() => {
              viewPicked.current = true;
              setMode3d(true);
            }}
            className="absolute left-1/2 top-4 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-primary bg-primary/95 px-4 py-2 font-label text-label-md text-on-primary shadow-md backdrop-blur-sm transition-transform duration-state-change hover:scale-105"
          >
            <Icon name="Box" className="h-4 w-4" />
            {dict.details.explore3d}
          </button>
        )}

        {/* Interactive hotspots (gallery mode only) */}
        {mode === "gallery" &&
          m.hotspots.map((h) => (
            <button
              key={h.id}
              type="button"
              aria-label={lt(h.title, locale)}
              aria-pressed={activeHotspot === h.id}
              onClick={() => setActiveHotspot((cur) => (cur === h.id ? null : h.id))}
              style={{ top: `${h.y}%`, left: `${h.x}%` }}
              className={cn(
                "absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-pure-white shadow-md transition-transform duration-state-change hover:scale-110",
                activeHotspot === h.id ? "bg-ice-blue" : "bg-accent",
              )}
            >
              <span className="h-2 w-2 rounded-full bg-pure-white motion-safe:animate-ping" />
              <span className="absolute h-2 w-2 rounded-full bg-pure-white" />
            </button>
          ))}

        {/* Info pill */}
        <div className="absolute bottom-4 ltr:left-4 rtl:right-4 max-w-[70%] rounded bg-midnight-navy/90 px-3 py-1.5 font-body text-body-sm text-on-dark-surface backdrop-blur-sm">
          {hotspot ? (
            <span>
              <strong className="text-ice-blue">{lt(hotspot.title, locale)}:</strong> {lt(hotspot.detail, locale)}
            </span>
          ) : (
            dict.details.hotspotHint
          )}
        </div>

        {/* Zoom toggle */}
        <button
          type="button"
          onClick={() => setZoom((z) => !z)}
          aria-pressed={zoom}
          className="absolute bottom-4 ltr:right-4 rtl:left-4 inline-flex items-center gap-1.5 rounded border border-outline-variant bg-surface-container px-3 py-1.5 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:border-primary"
        >
          <Icon name={zoom ? "ZoomOut" : "ZoomIn"} className="h-4 w-4" />
          {dict.details.zoom}
        </button>

        {/* Mode toggles */}
        {(sequence || video) && (
          <div className="absolute top-4 ltr:right-4 rtl:left-4 flex gap-gutter-xs">
            <button
              type="button"
              onClick={() => setMode("gallery")}
              className={cn(
                "rounded border px-2.5 py-1 font-label text-label-sm transition-colors",
                mode === "gallery" ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-container text-on-surface-variant",
              )}
            >
              {dict.details.gallery}
            </button>
            {sequence && (
              <button
                type="button"
                onClick={() => setMode("360")}
                className={cn(
                  "inline-flex items-center gap-1 rounded border px-2.5 py-1 font-label text-label-sm transition-colors",
                  mode === "360" ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-container text-on-surface-variant",
                )}
              >
                <Icon name="RotateCw" className="h-3.5 w-3.5" />
                {dict.details.view360}
              </button>
            )}
          </div>
        )}
      </div>
      )}

      {/* Photo thumbnails — click to show that detail shot */}
      <div className="grid grid-cols-4 gap-gutter-md">
        {m.angles.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              viewPicked.current = true;
              setAngleId(a.id);
              setMode("gallery");
              setMode3d(false);
            }}
            aria-pressed={!show3d && angleId === a.id && mode === "gallery"}
            aria-label={lt(a.label, locale)}
            className={cn(
              "relative aspect-[4/3] overflow-hidden rounded border bg-surface-container transition-colors",
              !show3d && angleId === a.id && mode === "gallery" ? "border-2 border-primary" : "border-outline-variant hover:border-primary",
            )}
          >
            <ProductImage
              brandId={m.brandId}
              modelSlug={m.slug}
              colorId={colorId}
              angleId={a.id}
              alt={lt(a.label, locale)}
              placeholderLabel=""
              compact
              sizes="140px"
            />
          </button>
        ))}
      </div>

      {/* Color configurator */}
      <ColorConfigurator m={m} locale={locale} dict={dict} colorId={colorId} onSelect={setColorId} accent={accent} />
    </div>
  );
}

function ColorConfigurator({
  m,
  locale,
  dict,
  colorId,
  onSelect,
  accent,
}: {
  m: Motorcycle;
  locale: Locale;
  dict: Dictionary;
  colorId?: string;
  onSelect: (id: string) => void;
  accent: string;
}) {
  const active = m.colors.find((c) => c.id === colorId);
  return (
    <div className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-gutter-md">
      <span className="font-label text-label-md text-on-surface">
        {dict.details.color}: <span className="font-normal text-on-surface-variant">{active ? lt(active.name, locale) : ""}</span>
      </span>
      <div className="flex items-center gap-gutter-sm">
        {m.colors.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-label={lt(c.name, locale)}
            aria-pressed={c.id === colorId}
            onClick={() => onSelect(c.id)}
            className={cn(
              "h-8 w-8 rounded-full transition-transform duration-state-change hover:scale-110",
              c.border && "border border-outline-variant",
              c.id === colorId && "ring-2 ring-offset-2 ring-primary",
            )}
            style={{ backgroundColor: c.hex }}
          />
        ))}
        <span
          aria-hidden
          className="ml-2 inline-flex h-2 w-16 rounded-full"
          style={{ background: `linear-gradient(90deg, transparent, ${accent})` }}
        />
      </div>
    </div>
  );
}
