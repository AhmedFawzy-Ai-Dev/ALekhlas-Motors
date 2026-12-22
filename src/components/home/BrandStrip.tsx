"use client";

import Link from "next/link";
import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { useBrands } from "@/components/providers/BrandsProvider";
import { Reveal } from "@/components/motion/Reveal";

export function BrandStrip({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const brands = useBrands();
  return (
    <section id="brands" className="border-y border-outline-variant bg-surface-container py-section-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-page-margin-mobile sm:px-page-margin-desktop">
        <Reveal className="flex flex-col gap-gutter-xs sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-headline text-headline-md uppercase text-on-surface">{dict.brandsSection.title}</h2>
          <span className="font-body text-body-sm text-on-surface-variant">{dict.brandsSection.note}</span>
        </Reveal>
        <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-5">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/${locale}/catalog?brand=${b.id}`}
              className="flex items-center justify-center rounded border border-outline-variant bg-surface px-gutter-lg py-5 transition-colors duration-state-change hover:border-primary"
            >
              <span className={`font-display text-headline-md uppercase tracking-wide ${b.partner ? "text-primary" : "text-midnight-navy"}`}>
                {b.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
