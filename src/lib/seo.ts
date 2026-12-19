import type { Metadata } from "next";
import type { Locale } from "@/types";

/**
 * Per-page SEO metadata helper.
 *
 * Next.js merges metadata down the segment tree but REPLACES nested objects like
 * `openGraph`/`alternates` when a child redefines them — so a page that sets only
 * a title inherits the layout's canonical (the homepage). This builds complete,
 * correct per-page `alternates` (canonical + hreflang) and `openGraph`/`twitter`
 * so each page is self-canonical and shares correctly.
 */

export const SITE_URL = "https://alekhlasmotors.eg";
const DEFAULT_OG_IMAGE = "/brand/og-cover.png";

/** `path` is the locale-less path, e.g. "" (home), "/catalog", "/motorcycles/x". */
export function buildPageMetadata(opts: {
  locale: Locale;
  path: string;
  siteName: string;
  title?: string;
  description: string;
  image?: string;
}): Metadata {
  const { locale, path, siteName, title, description, image = DEFAULT_OG_IMAGE } = opts;
  const url = `/${locale}${path}`;

  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: url,
      languages: {
        en: `/en${path}`,
        ar: `/ar${path}`,
        "x-default": `/en${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName,
      type: "website",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
