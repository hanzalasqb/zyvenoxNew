import { describe, expect, it } from "vitest";
import { canClientAccessBrief, canClientAttachToBrief, canClientMarkBriefRead } from "./briefAccessPolicy";

describe("client brief access boundaries", () => {
  it("allows the owning client to access a brief", () => {
    expect(canClientAccessBrief(12, 12)).toBe(true);
    expect(canClientAttachToBrief(12, 12)).toBe(true);
    expect(canClientMarkBriefRead(12, 12)).toBe(true);
  });

  it("rejects another client and unowned briefs", () => {
    expect(canClientAccessBrief(12, 13)).toBe(false);
    expect(canClientAttachToBrief(12, 13)).toBe(false);
    expect(canClientMarkBriefRead(null, 13)).toBe(false);
  });
});
