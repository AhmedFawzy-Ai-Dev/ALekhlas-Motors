import { describe, it, expect } from "vitest";
import { calculateInstallment, financeConfig } from "./finance";

describe("calculateInstallment", () => {
  it("applies the term's office markup to the financed balance", () => {
    const r = calculateInstallment(100_000, 30, 24);
    expect(r.downPayment).toBe(30_000);
    expect(r.principal).toBe(70_000);
    expect(r.markupPct).toBe(80); // 24 months → +80%
    expect(r.financedTotal).toBe(126_000); // 70000 * 1.8
    expect(r.monthly).toBe(5_250); // 126000 / 24
    expect(r.totalPayable).toBe(156_000); // 30000 + 126000
    expect(r.term).toBe(24);
    expect(r.cashPrice).toBe(100_000);
    expect(r.downPaymentPct).toBe(30);
  });

  it("uses the matching markup for a shorter term", () => {
    const r = calculateInstallment(120_000, 0, 12);
    expect(r.downPayment).toBe(0);
    expect(r.principal).toBe(120_000);
    expect(r.markupPct).toBe(40); // 12 months → +40%
    expect(r.financedTotal).toBe(168_000); // 120000 * 1.4
    expect(r.monthly).toBe(14_000); // 168000 / 12
  });

  it("rounds the down payment to the nearest pound", () => {
    const r = calculateInstallment(99_999, 30, 24);
    expect(r.downPayment).toBe(30_000); // round(29999.7)
    expect(r.principal).toBe(69_999);
  });

  it("falls back to the default term when term is zero or negative", () => {
    expect(calculateInstallment(100_000, 30, 0).term).toBe(financeConfig.defaultTerm);
    expect(calculateInstallment(100_000, 30, -5).term).toBe(financeConfig.defaultTerm);
  });

  it("honours a custom finance config", () => {
    const r = calculateInstallment(100_000, 50, 10, {
      terms: [10],
      defaultTerm: 10,
      downPayment: { min: 0, max: 100, step: 10, default: 50 },
      termMarkupPct: { 10: 0 },
    });
    expect(r.downPayment).toBe(50_000);
    expect(r.principal).toBe(50_000);
    expect(r.markupPct).toBe(0);
    expect(r.monthly).toBe(5_000); // 50000 * 1.0 / 10
  });

  it("markup rises with the repayment term (≈40% a year)", () => {
    const markups = financeConfig.terms.map((t) => calculateInstallment(100_000, 20, t).markupPct);
    const sorted = [...markups].sort((a, b) => a - b);
    expect(markups).toEqual(sorted); // non-decreasing with term
    expect(calculateInstallment(100_000, 20, 6).markupPct).toBe(20);
    expect(calculateInstallment(100_000, 20, 12).markupPct).toBe(40);
    expect(calculateInstallment(100_000, 20, 18).markupPct).toBe(60);
    expect(calculateInstallment(100_000, 20, 24).markupPct).toBe(80);
  });

  it("keeps the default config coherent", () => {
    expect(financeConfig.terms).toContain(financeConfig.defaultTerm);
    expect(financeConfig.downPayment.min).toBe(20); // the office's minimum down payment
    expect(financeConfig.downPayment.min).toBeLessThanOrEqual(financeConfig.downPayment.default);
    expect(financeConfig.downPayment.default).toBeLessThanOrEqual(financeConfig.downPayment.max);
    for (const t of financeConfig.terms) {
      expect(financeConfig.termMarkupPct[t]).toBeGreaterThanOrEqual(0);
    }
  });
});
