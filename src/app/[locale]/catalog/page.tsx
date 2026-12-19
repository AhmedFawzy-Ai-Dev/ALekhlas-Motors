import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { CategoryId, Locale } from "@/types";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { categories } from "@/data/categories";
import { brands } from "@/data/brands";
import { buildPageMetadata } from "@/lib/seo";
import { CatalogView } from "@/components/catalog/CatalogView";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/catalog",
    siteName: dict.brand.name,
    title: dict.catalog.title,
    description: dict.catalog.subtitle,
  });
}

export default function CatalogPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { category?: string; brand?: string; favorites?: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);

  const initialCategory = categories.find((c) => c.id === searchParams.category)?.id as CategoryId | undefined;
  const initialBrand = brands.find((b) => b.id === searchParams.brand)?.id;
  const initialFavorites = searchParams.favorites === "1";

  return (
    <>
      <section className="border-b border-brand-blue bg-midnight-navy py-12 text-on-dark-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xs px-page-margin-mobile sm:px-page-margin-desktop">
          <span className="font-label text-label-md uppercase text-ice-blue">{dict.catalog.eyebrow}</span>
          <h1 className="font-display text-display-md-mobile uppercase sm:text-display-md">{dict.catalog.title}</h1>
          <p className="max-w-2xl font-body text-body-md text-on-dark-surface-muted">{dict.catalog.subtitle}</p>
        </div>
      </section>

      <CatalogView
        locale={locale}
        dict={dict}
        initialCategory={initialCategory}
        initialBrand={initialBrand}
        initialFavorites={initialFavorites}
      />
    </>
  );
}
