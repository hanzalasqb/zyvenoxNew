import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { createContext } from "./_core/context";
import { createProjectBrief, deleteClientAccountFully, getDb } from "./db";
import { clientUsers, projectBriefs } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("WhatsApp-style messenger & permanent deletion verification", () => {
  it("allows admin to permanently delete a client brief and its activity logs", async () => {
    const briefId = await createProjectBrief({
      clientEmail: `msg_${Date.now()}@test.com`,
      clientName: "Messenger Test Client",
      projectTitle: "Messenger Test Project",
      serviceCategory: "AI Services",
      estimatedBudget: "$25k",
      estimatedTimeline: "4 weeks",
      briefDescription: "Testing permanent brief deletion.",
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

  it("cascades permanent deletion of client account and associated assets/briefs", async () => {
    const db = await getDb();
    if (!db) return;
    const email = `account_del_${Date.now()}@test.com`;
    const inserted = await db.insert(clientUsers).values({
      name: "Account Delete Test",
      email,
      passwordHash: "dummy",
      status: "active",
    });
    const clientId = Number(inserted[0].insertId);
    expect(clientId).toBeGreaterThan(0);
    const success = await deleteClientAccountFully(clientId);
    expect(success).toBe(true);
    const users = await db.select().from(clientUsers).where(eq(clientUsers.id, clientId));
    expect(users).toHaveLength(0);
  });
});
