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
    path: "/privacy",
    siteName: dict.brand.name,
    title: dict.legal.privacy.title,
    description: dict.legal.privacy.intro,
  });
}

export default function PrivacyPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const dict = getDictionary(params.locale);
  const page = dict.legal.privacy;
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
