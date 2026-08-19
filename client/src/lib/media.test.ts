import { describe, expect, it } from "vitest";
import { localGalleryPaths, localMediaPath, serializeLocalGallery } from "./media";

describe("local media path helpers", () => {
  it("accepts only same-origin local media paths", () => {
    expect(localMediaPath("/api/media/123-logo.png")).toBe("/api/media/123-logo.png");
    expect(localMediaPath("https://example.com/logo.png")).toBe("");
    expect(localMediaPath("/manus-storage/old.png")).toBe("");
  });

  it("serializes galleries as newline-delimited local paths", () => {
    const serialized = serializeLocalGallery(["/api/media/a.png", "https://example.com/remote.png", "/api/media/b.webp"]);
    expect(serialized).toBe("/api/media/a.png\n/api/media/b.webp");
    expect(localGalleryPaths(serialized)).toEqual(["/api/media/a.png", "/api/media/b.webp"]);
  });

  it("ignores invalid entries and preserves valid local newline-delimited paths", () => {
    expect(localGalleryPaths("/api/media/a.png\nhttps://example.com/remote.png\n/api/media/b.webp")).toEqual(["/api/media/a.png", "/api/media/b.webp"]);
  });
});
