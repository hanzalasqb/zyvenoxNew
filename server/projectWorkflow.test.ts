import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { createContext } from "./_core/context";
import {
  createProjectBrief,
  deleteAssetByAdmin,
  deleteClientAsset,
  getDb,
  getBriefsByClientId,
} from "./db";
import { deleteLocalMedia } from "./mediaProxy";
import { clientAssets, clientUsers, projectBriefActivity, projectBriefs } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { briefStageProgress } from "@shared/briefWorkflow";

describe("client/admin project workflow", () => {
  it("requires an authenticated admin to start a project", async () => {
    const ctx = await createContext({ req: {} as any, res: {} as any });
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.startProject({ briefId: 1 })).rejects.toThrow();
  });

  it("moves an under-review brief into architectural review when an admin starts it", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true);
      return;
    }
    const briefId = await createProjectBrief({
      clientEmail: `workflow_${Date.now()}@test.com`,
      clientName: "Workflow Test Client",
      projectTitle: "Admin Start Project Test",
      serviceCategory: "Full-Stack",
      estimatedBudget: "$10k",
      estimatedTimeline: "2 weeks",
      briefDescription: "A seeded brief used to verify the admin project start path.",
    });
    expect(briefId).toBeGreaterThan(0);
    const ctx = await createContext({ req: {} as any, res: {} as any });
    const caller = appRouter.createCaller({ ...ctx, isAdminSession: true });
    const response = await caller.admin.startProject({ briefId, note: "Architecture work is now underway." });
    expect(response).toEqual({ success: true, status: "Architectural Review" });
    expect(briefStageProgress(response.status)).toBe(33);
    const briefRows = await db.select().from(projectBriefs).where(eq(projectBriefs.id, briefId));
    expect(briefRows[0]?.status).toBe("Architectural Review");
    const activityRows = await db.select().from(projectBriefActivity).where(eq(projectBriefActivity.briefId, briefId));
    expect(activityRows.some((activity) => activity.kind === "milestone" && activity.title.includes("Architectural Review"))).toBe(true);
    await db.delete(projectBriefActivity).where(eq(projectBriefActivity.briefId, briefId));
    await db.delete(projectBriefs).where(eq(projectBriefs.id, briefId));
  });

  it("shares admin files into the client brief without allowing client deletion", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true);
      return;
    }
    const unique = Date.now();
    const [clientInsert] = await db.insert(clientUsers).values({
      email: `share_${unique}@test.com`,
      passwordHash: "test-hash",
      name: "Shared File Client",
      status: "active",
    });
    const clientUserId = Number(clientInsert.insertId);
    const briefId = await createProjectBrief({
      clientUserId,
      clientEmail: `share_${unique}@test.com`,
      clientName: "Shared File Client",
      projectTitle: "Shared File Test Brief",
      serviceCategory: "AI Systems",
      estimatedBudget: "$12k",
      estimatedTimeline: "3 weeks",
      briefDescription: "A seeded brief used to verify two-way file exchange.",
    });
    expect(briefId).toBeGreaterThan(0);
    const ctx = await createContext({ req: {} as any, res: {} as any });
    const caller = appRouter.createCaller({ ...ctx, isAdminSession: true });
    const fileBytes = Buffer.from("architecture notes");
    const shareResponse = await caller.admin.adminShareAsset({
      briefId,
      fileName: "architecture-notes.pdf",
      fileBase64: fileBytes.toString("base64"),
      fileSize: fileBytes.byteLength,
      mimeType: "application/pdf",
    });
    expect(shareResponse.success).toBe(true);
    const assetId = shareResponse.assetId;
    expect(assetId).toBeGreaterThan(0);
    const portalBrief = await getBriefsByClientId(clientUserId);
    expect(portalBrief[0]?.assets?.some((asset) => asset.id === assetId && asset.uploadedBy === "admin")).toBe(true);
    expect(portalBrief[0]?.activity?.some((activity) => activity.kind === "admin_reply" && activity.description.includes("architecture-notes.pdf"))).toBe(true);
    await deleteClientAsset(assetId, clientUserId);
    const protectedAsset = await db.select().from(clientAssets).where(eq(clientAssets.id, assetId));
    expect(protectedAsset).toHaveLength(1);
    const storedFile = protectedAsset[0]?.fileUrl.startsWith("/api/media/") ? protectedAsset[0].fileUrl.replace("/api/media/", "") : "";
    if (storedFile) deleteLocalMedia(storedFile);
    await deleteAssetByAdmin(assetId);
    await db.delete(projectBriefActivity).where(eq(projectBriefActivity.briefId, briefId));
    await db.delete(projectBriefs).where(eq(projectBriefs.id, briefId));
    await db.delete(clientUsers).where(eq(clientUsers.id, clientUserId));
  });
});
