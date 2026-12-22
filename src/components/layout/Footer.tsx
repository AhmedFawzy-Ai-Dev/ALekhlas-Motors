import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import type { SiteSettings } from "@/lib/content";
import { DEFAULT_SETTINGS } from "@/lib/content";
import { BrandWave } from "@/components/cinematic/AeroShapes";

/** Minimal brand glyphs (lucide dropped brand icons; keep them inline + offline). */
const SOCIAL_PATHS: Record<keyof SiteSettings["social"], string> = {
  facebook: "M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z",
  instagram: "M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16Zm0 3.68a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32Zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.41-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z",
  tiktok: "M16.5 3h-2.9v12.1a2.2 2.2 0 1 1-1.9-2.18V9.96a5.2 5.2 0 1 0 4.8 5.18V9.2a6.4 6.4 0 0 0 3.5 1.04V7.3a3.5 3.5 0 0 1-3.5-3.5V3Z",
  youtube: "M23 12s0-3.2-.4-4.73a2.5 2.5 0 0 0-1.77-1.77C19.3 5.1 12 5.1 12 5.1s-7.3 0-8.83.4A2.5 2.5 0 0 0 1.4 7.27C1 8.8 1 12 1 12s0 3.2.4 4.73a2.5 2.5 0 0 0 1.77 1.77c1.53.4 8.83.4 8.83.4s7.3 0 8.83-.4a2.5 2.5 0 0 0 1.77-1.77C23 15.2 23 12 23 12Zm-13 3.2V8.8l5.5 3.2-5.5 3.2Z",
};

function SocialRow({ social }: { social: SiteSettings["social"] }) {
  const items = (Object.keys(SOCIAL_PATHS) as (keyof SiteSettings["social"])[])
    .map((k) => ({ k, href: social[k] }))
    .filter((x) => x.href);
  if (items.length === 0) return null;
  return (
    <div className="flex items-center gap-gutter-sm pt-1">
      {items.map(({ k, href }) => (
        <a
          key={k}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={k}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-blue text-on-dark-surface-muted transition-colors hover:bg-brand-blue hover:text-pure-white"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
            <path d={SOCIAL_PATHS[k]} />
          </svg>
        </a>
      ))}
    </div>
  );
}

export function Footer({ locale, dict, settings = DEFAULT_SETTINGS }: { locale: Locale; dict: Dictionary; settings?: SiteSettings }) {
  const navLinks = [
    { label: dict.nav.motorcycles, href: `/${locale}/catalog` },
    { label: dict.nav.installments, href: `/${locale}/installments` },
    { label: dict.nav.wholesale, href: `/${locale}#wholesale` },
    { label: dict.nav.branches, href: `/${locale}#branches` },
  ];
  const policies = [
    { label: dict.footer.financingPolicy, href: `/${locale}/installments` },
    { label: dict.footer.terms, href: `/${locale}/terms` },
    { label: dict.footer.privacy, href: `/${locale}/privacy` },
  ];

  return (
    <footer id="footer" className="relative overflow-hidden border-t border-brand-blue bg-midnight-navy text-on-dark-surface">
      <BrandWave className="top-0 left-0 h-24 w-full opacity-30" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-gutter-xl px-page-margin-mobile py-section-sm sm:px-page-margin-desktop lg:grid-cols-12">
        <div className="col-span-2 flex flex-col gap-gutter-md lg:col-span-4">
          <div className="self-start">
            <Image src={locale === "ar" ? "/brand/logo-ar.png" : "/brand/logo-en.png"} alt={dict.brand.name} width={208} height={158} className="h-16 w-auto object-contain" />
          </div>
          <p className="font-body text-body-sm text-on-dark-surface-muted">{dict.footer.tagline}</p>
        </div>

        <div className="flex flex-col gap-gutter-sm lg:col-span-3">
          <h3 className="font-label text-label-lg text-ice-blue">{dict.footer.navigation}</h3>
          {navLinks.map((l) => (
            <Link key={l.href + l.label} href={l.href} className="font-body text-body-sm text-on-dark-surface-muted hover:text-pure-white">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-gutter-sm lg:col-span-3">
          <h3 className="font-label text-label-lg text-ice-blue">{dict.footer.contactBranches}</h3>
          <p className="font-body text-body-sm text-on-dark-surface-muted">{dict.footer.hotline}</p>
          <p className="font-body text-body-sm text-on-dark-surface-muted">{dict.footer.whatsapp}</p>
          <p className="font-body text-body-sm text-on-dark-surface-muted">{dict.footer.email}</p>
          <SocialRow social={settings.social} />
        </div>

        <div className="flex flex-col gap-gutter-sm lg:col-span-2">
          <h3 className="font-label text-label-lg text-ice-blue">{dict.footer.policies}</h3>
          {policies.map((l) => (
            <Link key={l.href + l.label} href={l.href} className="font-body text-body-sm text-on-dark-surface-muted hover:text-pure-white">
              {l.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="relative border-t border-brand-blue py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-gutter-xs px-page-margin-mobile sm:flex-row sm:px-page-margin-desktop">
          <p className="font-body text-body-sm text-on-dark-surface-muted">{dict.footer.rights}</p>
          <p className="font-body text-body-sm text-on-dark-surface-muted">{dict.footer.priceNote}</p>
        </div>
      </div>
    </footer>
  );
}
