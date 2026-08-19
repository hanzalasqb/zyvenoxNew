import { describe, expect, it } from "vitest";
import { markBriefActivityReadForClient, markBriefActivityReadForAdmin } from "./db";
import { isBriefActivityUnread } from "../shared/briefWorkflow";

describe("database read marking helpers", () => {
  it("defines markBriefActivityReadForClient and markBriefActivityReadForAdmin database helpers", () => {
    expect(typeof markBriefActivityReadForClient).toBe("function");
    expect(typeof markBriefActivityReadForAdmin).toBe("function");
  });

  it("updates unread activity state correctly when read timestamps are applied", () => {
    const activity = {
      id: 50,
      briefId: 2,
      kind: "admin_reply",
      title: "Update",
      description: "Progress update",
      clientReadAt: null as Date | null,
      adminReadAt: new Date(),
      createdAt: new Date(),
    };

    expect(isBriefActivityUnread(activity, "client")).toBe(true);
    activity.clientReadAt = new Date();
    expect(isBriefActivityUnread(activity, "client")).toBe(false);
  });
});
