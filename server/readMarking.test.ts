import { describe, expect, it } from "vitest";
import { isBriefActivityUnread } from "../shared/briefWorkflow";

describe("brief read marking and unread state clearing", () => {
  it("marks activity as read for the correct viewer and clears unread badges", () => {
    const activityItem = {
      id: 101,
      briefId: 4,
      kind: "client_question",
      title: "Question",
      description: "Need feedback",
      clientReadAt: new Date(),
      adminReadAt: null,
      createdAt: new Date(),
    };

    expect(isBriefActivityUnread(activityItem, "admin")).toBe(true);
    expect(isBriefActivityUnread(activityItem, "client")).toBe(false);

    const markedAdmin = { ...activityItem, adminReadAt: new Date() };
    expect(isBriefActivityUnread(markedAdmin, "admin")).toBe(false);
  });
});
