import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Locale } from "@/types";
import { isLocale } from "@/i18n/config";
import { getEffectiveDictionary, getFeaturedMotorcycles, getCategories, getHomeSections } from "@/lib/content.server";
import type { HomeSectionId } from "@/lib/content";
import { Hero } from "@/components/home/Hero";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { BrandStrip } from "@/components/home/BrandStrip";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { InstallmentBanner } from "@/components/home/InstallmentBanner";
import { OffersWhy } from "@/components/home/OffersWhy";
import { WholesaleBranches } from "@/components/home/WholesaleBranches";

export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const [dict, featured, categories, sections] = await Promise.all([
    getEffectiveDictionary(locale),
    getFeaturedMotorcycles(),
    getCategories(),
    getHomeSections(),
  ]);

  // Each toggleable home section mapped to its rendered block (Hero is fixed).
  const blocks: Record<HomeSectionId, ReactNode> = {
    categories: <CategoryGrid locale={locale} dict={dict} categories={categories} />,
    brands: <BrandStrip locale={locale} dict={dict} />,
    featured: <FeaturedSection locale={locale} dict={dict} items={featured} />,
    installment: <InstallmentBanner locale={locale} dict={dict} />,
    offers: <OffersWhy locale={locale} dict={dict} />,
    wholesale: <WholesaleBranches locale={locale} dict={dict} />,
  };

  return (
    <>
      <Hero locale={locale} dict={dict} />
      {sections
        .filter((s) => s.enabled)
        .map((s) => (
          <div key={s.id}>{blocks[s.id]}</div>
        ))}
    </>
  );
}
