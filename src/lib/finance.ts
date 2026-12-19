/**
 * Configurable financing rules.
 *
 * IMPORTANT: These are INDICATIVE planning estimates only — not real interest
 * rates, fees, or financing offers. The dealership's actual policies, down-payment
 * terms, and approval criteria govern any real quotation. The single "flat factor"
 * mirrors the original approved calculator (principal * factor / term) and is kept
 * as one editable constant so the business can adjust it without touching UI code.
 */
export interface FinanceConfig {
  /** allowed repayment terms in months */
  terms: number[];
  /** default selected term */
  defaultTerm: number;
  /** down-payment percentage bounds + step */
  downPayment: { min: number; max: number; step: number; default: number };
  /**
   * Flat cost factor applied to the financed principal before dividing by term.
   * 1.0 = no markup. Matches the approved reference calculator (1.23).
   * This is a placeholder business rule, not a published rate.
   */
  flatFactor: number;
}

export const financeConfig: FinanceConfig = {
  terms: [6, 12, 18, 24],
  defaultTerm: 24,
  downPayment: { min: 20, max: 60, step: 5, default: 30 },
  flatFactor: 1.23,
};

export interface InstallmentBreakdown {
  cashPrice: number;
  downPaymentPct: number;
  downPayment: number;
  principal: number;
  term: number;
  monthly: number;
}

export function calculateInstallment(
  cashPrice: number,
  downPaymentPct: number,
  term: number,
  config: FinanceConfig = financeConfig,
): InstallmentBreakdown {
  const safeTerm = term > 0 ? term : config.defaultTerm;
  const downPayment = Math.round(cashPrice * (downPaymentPct / 100));
  const principal = cashPrice - downPayment;
  const monthly = Math.round((principal * config.flatFactor) / safeTerm);
  return {
    cashPrice,
    downPaymentPct,
    downPayment,
    principal,
    term: safeTerm,
    monthly,
  };
}
