import { describe, it, expect, afterEach, vi } from "vitest";

afterEach(() => {
  vi.resetModules();
  delete process.env.NEXT_PUBLIC_ENABLE_GENERIC_3D;
});

describe("resolveModel3D", () => {
  it("falls back to the generic demo model when generic previews are enabled (test env default)", async () => {
    const { resolveModel3D, has3DExperience } = await import("./model3d");
    const r = resolveModel3D("keeway", "whatever");
    // Manifest is empty by design, so with the generic gate on it resolves to 'generic'.
    expect(r.kind).toBe("generic");
    if (r.kind === "generic") expect(r.asset.src).toBeTruthy();
    expect(has3DExperience("keeway", "whatever")).toBe(true);
  });

  it("resolves to 'none' when generic previews are explicitly disabled", async () => {
    vi.resetModules();
    process.env.NEXT_PUBLIC_ENABLE_GENERIC_3D = "false";
    const { resolveModel3D, has3DExperience } = await import("./model3d");
    expect(resolveModel3D("keeway", "whatever").kind).toBe("none");
    expect(has3DExperience("keeway", "whatever")).toBe(false);
  });
});
