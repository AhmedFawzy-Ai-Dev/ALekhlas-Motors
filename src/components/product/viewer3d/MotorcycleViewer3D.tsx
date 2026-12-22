"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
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
import { ProductStageBackdrop } from "../ProductStageBackdrop";
import { GLBModel, STAGE_GROUND_Y } from "./GLBModel";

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
  // World Y of the grounded model's centre (reported by GLBModel). The camera orbits this point
  // so the bike spins in place on the floor, and model-space hotspots are shifted by it.
  const [centerY, setCenterY] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const activeColor = colors.find((c) => c.id === colorId);
  const paint = activeColor?.hex && activeColor.hex !== "#FFFFFF" ? activeColor.hex : "#1b2a4a";
  const hotspot = asset.hotspots?.find((h) => h.id === activeHotspot);
  const dist = asset.cameraDistance ?? 4.2;

  // When a hotspot is active, fly the camera in to frame that component in 3D: approach
  // from the side the part faces (its horizontal direction from the model centre) and look
  // straight at it. No photos — the real 3D geometry is shown up close.
  const focus = useMemo(() => {
    if (!activeHotspot) return null;
    const h = asset.hotspots?.find((x) => x.id === activeHotspot);
    if (!h) return null;
    // Hotspots are authored around a centred model; the model is now grounded, so lift every
    // target by centerY to keep the camera framing the real part.
    const off = (p: [number, number, number]): [number, number, number] => [p[0], p[1] + centerY, p[2]];
    // Explicit per-hotspot framing wins (e.g. the tank, seen from the front looking down).
    if (h.camPos) {
      return { pos: off(h.camPos), look: off(h.camTarget ?? h.position) };
    }
    const [hx, hy, hz] = h.position;
    let dx = hx;
    let dz = hz;
    if (dx * dx + dz * dz < 1e-4) dz = 1;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    const fd = dist * 0.6;
    return {
      pos: [hx + dx * fd, hy + centerY + 0.55, hz + dz * fd] as [number, number, number],
      look: [hx, hy + centerY, hz] as [number, number, number],
    };
  }, [activeHotspot, asset.hotspots, dist, centerY]);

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

  // Keep wheel-to-zoom on the model from scrolling the page. OrbitControls reads the delta
  // to dolly; we cancel the page scroll ourselves. Registered non-passive in the CAPTURE
  // phase on both the viewer and the document (filtered to events inside the viewer), so the
  // cancel runs before any other handler and before the scroll is committed — this is what
  // a passive/bubble-only guard misses.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const cancelInside = (e: WheelEvent) => {
      if (el.contains(e.target as Node)) e.preventDefault();
    };
    const cancel = (e: WheelEvent) => e.preventDefault();
    el.addEventListener("wheel", cancel, { passive: false, capture: true });
    document.addEventListener("wheel", cancelInside, { passive: false, capture: true });
    return () => {
      el.removeEventListener("wheel", cancel, { capture: true } as EventListenerOptions);
      document.removeEventListener("wheel", cancelInside, { capture: true } as EventListenerOptions);
    };
  }, []);

  // Aim the orbit pivot a little ABOVE the model's centre, so the bike sits in the lower part of
  // the frame — standing on the showroom floor — instead of floating dead-centre. Auto-rotate
  // still spins it in place around the vertical axis through its centre.
  const pivotY = centerY + 0.34;
  useEffect(() => {
    const c = controlsRef.current;
    if (!c) return;
    c.target.set(0, pivotY, 0);
    c.update();
  }, [pivotY]);

  const resetView = useCallback(() => {
    const c = controlsRef.current;
    if (!c) return;
    c.reset();
    c.target.set(0, pivotY, 0);
    c.update();
  }, [pivotY]);

  return (
    <div
      ref={containerRef}
      // Tell Lenis (global smooth scroll) to ignore wheel/touch over the viewer, so scrolling
      // here zooms the model instead of smooth-scrolling the page. The non-passive wheel
      // guard above then cancels the native scroll Lenis would otherwise leave to the browser.
      data-lenis-prevent
      className="relative aspect-[4/3] overflow-hidden rounded-md border border-outline-variant bg-surface-container"
    >
      {/* Showroom hall behind the transparent WebGL canvas — the bike stands in the showroom. */}
      <ProductStageBackdrop />

      <Canvas
        shadows={profile.shadows ? "soft" : false}
        dpr={profile.dpr}
        frameloop={inView ? "always" : "never"}
        gl={{
          antialias: profile.antialias,
          powerPreference: "high-performance",
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={{ position: [dist * 0.72, dist * 0.42, dist * 0.92], fov: 35 }}
      >
        <PerspectiveCamera makeDefault position={[dist * 0.72, dist * 0.42, dist * 0.92]} fov={35} />

        {/* Premium studio lighting — generated on-GPU, no external HDR download. */}
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={1.1}
          castShadow={profile.shadows}
          shadow-mapSize={profile.tier === "high" ? 2048 : 512}
          shadow-bias={-0.0001}
        />
        <Environment resolution={profile.envResolution} frames={1}>
          <Lightformer form="rect" intensity={2} position={[0, 3, 2]} scale={[7, 3, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={1.1} position={[-4, 1, -2]} scale={[4, 5, 1]} color="#bcd4ff" />
          <Lightformer form="rect" intensity={1.1} position={[4, 1, -2]} scale={[4, 5, 1]} color="#ffe6c2" />
          <Lightformer form="ring" intensity={1.4} position={[0, 4, -3]} scale={3} color="#ffffff" />
        </Environment>

        <Suspense fallback={null}>
          <GLBModel asset={asset} color={paint} explodeTarget={explode ? 1 : 0} onFit={setCenterY} />

          {/* Interactive component hotspots — small markers anchored to model-space points,
              occluded on the far side. Clicking one flies the 3D camera in to frame that part
              (see `focus` + <CameraFocus>) and stops auto-rotation. The focused marker itself
              is hidden while its view is shown, until the user drags or picks another. */}
          {asset.hotspots?.map((h) => {
            // Hide the active marker so the framed component is seen cleanly.
            if (activeHotspot === h.id) return null;
            return (
              <Html
                key={h.id}
                position={[h.position[0], h.position[1] + centerY, h.position[2]]}
                center
                occlude
                zIndexRange={[30, 0]}
                className="pointer-events-none"
              >
                <button
                  type="button"
                  aria-label={lt(h.title, locale)}
                  onClick={() => {
                    setActiveHotspot(h.id);
                    setAutoRotate(false);
                  }}
                  className="pointer-events-auto flex h-4 w-4 items-center justify-center rounded-full border border-pure-white bg-accent shadow-md transition-transform hover:scale-125"
                >
                  <span className="h-1 w-1 rounded-full bg-pure-white motion-safe:animate-ping" />
                </button>
              </Html>
            );
          })}
        </Suspense>

        <ContactShadows position={[0, STAGE_GROUND_Y - 0.02, 0]} opacity={0.55} scale={6} blur={2.4} far={3} resolution={profile.tier === "low" ? 256 : 512} />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={dist * 0.16}
          maxDistance={dist * 2}
          zoomSpeed={1.5}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 1.9}
          autoRotate={autoRotate && inView}
          autoRotateSpeed={0.8}
          onStart={() => {
            setAutoRotate(false);
            // Releasing to manual control cancels the hotspot camera fly-in.
            setActiveHotspot(null);
          }}
        />

        <CameraFocus focus={focus} controlsRef={controlsRef} />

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

/** Smoothly flies the camera + orbit target toward a focused hotspot each frame. */
function CameraFocus({
  focus,
  controlsRef,
}: {
  focus: { pos: [number, number, number]; look: [number, number, number] } | null;
  controlsRef: { current: OrbitControlsImpl | null };
}) {
  const { camera } = useThree();
  useFrame((_, dt) => {
    if (!focus) return;
    const k = 3.2;
    camera.position.set(
      THREE.MathUtils.damp(camera.position.x, focus.pos[0], k, dt),
      THREE.MathUtils.damp(camera.position.y, focus.pos[1], k, dt),
      THREE.MathUtils.damp(camera.position.z, focus.pos[2], k, dt),
    );
    const c = controlsRef.current;
    if (c) {
      c.target.set(
        THREE.MathUtils.damp(c.target.x, focus.look[0], k, dt),
        THREE.MathUtils.damp(c.target.y, focus.look[1], k, dt),
        THREE.MathUtils.damp(c.target.z, focus.look[2], k, dt),
      );
      c.update();
    }
  });
  return null;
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
