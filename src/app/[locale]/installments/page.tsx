import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getMotorcycle } from "@/data/motorcycles";
import { buildPageMetadata } from "@/lib/seo";
import { InstallmentCalculator } from "@/components/calculator/InstallmentCalculator";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/installments",
    siteName: dict.brand.name,
    title: dict.calculator.title,
    description: dict.calculator.subtitle,
  });
}

export default function InstallmentsPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { model?: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const dict = getDictionary(locale);
  const initialModel = searchParams.model && getMotorcycle(searchParams.model) ? searchParams.model : undefined;

  return (
    <>
      <section className="border-b border-brand-blue bg-midnight-navy py-12 text-on-dark-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xs px-page-margin-mobile sm:px-page-margin-desktop">
          <span className="font-label text-label-md uppercase text-ice-blue">{dict.calculator.eyebrow}</span>
          <h1 className="font-display text-display-md-mobile uppercase sm:text-display-md">{dict.calculator.title}</h1>
          <p className="max-w-2xl font-body text-body-md text-on-dark-surface-muted">{dict.calculator.subtitle}</p>
        </div>
      </section>

      <InstallmentCalculator locale={locale} dict={dict} initialModel={initialModel} />
    </>
  );
}
