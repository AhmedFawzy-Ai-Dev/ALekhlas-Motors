import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { financePartners } from "@/data/financePartners";
import { Icon } from "@/components/ui/Icon";

/**
 * The approved installment partners the showroom works with, shown as a logo wall
 * (branded wordmark placeholders until real logos are supplied — see
 * financePartners.ts), plus the "all banks / Visa" note and the in-showroom
 * installment-office terms. Server component; text comes from the dictionary.
 */
export function FinancePartners({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.partners;
  const name = (p: { en: string; ar: string }) => (locale === "ar" ? p.ar : p.en);

  return (
    <section className="bg-surface-container-low py-section-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md uppercase text-primary">{t.eyebrow}</span>
          <h2 className="font-title text-title-lg text-on-surface sm:text-headline-sm">{t.title}</h2>
          <p className="max-w-3xl font-body text-body-md text-on-surface-variant">{t.subtitle}</p>
        </div>

        {/* Logo wall */}
        <div className="flex flex-col gap-gutter-md">
          <h3 className="font-label text-label-md uppercase text-on-surface-variant">{t.bnplTitle}</h3>
          <ul className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
            {financePartners.map((p) => (
              <li
                key={p.id}
                className="flex h-24 items-center justify-center rounded-md border border-outline-variant bg-surface p-gutter-md shadow-sm"
              >
                {p.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.logo} alt={name(p.name)} className="max-h-12 w-auto object-contain" />
                ) : (
                  <span
                    className="font-display text-title-md tracking-tight sm:text-title-lg"
                    style={{ color: p.accent }}
                  >
                    {name(p.name)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Banks & Visa + in-showroom office */}
        <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
          <div className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface p-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <Icon name="CreditCard" className="h-6 w-6 shrink-0 text-primary" />
              <h3 className="font-title text-title-md text-on-surface">{t.banksTitle}</h3>
            </div>
            <div className="flex items-center gap-gutter-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/partners/visa.svg" alt="Visa" className="h-8 w-auto" />
              <span className="rounded border border-outline-variant px-3 py-1.5 font-title text-title-md text-on-surface">
                {t.banksName}
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">{t.banksNote}</p>
          </div>

          <div className="flex flex-col gap-gutter-sm rounded-md border border-primary bg-primary-container p-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <Icon name="Store" className="h-6 w-6 shrink-0 text-primary" />
              <h3 className="font-title text-title-md text-on-surface">{t.showroomTitle}</h3>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">{t.showroomNote}</p>
          </div>
        </div>

        <p className="font-body text-body-sm text-on-surface-variant">{t.disclaimer}</p>
      </div>
    </section>
  );
}
