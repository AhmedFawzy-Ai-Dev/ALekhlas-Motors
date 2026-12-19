import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge, StatusBadge } from "./Badge";
import { getDictionary } from "@/i18n/getDictionary";

const dict = getDictionary("en");

describe("StatusBadge", () => {
  it("shows the localized label and in-stock styling", () => {
    render(<StatusBadge status="in-stock" dict={dict} />);
    const el = screen.getByText(dict.common.inStock);
    expect(el.className).toContain("success-container");
  });

  it("uses warning styling for limited stock", () => {
    render(<StatusBadge status="limited" dict={dict} />);
    expect(screen.getByText(dict.common.limited).className).toContain("warning-container");
  });
});

describe("Badge", () => {
  it("renders children and the tone classes", () => {
    render(<Badge tone="accent">Partner</Badge>);
    const el = screen.getByText("Partner");
    expect(el.className).toContain("text-accent");
  });
});
