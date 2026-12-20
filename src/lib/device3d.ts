/**
 * Device-capability detection for adaptive 3D rendering.
 *
 * All functions are browser-only and defensive: on the server or on a device without
 * WebGL they degrade to the lowest tier / report unsupported, so callers can fall back
 * to the static 2D poster.
 */

export type DeviceTier = "low" | "medium" | "high";

export interface RenderProfile {
  tier: DeviceTier;
  /** [min, max] device-pixel-ratio clamp passed to <Canvas dpr> */
  dpr: [number, number];
  /** render contact shadows */
  shadows: boolean;
  /** MSAA */
  antialias: boolean;
  /** drei <Environment> resolution */
  envResolution: number;
  /** allow auto-rotate idle animation */
  autoRotate: boolean;
}

/** Feature-detect WebGL without creating a long-lived context. */
export function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    const ok = !!gl;
    // Release the probe context immediately.
    const lose = gl && (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    return ok;
  } catch {
    return false;
  }
}

interface NavigatorCaps {
  /** non-standard but widely supported in Chromium */
  deviceMemory?: number;
}

/**
 * Classify the device into a render tier from coarse, privacy-safe signals only
 * (CPU cores, device memory, pointer type, viewport, reduced-data preference).
 * No fingerprinting, no network, no personal data.
 */
export function getRenderProfile(): RenderProfile {
  if (typeof window === "undefined") {
    return { tier: "low", dpr: [1, 1], shadows: false, antialias: false, envResolution: 64, autoRotate: false };
  }

  const nav = navigator as Navigator & NavigatorCaps;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const reduceData = window.matchMedia?.("(prefers-reduced-data: reduce)").matches ?? false;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const smallViewport = Math.min(window.innerWidth, window.innerHeight) < 480;
  const cap = Math.min(window.devicePixelRatio || 1, 2);

  let score = 0;
  if (cores >= 8) score += 2;
  else if (cores >= 4) score += 1;
  if (memory >= 8) score += 2;
  else if (memory >= 4) score += 1;
  if (!coarsePointer) score += 1;
  if (!smallViewport) score += 1;
  if (reduceData) score -= 3;

  let tier: DeviceTier = "medium";
  if (score >= 5) tier = "high";
  else if (score <= 1) tier = "low";

  const profile: Record<DeviceTier, RenderProfile> = {
    // High tier supersamples (dpr up to 2 even on 1x displays) and uses a large
    // environment map, so paint and chrome stay crisp and reflective when zoomed in close.
    high: { tier: "high", dpr: [1, Math.max(cap, 2)], shadows: true, antialias: true, envResolution: 512, autoRotate: !reduceMotion },
    medium: { tier: "medium", dpr: [1, Math.min(cap, 1.75)], shadows: true, antialias: true, envResolution: 192, autoRotate: !reduceMotion },
    low: { tier: "low", dpr: [1, Math.min(cap, 1.25)], shadows: false, antialias: false, envResolution: 64, autoRotate: false },
  };
  return profile[tier];
}
