"use client";

import dynamic from "next/dynamic";
import type { Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";

/**
 * Client boundary that lazy-loads the GSAP-powered ScrollStory.
 * GSAP + ScrollTrigger are heavy and this section is below the fold, so we keep
 * them out of the detail page's initial bundle (reduces main-thread work / TBT).
 * The authoritative specs remain in the server-rendered SpecTable, so deferring
 * this decorative storytelling has no SEO cost.
 */
const ScrollStory = dynamic(
  () => import("./ScrollStory").then((m) => m.ScrollStory),
  { ssr: false },
);

export function ScrollStoryLazy(props: { m: Motorcycle; locale: Locale; dict: Dictionary }) {
  return <ScrollStory {...props} />;
}
