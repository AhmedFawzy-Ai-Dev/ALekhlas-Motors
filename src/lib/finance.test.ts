import { describe, it, expect } from "vitest";
import { calculateInstallment, financeConfig } from "./finance";

describe("calculateInstallment", () => {
  it("computes down payment, principal and monthly from the flat factor", () => {
    const r = calculateInstallment(100_000, 30, 24);
    expect(r.downPayment).toBe(30_000);
    expect(r.principal).toBe(70_000);
    // round(70000 * 1.23 / 24) = round(3587.5) = 3588
    expect(r.monthly).toBe(3588);
    expect(r.term).toBe(24);
    expect(r.cashPrice).toBe(100_000);
    expect(r.downPaymentPct).toBe(30);
  });

  it("treats a zero down payment as financing the whole price", () => {
    const r = calculateInstallment(120_000, 0, 12);
    expect(r.downPayment).toBe(0);
    expect(r.principal).toBe(120_000);
    expect(r.monthly).toBe(Math.round((120_000 * financeConfig.flatFactor) / 12));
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
      flatFactor: 1,
    });
    expect(r.downPayment).toBe(50_000);
    expect(r.principal).toBe(50_000);
    expect(r.monthly).toBe(5_000); // 50000 * 1 / 10
  });

  it("keeps the default config coherent", () => {
    expect(financeConfig.terms).toContain(financeConfig.defaultTerm);
    expect(financeConfig.flatFactor).toBeGreaterThanOrEqual(1);
    expect(financeConfig.downPayment.min).toBeLessThanOrEqual(financeConfig.downPayment.default);
    expect(financeConfig.downPayment.default).toBeLessThanOrEqual(financeConfig.downPayment.max);
  });
});
