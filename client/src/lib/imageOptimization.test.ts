import { describe, expect, it } from "vitest";
import { isCompressibleImage, optimizedFileName } from "./imageOptimization";

describe("image optimization helpers", () => {
  it("optimizes raster formats but leaves SVG out of the raster pipeline", () => {
    expect(isCompressibleImage({ type: "image/png" })).toBe(true);
    expect(isCompressibleImage({ type: "image/jpeg" })).toBe(true);
    expect(isCompressibleImage({ type: "image/svg+xml" })).toBe(false);
  });

  it("uses a predictable webp filename after optimization", () => {
    expect(optimizedFileName("hero-banner.PNG")).toBe("hero-banner.webp");
    expect(optimizedFileName("portrait.jpg")).toBe("portrait.webp");
  });
});
