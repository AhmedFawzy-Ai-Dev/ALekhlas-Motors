/**
 * Approved installment / buy-now-pay-later partners the showroom works with.
 *
 * `accent` is only used for the branded placeholder wordmark shown until a real
 * logo image is supplied. Drop an official logo at `public/partners/<id>.webp`
 * (or .png/.svg) and set `logo` to that path to show the real artwork instead.
 * Logos remain the property of their respective owners.
 */
export interface FinancePartner {
  id: string;
  name: { en: string; ar: string };
  /** brand-ish accent for the placeholder wordmark chip */
  accent: string;
  /** optional served path to the real logo image (e.g. "/partners/valu.webp") */
  logo?: string;
}

export const financePartners: FinancePartner[] = [
  { id: "valu", name: { en: "ValU", ar: "فاليو" }, accent: "#7A2E8E", logo: "/partners/valu.svg" },
  { id: "contact", name: { en: "Contact", ar: "كونتكت" }, accent: "#E2231A", logo: "/partners/contact.svg" },
  { id: "aman", name: { en: "Aman", ar: "أمان" }, accent: "#F58220", logo: "/partners/aman.svg" },
  { id: "souhoola", name: { en: "Souhoola", ar: "سهولة" }, accent: "#0EA5A4", logo: "/partners/souhoola.svg" },
  { id: "mylo", name: { en: "Mylo", ar: "مايلو" }, accent: "#12B5A5", logo: "/partners/mylo.svg" },
  { id: "seven", name: { en: "Seven", ar: "سيفن" }, accent: "#B8860B", logo: "/partners/seven.svg" },
  { id: "halla", name: { en: "Halla", ar: "حالا" }, accent: "#E11D74", logo: "/partners/halla.svg" },
  { id: "clever", name: { en: "Clever", ar: "كليفر" }, accent: "#7C3AED", logo: "/partners/clever.svg" },
];
