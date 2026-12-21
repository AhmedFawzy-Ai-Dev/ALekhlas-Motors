import { notFound } from "next/navigation";
import type { Locale } from "@/types";
import { isLocale } from "@/i18n/config";
import { getEffectiveDictionary, getFeaturedMotorcycles, getCategories } from "@/lib/content.server";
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
  const [dict, featured, categories] = await Promise.all([
    getEffectiveDictionary(locale),
    getFeaturedMotorcycles(),
    getCategories(),
  ]);

  return (
    <>
      <Hero locale={locale} dict={dict} />
      <CategoryGrid locale={locale} dict={dict} categories={categories} />
      <BrandStrip locale={locale} dict={dict} />
      <FeaturedSection locale={locale} dict={dict} items={featured} />
      <InstallmentBanner locale={locale} dict={dict} />
      <OffersWhy locale={locale} dict={dict} />
      <WholesaleBranches locale={locale} dict={dict} />
    </>
  );
}
