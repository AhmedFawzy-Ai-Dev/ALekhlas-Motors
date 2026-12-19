import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { BrandWave } from "@/components/cinematic/AeroShapes";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const navLinks = [
    { label: dict.nav.motorcycles, href: `/${locale}/catalog` },
    { label: dict.nav.installments, href: `/${locale}/installments` },
    { label: dict.nav.wholesale, href: `/${locale}#wholesale` },
    { label: dict.nav.branches, href: `/${locale}#branches` },
  ];
  const policies = [
    { label: dict.footer.financingPolicy, href: `/${locale}/installments` },
    { label: dict.footer.warranty, href: `/${locale}#footer` },
    { label: dict.footer.privacy, href: `/${locale}#footer` },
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
