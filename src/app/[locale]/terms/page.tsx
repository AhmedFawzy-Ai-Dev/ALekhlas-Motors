import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { buildPageMetadata } from "@/lib/seo";
import { LegalArticle } from "@/components/legal/LegalArticle";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/terms",
    siteName: dict.brand.name,
    title: dict.legal.terms.title,
    description: dict.legal.terms.intro,
  });
}

export default function TermsPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const dict = getDictionary(params.locale);
  const page = dict.legal.terms;
  return (
    <LegalArticle
      eyebrow={page.eyebrow}
      title={page.title}
      updated={page.updated}
      intro={page.intro}
      sections={page.sections}
    />
  );
}
