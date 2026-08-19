import { describe, expect, it } from "vitest";
import { BRIEF_STATUSES, briefStageProgress, isBriefActivityUnread } from "../shared/briefWorkflow";

describe("brief workflow presentation rules", () => {
  it("maps every delivery stage to an understandable progress percentage", () => {
    expect(BRIEF_STATUSES).toEqual(["Under Review", "Architectural Review", "In Development", "Completed"]);
    expect(briefStageProgress("Under Review")).toBe(0);
    expect(briefStageProgress("In Development")).toBe(67);
    expect(briefStageProgress("Completed")).toBe(100);
  });

  it("keeps unread state scoped to the viewer", () => {
    expect(isBriefActivityUnread({ kind: "client_question", clientReadAt: new Date(), adminReadAt: null }, "admin")).toBe(true);
    expect(isBriefActivityUnread({ kind: "admin_reply", clientReadAt: null, adminReadAt: new Date() }, "client")).toBe(true);
    expect(isBriefActivityUnread({ kind: "submitted", clientReadAt: null, adminReadAt: null }, "admin")).toBe(false);
  });
});
