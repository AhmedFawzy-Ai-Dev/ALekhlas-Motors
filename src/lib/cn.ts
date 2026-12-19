import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Register the design system's custom font-size tokens so tailwind-merge
 * classifies `text-<size>` (e.g. text-label-lg) as font-size and keeps it
 * distinct from `text-<color>` (e.g. text-on-accent). Without this, twMerge
 * sees two `text-*` classes it cannot resolve and drops the color — which
 * silently stripped button text colors (e.g. the electric-blue CTA fell back
 * to inherited white, failing WCAG contrast).
 */
const FONT_SIZES = [
  "display-lg",
  "display-lg-mobile",
  "display-md",
  "display-md-mobile",
  "headline-lg",
  "headline-lg-mobile",
  "headline-md",
  "headline-sm",
  "body-lg",
  "body-md",
  "body-sm",
  "label-lg",
  "label-md",
  "label-sm",
  "arabic-display",
  "arabic-display-mobile",
  "arabic-headline",
  "arabic-body",
  "arabic-label",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: FONT_SIZES }],
    },
  },
});

/** Merge Tailwind classes with conflict resolution. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
