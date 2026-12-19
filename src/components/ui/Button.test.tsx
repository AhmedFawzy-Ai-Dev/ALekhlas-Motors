import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { forwardRef } from "react";

// next/link needs the App Router context to render; stub it with a plain anchor.
vi.mock("next/link", () => ({
  default: forwardRef<HTMLAnchorElement, { href: string; children?: React.ReactNode }>(
    function Link({ href, children, ...rest }, ref) {
      return (
        <a ref={ref} href={href} {...rest}>
          {children}
        </a>
      );
    },
  ),
}));

import { Button } from "./Button";

describe("Button", () => {
  it("renders a <button> by default and fires onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Press</Button>);
    const btn = screen.getByRole("button", { name: "Press" });
    expect(btn.tagName).toBe("BUTTON");
    expect(btn).toHaveAttribute("type", "button");
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire onClick when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Nope
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Nope" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders an <a> with href instead of a button", () => {
    render(<Button href="/en/catalog">Catalog</Button>);
    const link = screen.getByRole("link", { name: "Catalog" });
    expect(link).toHaveAttribute("href", "/en/catalog");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("applies the variant's classes", () => {
    render(<Button variant="accent">Go</Button>);
    expect(screen.getByRole("button", { name: "Go" }).className).toContain("bg-accent");
  });
});
