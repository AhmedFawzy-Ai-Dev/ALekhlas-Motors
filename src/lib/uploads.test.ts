import { describe, it, expect } from "vitest";
import { pickFromIndex, uploadKey, modelKey, type UploadsIndex } from "./uploads";

const index: UploadsIndex = {
  "haojiang/z250/navy/front": "/api/media/haojiang/z250/navy/front.webp",
  "haojiang/z250/navy/side": "/api/media/haojiang/z250/navy/side.webp",
  "haojiang/z250/silver/front": "/api/media/haojiang/z250/silver/front.webp",
};

describe("uploadKey / modelKey", () => {
  it("build canonical keys", () => {
    expect(uploadKey("b", "m", "c", "a")).toBe("b/m/c/a");
    expect(modelKey("b", "m")).toBe("b/m");
  });
});

describe("pickFromIndex", () => {
  it("returns the exact color+angle match when present", () => {
    expect(pickFromIndex(index, "haojiang", "z250", "navy", "side")).toBe(
      "/api/media/haojiang/z250/navy/side.webp",
    );
  });

  it("falls back to any angle of the requested color", () => {
    // 'rear' not uploaded for navy → any navy image.
    expect(pickFromIndex(index, "haojiang", "z250", "navy", "rear")).toMatch(
      /\/haojiang\/z250\/navy\//,
    );
  });

  it("falls back to any image of the model when the color has none", () => {
    expect(pickFromIndex(index, "haojiang", "z250", "matte", "front")).toMatch(
      /\/haojiang\/z250\//,
    );
  });

  it("returns null when nothing matches the model", () => {
    expect(pickFromIndex(index, "keeway", "rkz", "blue", "front")).toBeNull();
  });
});
