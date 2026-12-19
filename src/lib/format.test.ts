import { describe, it, expect } from "vitest";
import { formatNumber, formatEGP, formatMonthly } from "./format";

describe("formatNumber", () => {
  it("groups thousands for English", () => {
    expect(formatNumber(1_000_000, "en")).toBe("1,000,000");
    expect(formatNumber(118_500, "en")).toBe("118,500");
  });

  it("drops fractional digits", () => {
    expect(formatNumber(1234.9, "en")).toBe("1,235");
  });
});

describe("formatEGP", () => {
  it("prefixes EGP in English", () => {
    expect(formatEGP(118_500, "en")).toBe("EGP 118,500");
  });

  it("suffixes the Arabic currency marker", () => {
    expect(formatEGP(100, "ar").endsWith("ج.م")).toBe(true);
  });
});

describe("formatMonthly", () => {
  it("formats the English monthly label", () => {
    expect(formatMonthly(4_250, "en")).toBe("EGP 4,250 / mo");
  });

  it("formats the Arabic monthly label", () => {
    expect(formatMonthly(4_250, "ar").includes("/ شهر")).toBe(true);
  });
});
