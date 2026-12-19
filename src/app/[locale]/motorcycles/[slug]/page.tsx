import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getMotorcycle, motorcycles, relatedMotorcycles } from "@/data/motorcycles";
import { brandName } from "@/data/brands";
import { getCategory } from "@/data/categories";
import { getBranch } from "@/data/branches";
import { lt } from "@/lib/localize";
import { formatEGP } from "@/lib/format";
import { buildPageMetadata } from "@/lib/seo";
import { MotorcycleViewer } from "@/components/product/MotorcycleViewer";
import { SpecTable } from "@/components/product/SpecTable";
import { ScrollStoryLazy } from "@/components/product/ScrollStoryLazy";
import { MotorcycleGrid } from "@/components/product/MotorcycleGrid";
import { DetailActions } from "@/components/product/DetailActions";
import { FavoriteButton } from "@/components/product/FavoriteButton";
import { CompareButton } from "@/components/product/CompareButton";
import { StatusBadge } from "@/components/ui/Badge";
import { Reveal } from "@/components/motion/Reveal";

export function generateStaticParams() {
  return motorcycles.map((m) => ({ slug: m.slug }));
}

export function generateMetadata({ params }: { params: { locale: string; slug: string } }): Metadata {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  const m = getMotorcycle(params.slug);
  if (!m) return { title: "Motorcycle" };
  return buildPageMetadata({
    locale,
    path: `/motorcycles/${m.slug}`,
    siteName: dict.brand.name,
    title: m.name,
    description: lt(m.tagline, locale),
  });
}

export default function MotorcycleDetailsPage({ params }: { params: { locale: string; slug: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const m = getMotorcycle(params.slug);
  if (!m) notFound();

  const category = getCategory(m.category);
  const related = relatedMotorcycles(m.slug, 3);

  const BASE = "https://alekhlasmotors.eg";
  // Product schema intentionally omits `offers`/price: displayed prices are
  // indicative placeholders, so asserting them as real offers would misrepresent them.
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: m.name,
    sku: m.slug,
    productID: m.slug,
    url: `${BASE}/${locale}/motorcycles/${m.slug}`,
    brand: { "@type": "Brand", name: brandName(m.brandId) },
    category: category ? lt(category.name, locale) : lt(m.engineLabel, locale),
    description: lt(m.tagline, locale),
    image: `${BASE}/brand/logo.png`,
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.details.home, item: `${BASE}/${locale}` },
      { "@type": "ListItem", position: 2, name: dict.details.motorcycles, item: `${BASE}/${locale}/catalog` },
      { "@type": "ListItem", position: 3, name: m.name, item: `${BASE}/${locale}/motorcycles/${m.slug}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {/* Breadcrumb */}
      <div className="border-b border-outline-variant bg-surface-container py-3">
        <nav className="mx-auto flex max-w-7xl items-center gap-gutter-xs px-page-margin-mobile font-body text-body-sm text-on-surface-variant sm:px-page-margin-desktop" aria-label="Breadcrumb">
          <Link href={`/${locale}`} className="hover:text-primary">{dict.details.home}</Link>
          <span aria-hidden>/</span>
          <Link href={`/${locale}/catalog`} className="hover:text-primary">{dict.details.motorcycles}</Link>
          <span aria-hidden>/</span>
          <span className="font-label text-label-sm text-on-surface">{m.name}</span>
        </nav>
      </div>

      {/* Showcase */}
      <section className="bg-surface py-section-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop lg:grid-cols-12">
          <div className="lg:col-span-7">
            <MotorcycleViewer m={m} locale={locale} dict={dict} />
          </div>

          <div className="flex flex-col gap-gutter-lg rounded-md border border-outline-variant bg-surface-container p-gutter-xl lg:col-span-5">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md uppercase text-primary">
                  {brandName(m.brandId)} · {category ? lt(category.name, locale) : lt(m.engineLabel, locale)}
                </span>
                <h1 className="font-display text-display-md-mobile uppercase text-on-surface sm:text-display-md">{m.name}</h1>
                <p className="font-body text-body-md text-on-surface-variant">{lt(m.tagline, locale)}</p>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <FavoriteButton slug={m.slug} name={m.name} dict={dict} />
                <CompareButton slug={m.slug} name={m.name} dict={dict} />
              </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-2 gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md">
              <div>
                <p className="font-body text-body-sm text-on-surface-variant">{dict.details.cashPrice}</p>
                <p className="font-headline text-headline-md tabular-nums text-on-surface">{formatEGP(m.cashPriceEGP, locale)}</p>
              </div>
              <div className="border-s border-outline-variant ps-4">
                <p className="font-body text-body-sm text-on-surface-variant">{dict.details.estInstallment}</p>
                <p className="font-title text-title-lg tabular-nums text-primary">{formatEGP(m.monthlyEstimateEGP, locale)} / {dict.common.month}</p>
              </div>
            </div>

            {/* Availability by branch */}
            <div className="flex flex-col gap-gutter-xs border-t border-outline-variant pt-4">
              <h2 className="font-label text-label-md text-on-surface">{dict.details.availabilityByBranch}</h2>
              {m.availability.map((a) => {
                const b = getBranch(a.branchId);
                return (
                  <div key={a.branchId} className="flex items-center justify-between py-1 font-body text-body-sm">
                    <span className="text-on-surface-variant">{b ? `${lt(b.name, locale)}` : a.branchId}</span>
                    <StatusBadge status={a.status} dict={dict} />
                  </div>
                );
              })}
            </div>

            <DetailActions locale={locale} dict={dict} slug={m.slug} modelName={m.name} />
          </div>
        </div>
      </section>

      {/* Scroll-driven storytelling (GSAP, lazy-loaded below the fold) */}
      <ScrollStoryLazy m={m} locale={locale} dict={dict} />

      {/* Specs */}
      <SpecTable groups={m.specGroups} locale={locale} dict={dict} />

      {/* Related */}
      <section className="bg-surface py-section-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-page-margin-mobile sm:px-page-margin-desktop">
          <Reveal>
            <h2 className="font-headline text-headline-md uppercase text-on-surface">{dict.details.related}</h2>
          </Reveal>
          <MotorcycleGrid items={related} locale={locale} dict={dict} />
        </div>
      </section>
    </>
  );
}
