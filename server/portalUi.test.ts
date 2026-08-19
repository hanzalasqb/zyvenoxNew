import { describe, expect, it } from "vitest";
import { briefStageProgress } from "@shared/briefWorkflow";

describe("portal UI and brief presentation logic", () => {
  it("calculates accurate milestone progress percentages for all brief statuses", () => {
    expect(briefStageProgress("Under Review")).toBe(0);
    expect(briefStageProgress("Architectural Review")).toBe(33);
    expect(briefStageProgress("In Development")).toBe(67);
    expect(briefStageProgress("Completed")).toBe(100);
  });

  it("computes at-a-glance summary counts correctly for attachments and admin chat events", () => {
    const mockBrief = {
      status: "In Development",
      assets: [{ id: 1, fileName: "spec.pdf" }, { id: 2, fileName: "design.png" }],
      activity: [
        { kind: "submitted", title: "Submitted", description: "Brief submitted" },
        { kind: "admin_reply", title: "Admin Reply", description: "Update posted" },
      ],
    };
    const attachmentCount = (mockBrief.assets ?? []).length;
    const messageCount = (mockBrief.activity ?? []).filter((event: any) => event.kind !== "submitted").length;
    const progressPct = briefStageProgress(mockBrief.status);

    expect(attachmentCount).toBe(2);
    expect(messageCount).toBe(1);
    expect(progressPct).toBe(67);
  });
});
