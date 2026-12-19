import { describe, it, expect } from "vitest";
import { cn } from "./cn";

/**
 * Regression tests for the tailwind-merge custom-token fix.
 *
 * Bug: the design system defines custom font-size tokens (text-label-lg, etc.).
 * Default tailwind-merge did not know them, so it treated a button variant's
 * color class (text-on-accent) and a size class (text-label-lg) as the same
 * `text-*` group and dropped the color — the electric-blue CTA fell back to
 * inherited white and failed WCAG contrast. `cn` now registers the font-size
 * tokens via extendTailwindMerge so color and size coexist.
 */
describe("cn() — custom font-size token handling", () => {
  it("keeps a custom text color alongside a custom text size (the CTA bug)", () => {
    const out = cn("bg-accent text-on-accent", "text-label-lg");
    expect(out).toContain("text-on-accent"); // color must survive
    expect(out).toContain("text-label-lg"); // size must survive
    expect(out).toContain("bg-accent");
  });

  it("reproduces the exact accent-button class composition", () => {
    // base + accent variant + lg size, as Button.tsx composes them
    const out = cn(
      "inline-flex items-center font-label rounded",
      "bg-accent text-on-accent hover:bg-ice-blue",
      "text-label-lg px-6 py-3.5",
    );
    expect(out).toContain("text-on-accent");
    expect(out).toContain("text-label-lg");
  });

  it("still resolves genuine font-size conflicts (last wins)", () => {
    expect(cn("text-label-md", "text-label-lg")).toBe("text-label-lg");
    expect(cn("text-body-sm", "text-headline-md")).toBe("text-headline-md");
  });

  it("still resolves genuine color conflicts (last wins)", () => {
    expect(cn("text-on-accent", "text-on-primary")).toBe("text-on-primary");
  });

  it("resolves standard Tailwind conflicts normally", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("keeps every other custom size token distinct from color", () => {
    for (const size of [
      "text-display-lg",
      "text-headline-sm",
      "text-body-lg",
      "text-label-sm",
      "text-arabic-headline",
    ]) {
      const out = cn(`text-on-accent ${size}`);
      expect(out).toContain("text-on-accent");
      expect(out).toContain(size);
    }
  });
});
