import { describe, expect, it } from "vitest";
import { canAccessClientPortal, getClientAccessMessage } from "./clientAccountPolicy";

describe("client account approval policy", () => {
  it("allows only approved active accounts into the portal", () => {
    expect(canAccessClientPortal("active")).toBe(true);
    expect(canAccessClientPortal("pending")).toBe(false);
    expect(canAccessClientPortal("suspended")).toBe(false);
  });

  it("provides clear approval and suspension feedback", () => {
    expect(getClientAccessMessage("pending")).toContain("awaiting administrator approval");
    expect(getClientAccessMessage("suspended")).toContain("suspended");
  });
});
