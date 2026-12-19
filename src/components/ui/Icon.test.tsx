import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Icon, type IconName } from "./Icon";

describe("Icon", () => {
  it("renders an svg for a registered icon", () => {
    const { container } = render(<Icon name="Check" className="h-4 w-4" />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg).toHaveClass("h-4", "w-4");
    expect(svg).toHaveAttribute("aria-hidden");
  });

  it("falls back to a default icon for an unknown name without crashing", () => {
    const { container } = render(<Icon name={"TotallyNotAnIcon" as IconName} />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
