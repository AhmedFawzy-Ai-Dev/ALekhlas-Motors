import type { Locale } from "@/types";

const LOCALE_TAG: Record<Locale, string> = {
  en: "en-EG",
  ar: "ar-EG",
};

/** Format an integer with locale-aware grouping (tabular friendly). */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(LOCALE_TAG[locale], {
    maximumFractionDigits: 0,
  }).format(value);
}

/** Format an EGP price, e.g. "EGP 118,500" / "ج.م ١١٨٬٥٠٠". */
export function formatEGP(value: number, locale: Locale): string {
  const n = formatNumber(value, locale);
  return locale === "ar" ? `${n} ج.م` : `EGP ${n}`;
}

/** Monthly installment label, e.g. "EGP 4,250 / mo". */
export function formatMonthly(value: number, locale: Locale): string {
  const n = formatNumber(value, locale);
  return locale === "ar" ? `${n} ج.م / شهر` : `EGP ${n} / mo`;
}
