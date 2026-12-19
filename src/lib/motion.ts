import type { Variants, Transition } from "motion/react";

/**
 * Centralized, reusable motion configuration for ALEKHLAS MOTORS.
 * Timings/easings follow the approved motion spec:
 *   micro 150–250ms · card 250–350ms · section reveal 400–700ms · hero 1000–1400ms
 * Only transform/opacity are animated. Components pair these with useReducedMotion().
 */

export const easing = {
  standard: [0.2, 0, 0, 1] as const,
  reveal: [0.22, 1, 0.36, 1] as const,
  hero: [0.16, 1, 0.3, 1] as const,
  exit: [0.3, 0, 1, 1] as const,
};

export const duration = {
  micro: 0.2,
  card: 0.32,
  reveal: 0.6,
  hero: 1.2,
};

export const transitions = {
  micro: { duration: duration.micro, ease: easing.standard } satisfies Transition,
  card: { duration: duration.card, ease: easing.standard } satisfies Transition,
  reveal: { duration: duration.reveal, ease: easing.reveal } satisfies Transition,
  hero: { duration: duration.hero, ease: easing.hero } satisfies Transition,
};

/** Fade + rise, used for section headers and standalone elements. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: transitions.reveal },
};

/** Stagger container for grids and lists. */
export function staggerContainer(stagger = 0.06, delayChildren = 0): Variants {
  return {
    hidden: {},
    show: {
      transition: { staggerChildren: stagger, delayChildren },
    },
  };
}

/** Child item for staggered grids (cards, chips, spec rows). */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: transitions.card },
};

/** Masked reveal for imagery. */
export const imageReveal: Variants = {
  hidden: { opacity: 0, scale: 1.06 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: easing.reveal } },
};

/** Shared viewport options for whileInView. */
export const viewportOnce = { once: true, amount: 0.2 } as const;

/** Modal/drawer surface enter & exit. */
export const surface: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.25, ease: easing.standard } },
  exit: { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15, ease: easing.exit } },
};
