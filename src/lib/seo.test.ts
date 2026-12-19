import { describe, it, expect } from "vitest";
import { buildPageMetadata } from "./seo";

describe("buildPageMetadata", () => {
  it("sets a per-page canonical and en/ar/x-default hreflang", () => {
    const m = buildPageMetadata({ locale: "ar", path: "/catalog", siteName: "ALEKHLAS", description: "D" });
    expect(m.alternates?.canonical).toBe("/ar/catalog");
    expect(m.alternates?.languages).toEqual({
      en: "/en/catalog",
      ar: "/ar/catalog",
      "x-default": "/en/catalog",
    });
  });

  it("builds Open Graph with the right url, locale and default 1200x630 image", () => {
    const m = buildPageMetadata({ locale: "ar", path: "/catalog", siteName: "ALEKHLAS", description: "D" });
    const og = m.openGraph as { url?: string; locale?: string; images?: Array<{ url: string; width?: number }> };
    expect(og.url).toBe("/ar/catalog");
    expect(og.locale).toBe("ar_EG");
    expect(og.images?.[0]?.url).toBe("/brand/og-cover.png");
    expect(og.images?.[0]?.width).toBe(1200);
  });

  it("maps en locale to en_US and uses summary_large_image", () => {
    const m = buildPageMetadata({ locale: "en", path: "", siteName: "ALEKHLAS", description: "D" });
    expect((m.openGraph as { locale?: string }).locale).toBe("en_US");
    expect((m.twitter as { card?: string }).card).toBe("summary_large_image");
    expect(m.alternates?.canonical).toBe("/en");
  });

  it("respects a custom image when provided", () => {
    const m = buildPageMetadata({
      locale: "en",
      path: "/x",
      siteName: "A",
      description: "D",
      image: "/brand/custom.png",
    });
    expect((m.twitter as { images?: string[] }).images?.[0]).toBe("/brand/custom.png");
  });
});
