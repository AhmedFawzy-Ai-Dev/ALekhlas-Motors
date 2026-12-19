"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { lt } from "@/lib/localize";
import { Icon, type IconName } from "@/components/ui/Icon";

/**
 * Reusable scroll-driven technical storytelling. A sticky component "stage" tracks
 * the active chapter while the chapter copy scrolls past. Falls back to a plain
 * stacked list when reduced motion is requested or on unsupported environments.
 */
export function ScrollStory({
  m,
  locale,
  dict,
}: {
  m: Motorcycle;
  locale: Locale;
  dict: Dictionary;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!root.current || m.story.length === 0) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>("[data-story-step]");
      steps.forEach((step, i) => {
        gsap.from(step, {
          opacity: 0,
          y: 32,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: { trigger: step, start: "top 82%", once: true },
        });
        ScrollTrigger.create({
          trigger: step,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        });
      });
    }, root);

    return () => ctx.revert();
  }, [m.story.length]);

  if (m.story.length === 0) return null;
  const current = m.story[active] ?? m.story[0];
  if (!current) return null;

  return (
    <section ref={root} className="bg-surface py-section-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-page-margin-mobile sm:px-page-margin-desktop">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg-mobile uppercase text-on-surface sm:text-headline-lg">
            {dict.details.storyTitle}
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">{dict.details.storyNote}</p>
        </div>

        <div className="grid grid-cols-1 gap-gutter-xl lg:grid-cols-12">
          {/* Sticky component stage */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-md border border-brand-blue bg-gradient-to-b from-dark-surface-container to-midnight-navy text-on-dark-surface">
                <div className="absolute inset-0 blueprint-grid-dark opacity-50" />
                <div className="absolute left-1/2 top-1/2 h-1/2 w-3/4 -translate-x-1/2 -translate-y-1/2 platform-glow motion-safe:animate-platform" />
                <div key={current.id} className="relative z-10 flex flex-col items-center gap-gutter-md px-gutter-xl text-center motion-safe:animate-hero-1">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-accent/50 bg-midnight-navy/60 text-accent">
                    <Icon name={current.icon as IconName} className="h-7 w-7" />
                  </span>
                  <span className="font-label text-label-md uppercase text-ice-blue">{lt(current.component, locale)}</span>
                  <p className="font-display text-headline-md uppercase">{lt(current.title, locale)}</p>
                </div>
                <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1.5 pb-4">
                  {m.story.map((s, i) => (
                    <span key={s.id} className={cn("h-1.5 rounded-full transition-all duration-300", i === active ? "w-6 bg-accent" : "w-1.5 bg-on-dark-surface-muted/40")} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Scrolling chapters */}
          <ol className="flex flex-col gap-gutter-lg lg:col-span-7">
            {m.story.map((chapter, i) => (
              <li
                key={chapter.id}
                data-story-step
                className={cn(
                  "rounded-md border bg-surface-container p-gutter-xl transition-colors duration-300",
                  i === active ? "border-primary shadow-card-hover" : "border-outline-variant",
                )}
              >
                <div className="flex items-start gap-gutter-md">
                  <span className={cn("inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full", i === active ? "bg-primary text-on-primary" : "bg-primary-container text-primary")}>
                    <Icon name={chapter.icon as IconName} className="h-5 w-5" />
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-primary">{lt(chapter.component, locale)}</span>
                    <h3 className="font-title text-title-lg text-on-surface">{lt(chapter.title, locale)}</h3>
                    <p className="font-body text-body-md text-on-surface-variant">{lt(chapter.body, locale)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
