"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

/**
 * Isolates the WebGL/R3F subtree. Any load/parse/runtime error (missing GLB, WebGL
 * context loss, decoder failure) is caught here and the viewer falls back to the
 * static poster — the rest of the page is never affected.
 */
export class Viewer3DErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Non-fatal: log for diagnostics; the fallback keeps the page usable.
    if (process.env.NODE_ENV !== "production") {
      console.warn("[MotorcycleViewer3D] falling back to poster:", error, info.componentStack);
    }
    this.props.onError?.();
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
