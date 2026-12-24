/**
 * Configurable financing rules for the in-showroom installment office.
 *
 * IMPORTANT: These are INDICATIVE planning estimates only — not real interest
 * rates, fees, or financing offers. The dealership's actual policies, down-payment
 * terms, and approval criteria govern any real quotation.
 *
 * Business rule (ALEKHLAS showroom office): the office finances the balance after
 * the down payment and adds a term-based markup — 20% over 6 months, 40% over a
 * year, 60% over a year and a half, 80% over two years (i.e. ~40% a year). The
 * minimum down payment is 20% of the cash price. All of it is editable here
 * without touching UI code.
 */
export interface FinanceConfig {
  /** allowed repayment terms in months */
  terms: number[];
  /** default selected term */
  defaultTerm: number;
  /** down-payment percentage bounds + step (min = the office's minimum down payment) */
  downPayment: { min: number; max: number; step: number; default: number };
  /**
   * The installment office's markup percentage per term, applied to the financed
   * principal (cash price − down payment). e.g. { 12: 40 } adds 40% over a year.
   * A placeholder business rule, not a published rate.
   */
  termMarkupPct: Record<number, number>;
}

export const financeConfig: FinanceConfig = {
  terms: [6, 12, 18, 24],
  defaultTerm: 24,
  downPayment: { min: 20, max: 60, step: 5, default: 20 },
  termMarkupPct: { 6: 20, 12: 40, 18: 60, 24: 80 },
};

export interface InstallmentBreakdown {
  cashPrice: number;
  downPaymentPct: number;
  downPayment: number;
  /** financed balance before the office markup */
  principal: number;
  term: number;
  /** office markup % for the chosen term */
  markupPct: number;
  /** financed balance after the markup (what is split over the term) */
  financedTotal: number;
  monthly: number;
  /** total the customer pays overall: down payment + financed total */
  totalPayable: number;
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
  const markupPct = config.termMarkupPct[safeTerm] ?? 0;
  const financedTotal = Math.round(principal * (1 + markupPct / 100));
  const monthly = Math.round(financedTotal / safeTerm);
  const totalPayable = downPayment + financedTotal;
  return {
    cashPrice,
    downPaymentPct,
    downPayment,
    principal,
    term: safeTerm,
    markupPct,
    financedTotal,
    monthly,
    totalPayable,
  };
}
