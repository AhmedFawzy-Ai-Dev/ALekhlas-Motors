import { describe, it, expect } from "vitest";
import { lt } from "./localize";

describe("lt", () => {
  it("returns the string for the active locale", () => {
    expect(lt({ en: "Home", ar: "الرئيسية" }, "ar")).toBe("الرئيسية");
    expect(lt({ en: "Home", ar: "الرئيسية" }, "en")).toBe("Home");
  });

  it("falls back to English when the locale value is missing", () => {
    expect(lt({ en: "Home" } as { en: string; ar: string }, "ar")).toBe("Home");
  });
});
