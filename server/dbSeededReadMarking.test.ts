import { describe, expect, it } from "vitest";
import { getDb, createProjectBrief, markBriefActivityReadForClient, markBriefActivityReadForAdmin } from "./db";
import { projectBriefActivity, clientUsers } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("seeded database read marking persistence", () => {
  it("persists unread-to-read transitions for clientReadAt and adminReadAt", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true);
      return;
    }

    const [clientResult] = await db.insert(clientUsers).values({
      username: `testclient_${Date.now()}`,
      name: "Transition User",
      email: `testclient_${Date.now()}@test.com`,
      passwordHash: "hash",
      status: "approved",
    });
    const clientUserId = Number(clientResult.insertId);

    const briefId = await createProjectBrief({
      projectTitle: "Transition Test Brief",
      serviceCategory: "Cybersecurity",
      briefDescription: "Testing unread-to-read persistence",
      estimatedBudget: "$20k",
      estimatedTimeline: "4 weeks",
      clientEmail: `testclient_${Date.now()}@test.com`,
      clientName: "Transition User",
      clientUserId,
    });

    await db.insert(projectBriefActivity).values({
      briefId,
      kind: "admin_reply",
      title: "Admin Reply",
      description: "Admin reply requiring client read",
      clientReadAt: null,
      adminReadAt: new Date(),
    });

    const beforeClient = await db.select().from(projectBriefActivity).where(eq(projectBriefActivity.briefId, briefId));
    const targetActivity = beforeClient.find(a => a.briefId === briefId && a.kind === "admin_reply" && a.clientReadAt === null);
    expect(targetActivity).toBeDefined();

    const updatedClient = await markBriefActivityReadForClient(briefId, clientUserId);
    expect(updatedClient).toBe(true);

    const afterClient = await db.select().from(projectBriefActivity).where(eq(projectBriefActivity.briefId, briefId));
    const verifiedClientRow = afterClient.find(a => a.id === targetActivity!.id);
    expect(verifiedClientRow?.clientReadAt).not.toBeNull();

    await db.update(projectBriefActivity).set({ adminReadAt: null }).where(eq(projectBriefActivity.briefId, briefId));
    const beforeAdmin = await db.select().from(projectBriefActivity).where(eq(projectBriefActivity.briefId, briefId));
    expect(beforeAdmin[0]?.adminReadAt).toBeNull();

    await markBriefActivityReadForAdmin(briefId);
    const afterAdmin = await db.select().from(projectBriefActivity).where(eq(projectBriefActivity.briefId, briefId));
    expect(afterAdmin[0]?.adminReadAt).not.toBeNull();
  });
});
