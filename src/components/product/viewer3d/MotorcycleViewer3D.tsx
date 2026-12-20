"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  PerspectiveCamera,
} from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Locale, Model3DAsset } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import type { Resolved3D } from "@/lib/model3d";
import type { ColorOption } from "@/types";
import { getRenderProfile } from "@/lib/device3d";
import { cn } from "@/lib/cn";
import { lt } from "@/lib/localize";
import { Icon, type IconName } from "@/components/ui/Icon";
import { GLBModel } from "./GLBModel";

export default function MotorcycleViewer3D({
  resolved,
  colors,
  locale,
  dict,
  onExit,
}: {
  resolved: Extract<Resolved3D, { kind: "authentic" | "generic" }>;
  colors: ColorOption[];
  locale: Locale;
  dict: Dictionary;
  onExit: () => void;
}) {
  const asset: Model3DAsset = resolved.asset;
  const isDemo = resolved.kind === "generic";
  const reduce = useReducedMotion();
  const profile = useMemo(() => getRenderProfile(), []);

  const [colorId, setColorId] = useState(colors[0]?.id);
  const [explode, setExplode] = useState(false);
  const [autoRotate, setAutoRotate] = useState(profile.autoRotate && !reduce);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [inView, setInView] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const activeColor = colors.find((c) => c.id === colorId);
  const paint = activeColor?.hex && activeColor.hex !== "#FFFFFF" ? activeColor.hex : "#1b2a4a";
  const hotspot = asset.hotspots?.find((h) => h.id === activeHotspot);
  const dist = asset.cameraDistance ?? 4.2;

  // Pause all rendering while the viewer is scrolled out of the viewport.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const resetView = useCallback(() => {
    controlsRef.current?.reset();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[4/3] overflow-hidden rounded-md border border-outline-variant bg-gradient-to-b from-surface-container to-surface"
    >
      <Canvas
        shadows={profile.shadows}
        dpr={profile.dpr}
        frameloop={inView ? "always" : "never"}
        gl={{ antialias: profile.antialias, powerPreference: "high-performance", alpha: true }}
        camera={{ position: [dist * 0.8, dist * 0.45, dist], fov: 35 }}
      >
        <PerspectiveCamera makeDefault position={[dist * 0.8, dist * 0.45, dist]} fov={35} />

        {/* Premium studio lighting — generated on-GPU, no external HDR download. */}
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={1.1}
          castShadow={profile.shadows}
          shadow-mapSize={profile.tier === "high" ? 1024 : 512}
          shadow-bias={-0.0001}
        />
        <Environment resolution={profile.envResolution} frames={1}>
          <Lightformer form="rect" intensity={2} position={[0, 3, 2]} scale={[7, 3, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={1.1} position={[-4, 1, -2]} scale={[4, 5, 1]} color="#bcd4ff" />
          <Lightformer form="rect" intensity={1.1} position={[4, 1, -2]} scale={[4, 5, 1]} color="#ffe6c2" />
          <Lightformer form="ring" intensity={1.4} position={[0, 4, -3]} scale={3} color="#ffffff" />
        </Environment>

        <Suspense fallback={null}>
          <GLBModel asset={asset} color={paint} explodeTarget={explode ? 1 : 0} />

          {/* Interactive component hotspots — anchored to model-space points, fixed screen
              size so they are easy to click. Clicking one pins a label card beside it and
              stops auto-rotation so the dot holds still and the text is readable. */}
          {asset.hotspots?.map((h) => {
            const active = activeHotspot === h.id;
            return (
              <Html
                key={h.id}
                position={h.position}
                center
                occlude
                zIndexRange={[30, 0]}
                className="pointer-events-none"
              >
                <div className="relative">
                  <button
                    type="button"
                    aria-label={lt(h.title, locale)}
                    aria-pressed={active}
                    onClick={() => {
                      setActiveHotspot((cur) => (cur === h.id ? null : h.id));
                      setAutoRotate(false);
                    }}
                    className={cn(
                      "pointer-events-auto flex h-5 w-5 items-center justify-center rounded-full border-2 border-pure-white shadow-lg transition-transform hover:scale-150",
                      active ? "scale-150 bg-ice-blue" : "bg-accent",
                    )}
                  >
                    <span className="h-1 w-1 rounded-full bg-pure-white motion-safe:animate-ping" />
                  </button>
                  {active && (
                    <div className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 w-48 -translate-x-1/2 overflow-hidden rounded-md border border-ice-blue/40 bg-midnight-navy/95 shadow-xl backdrop-blur-sm">
                      {h.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={h.image} alt={lt(h.title, locale)} className="h-28 w-full object-cover" />
                      )}
                      <p className="px-2 py-1.5 text-center font-label text-label-sm text-ice-blue">{lt(h.title, locale)}</p>
                    </div>
                  )}
                </div>
              </Html>
            );
          })}
        </Suspense>

        <ContactShadows position={[0, -1.05, 0]} opacity={0.5} scale={8} blur={2.6} far={3} resolution={profile.tier === "low" ? 256 : 512} />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={dist * 0.55}
          maxDistance={dist * 1.8}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 1.9}
          autoRotate={autoRotate && inView}
          autoRotateSpeed={0.8}
          onStart={() => setAutoRotate(false)}
        />

        <AdaptiveDpr pixelated />
        <AdaptiveEvents />
      </Canvas>

      {/* Demonstration badge (generic asset only) */}
      {isDemo && (
        <div
          className="pointer-events-none absolute top-3 ltr:left-3 rtl:right-3 max-w-[78%] rounded bg-midnight-navy/90 px-2.5 py-1 font-label text-label-sm text-on-dark-surface backdrop-blur-sm"
          title={asset.credit}
        >
          <Icon name="Box" className="me-1 inline h-3.5 w-3.5 align-[-2px] text-ice-blue" />
          {dict.details.demoBadge}
        </div>
      )}

      {/* Exit to gallery */}
      <button
        type="button"
        onClick={onExit}
        className="absolute top-3 ltr:right-3 rtl:left-3 inline-flex items-center gap-1.5 rounded border border-outline-variant bg-surface-container/90 px-3 py-1.5 font-label text-label-sm text-on-surface backdrop-blur-sm transition-colors hover:border-primary"
      >
        <Icon name="X" className="h-4 w-4" />
        {dict.details.exit3d}
      </button>

      {/* Hotspot info / rotate hint */}
      <div className="pointer-events-none absolute bottom-3 ltr:left-3 rtl:right-3 max-w-[62%] rounded bg-midnight-navy/90 px-3 py-1.5 font-body text-body-sm text-on-dark-surface backdrop-blur-sm">
        {hotspot ? (
          <span>
            <strong className="text-ice-blue">{lt(hotspot.title, locale)}:</strong> {lt(hotspot.detail, locale)}
          </span>
        ) : (
          dict.details.rotateHint
        )}
      </div>

      {/* Tool buttons */}
      <div className="absolute bottom-3 ltr:right-3 rtl:left-3 flex items-center gap-gutter-xs">
        <ToolButton active={autoRotate} onClick={() => setAutoRotate((v) => !v)} icon="RotateCw" label={dict.details.autorotate} />
        <ToolButton active={explode} onClick={() => setExplode((v) => !v)} icon="Layers" label={explode ? dict.details.collapse : dict.details.explode} />
        <ToolButton active={false} onClick={resetView} icon="Maximize" label={dict.details.resetView} />
      </div>

      {/* Color configurator — hidden for authentic baked models (their real materials
          are fixed; recolouring would misrepresent the actual finish). */}
      {!asset.bakedMaterials && (
      <div className="absolute ltr:left-3 rtl:right-3 bottom-14 flex items-center gap-gutter-xs rounded-full bg-surface-container/90 px-2.5 py-1.5 backdrop-blur-sm">
        {colors.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-label={lt(c.name, locale)}
            aria-pressed={c.id === colorId}
            onClick={() => setColorId(c.id)}
            className={cn(
              "h-6 w-6 rounded-full transition-transform hover:scale-110",
              c.border && "border border-outline-variant",
              c.id === colorId && "ring-2 ring-offset-1 ring-primary",
            )}
            style={{ backgroundColor: c.hex }}
          />
        ))}
      </div>
      )}
    </div>
  );
}

function ToolButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: IconName;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded border backdrop-blur-sm transition-colors",
        active
          ? "border-primary bg-primary text-on-primary"
          : "border-outline-variant bg-surface-container/90 text-on-surface hover:border-primary",
      )}
    >
      <Icon name={icon} className="h-4 w-4" />
    </button>
  );
}
