import Link from "next/link";
import type { Category, Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { categories as staticCategories } from "@/data/categories";
import { lt } from "@/lib/localize";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { AeroCurve } from "@/components/cinematic/AeroShapes";
import { Icon, type IconName } from "@/components/ui/Icon";

export function CategoryGrid({
  locale,
  dict,
  categories = staticCategories,
}: {
  locale: Locale;
  dict: Dictionary;
  categories?: Category[];
}) {
  return (
    <section id="categories" className="relative overflow-hidden bg-surface py-section-lg">
      <AeroCurve className="-top-12 ltr:right-0 rtl:left-0 h-64 w-2/3 opacity-40 rtl:-scale-x-100" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop">
        <Reveal className="flex flex-col items-start justify-between gap-gutter-md sm:flex-row sm:items-end">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile uppercase text-on-surface sm:text-headline-lg">
              {dict.categories.title}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">{dict.categories.subtitle}</p>
          </div>
          <Link
            href={`/${locale}/catalog`}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary hover:text-secondary"
          >
            <span>{dict.categories.viewCatalog}</span>
            <Icon name="ArrowRight" className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </Reveal>

        <StaggerGroup className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <StaggerItem key={c.id} as="div" className="h-full">
              <Link
                href={`/${locale}/catalog?category=${c.id}`}
                className="group flex h-full flex-col justify-between gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg transition-colors duration-state-change hover:border-primary hover:bg-surface-container-low"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-primary transition-transform duration-state-change group-hover:scale-105">
                  <Icon name={c.icon as IconName} className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-title text-title-md text-on-surface-container">{lt(c.name, locale)}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">{lt(c.tagline, locale)}</p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
