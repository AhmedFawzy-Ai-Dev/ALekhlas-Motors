import type { Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { featuredMotorcycles } from "@/data/motorcycles";
import { Reveal } from "@/components/motion/Reveal";
import { MotorcycleGrid } from "@/components/product/MotorcycleGrid";

export function FeaturedSection({
  locale,
  dict,
  items,
}: {
  locale: Locale;
  dict: Dictionary;
  items?: Motorcycle[];
}) {
  const featured = items ?? featuredMotorcycles();
  return (
    <section id="featured" className="bg-surface py-section-lg">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop">
        <Reveal className="flex flex-col items-start justify-between gap-gutter-md sm:flex-row sm:items-end">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile uppercase text-on-surface sm:text-headline-lg">
              {dict.featured.title}
            </h2>
            <p className="max-w-2xl font-body text-body-md text-on-surface-variant">{dict.featured.subtitle}</p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="rounded bg-primary px-3 py-1.5 font-label text-label-md text-on-primary">{dict.featured.allModels}</span>
            <span className="rounded border border-outline-variant bg-surface-container px-3 py-1.5 font-label text-label-md text-on-surface-variant">
              {dict.featured.inStock}
            </span>
          </div>
        </Reveal>

        <MotorcycleGrid items={featured} locale={locale} dict={dict} priorityCount={3} />
      </div>
    </section>
  );
}
