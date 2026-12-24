import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types";
import { isLocale } from "@/i18n/config";
import { getEffectiveDictionary, getMotorcycles, getBranches } from "@/lib/content.server";
import { buildPageMetadata } from "@/lib/seo";
import { InstallmentCalculator } from "@/components/calculator/InstallmentCalculator";
import { FinancePartners } from "@/components/calculator/FinancePartners";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = await getEffectiveDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/installments",
    siteName: dict.brand.name,
    title: dict.calculator.title,
    description: dict.calculator.subtitle,
  });
}

export default async function InstallmentsPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { model?: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const [dict, motorcycles, branches] = await Promise.all([getEffectiveDictionary(locale), getMotorcycles(), getBranches()]);
  const initialModel = searchParams.model && motorcycles.some((m) => m.slug === searchParams.model) ? searchParams.model : undefined;

  return (
    <>
      <section className="border-b border-brand-blue bg-midnight-navy py-12 text-on-dark-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xs px-page-margin-mobile sm:px-page-margin-desktop">
          <span className="font-label text-label-md uppercase text-ice-blue">{dict.calculator.eyebrow}</span>
          <h1 className="font-display text-display-md-mobile uppercase sm:text-display-md">{dict.calculator.title}</h1>
          <p className="max-w-2xl font-body text-body-md text-on-dark-surface-muted">{dict.calculator.subtitle}</p>
        </div>
      </section>

      <InstallmentCalculator locale={locale} dict={dict} initialModel={initialModel} motorcycles={motorcycles} branches={branches} />

      <FinancePartners locale={locale} dict={dict} />
    </>
  );
}
