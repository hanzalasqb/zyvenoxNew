import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { createContext } from "./_core/context";
import { createProjectBrief, getDb } from "./db";
import { projectBriefs } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("admin deletion procedures", () => {
  it("allows authenticated admin to delete a brief", async () => {
    const briefId = await createProjectBrief({
      clientEmail: `del_${Date.now()}@test.com`,
      clientName: "Delete Brief Test",
      projectTitle: "Brief To Delete",
      serviceCategory: "Cybersecurity",
      estimatedBudget: "$15k",
      estimatedTimeline: "3 weeks",
      briefDescription: "Brief to test admin deletion.",
    });
    expect(briefId).toBeGreaterThan(0);
    const ctx = await createContext({ req: {} as any, res: {} as any });
    const caller = appRouter.createCaller({ ...ctx, isAdminSession: true });
    const res = await caller.admin.deleteBrief({ briefId });
    expect(res).toEqual({ success: true, permanentlyDeleted: true });
    const db = await getDb();
    if (db) {
      const rows = await db.select().from(projectBriefs).where(eq(projectBriefs.id, briefId));
      expect(rows).toHaveLength(0);
    }
  });
});
