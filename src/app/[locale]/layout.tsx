import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import type { Locale } from "@/types";
import { dir, isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getEffectiveDictionary, getMotorcycles, getBrands, getSettings } from "@/lib/content.server";
import { BrandsProvider } from "@/components/providers/BrandsProvider";
import { SiteSettingsProvider } from "@/components/providers/SiteSettingsProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { Toaster } from "@/components/ui/Toaster";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CompareBar } from "@/components/product/CompareBar";
import { IntroSequence } from "@/components/home/IntroSequence";

/**
 * Pre-paint gate for the cinematic intro: runs before content renders so there is
 * no flash. Only arms on a first home load of the session, and never under
 * reduced-motion. A fallback timeout guarantees content is revealed even if
 * hydration never happens.
 */
const INTRO_GATE = `(function(){try{
var p=location.pathname.replace(/\\/+$/,'');
var home=(p===''||p==='/en'||p==='/ar');
var played=null;try{played=sessionStorage.getItem('alekhlas_intro_v1');}catch(e){}
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(home&&!played&&!reduce){document.documentElement.classList.add('intro-active');
setTimeout(function(){document.documentElement.classList.remove('intro-active');},9000);}
}catch(e){}})();`;

// Fonts are self-hosted (woff2 copied into src/fonts) so the production build
// never depends on fetching from Google Fonts at build time.
const display = localFont({
  src: [
    { path: "../../fonts/barlow-condensed-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/barlow-condensed-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});
const body = localFont({
  src: [
    { path: "../../fonts/manrope-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/manrope-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/manrope-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/manrope-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});
const arabic = localFont({
  src: [
    { path: "../../fonts/cairo-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/cairo-arabic-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/cairo-arabic-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-arabic",
  display: "swap",
});

// Content is admin-editable at runtime (.data/content.json), so render on demand.
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const dict = await getEffectiveDictionary(locale);
  return {
    metadataBase: new URL("https://alekhlasmotors.eg"),
    title: { default: dict.meta.title, template: `%s · ${dict.brand.name}` },
    description: dict.meta.description,
    icons: {
      icon: "/brand/favicon.png",
      shortcut: "/brand/favicon.png",
      apple: "/brand/apple-touch-icon.png",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      url: `/${locale}`,
      siteName: dict.brand.name,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type: "website",
      images: [{ url: "/brand/og-cover.png", width: 1200, height: 630, alt: dict.brand.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: ["/brand/og-cover.png"],
    },
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", ar: "/ar", "x-default": "/en" },
    },
  };
}

function orgJsonLd(dict: ReturnType<typeof getDictionary>) {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: dict.brand.name,
    alternateName: dict.brand.nameArabic,
    url: "https://alekhlasmotors.eg",
    logo: "https://alekhlasmotors.eg/brand/logo.png",
    description: dict.meta.description,
    areaServed: { "@type": "Country", name: "Egypt" },
    brand: ["KEEWAY", "BENELLI", "HAOJIANG", "DAYUN", "KTR"],
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  const [dict, catalog, brandList, settings] = await Promise.all([
    getEffectiveDictionary(locale),
    getMotorcycles(),
    getBrands(),
    getSettings(),
  ]);

  return (
    <html
      lang={locale}
      dir={dir(locale)}
      className={`${display.variable} ${body.variable} ${arabic.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen">
        <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd(dict)) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
        >
          {dict.common.skipToContent}
        </a>

        <IntroSequence locale={locale} />

        <BrandsProvider brands={brandList}>
          <SiteSettingsProvider settings={settings}>
            <div id="site-shell" className="flex min-h-screen flex-col">
              <SmoothScroll>
                <Header locale={locale} dict={dict} motorcycles={catalog} />
                <main id="main" className="flex-1 pb-16 lg:pb-0">
                  {children}
                </main>
                <Footer locale={locale} dict={dict} settings={settings} />
              </SmoothScroll>
              <MobileNav locale={locale} dict={dict} />
              <CompareBar locale={locale} dict={dict} motorcycles={catalog} />
              <Toaster />
            </div>
          </SiteSettingsProvider>
        </BrandsProvider>
      </body>
    </html>
  );
}
