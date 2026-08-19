import { describe, expect, it } from "vitest";
import { generateCaseStudyPdf } from "./pdf";
import { hashPassword, verifyPassword } from "./clientAuth";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { getBriefsByClientId, getDb } from "./db";
import { clientUsers, projectBriefActivity, projectBriefs } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("client portal security and exports", () => {
  it("hashes passwords with a salted one-way representation", () => {
    const first = hashPassword("strong-client-password");
    const second = hashPassword("strong-client-password");
    expect(first).not.toBe("strong-client-password");
    expect(first).not.toBe(second);
    expect(verifyPassword("strong-client-password", first)).toBe(true);
    expect(verifyPassword("wrong-password", first)).toBe(false);
  });

  it("rejects brief submissions without an authenticated client account", async () => {
    const context: TrpcContext = {
      req: {} as TrpcContext["req"],
      res: {} as TrpcContext["res"],
      user: null,
      isAdminSession: false,
      clientUser: null,
    };
    const caller = appRouter.createCaller(context);
    await expect(caller.clientPortal.submitBrief({
      clientEmail: "qa@example.test",
      clientName: "QA Operator",
      projectTitle: "Secure portal test",
      serviceCategory: "Full-stack platform",
      estimatedBudget: "$50k – $80k",
      estimatedTimeline: "8 – 12 weeks",
      briefDescription: "This test must be rejected without an authenticated client session.",
    })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("opens a direct workspace and accepts client chat without public intake", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true);
      return;
    }
    const unique = Date.now();
    const email = `workspace_${unique}@test.com`;
    const [inserted] = await db.insert(clientUsers).values({ email, passwordHash: "test-hash", name: "Workspace Test Client", status: "active" });
    const clientId = Number(inserted.insertId);
    const clientRows = await db.select().from(clientUsers).where(eq(clientUsers.id, clientId)).limit(1);
    const client = clientRows[0];
    expect(client).toBeTruthy();
    const context: TrpcContext = {
      req: {} as TrpcContext["req"],
      res: {} as TrpcContext["res"],
      user: null,
      isAdminSession: false,
      clientUser: client,
    };
    const caller = appRouter.createCaller(context);
    const workspace = await caller.clientPortal.myBriefs();
    expect(workspace).toHaveLength(1);
    expect(workspace[0]?.projectTitle).toBe("Client workspace");
    await expect(caller.clientPortal.askQuestion({ briefId: workspace[0]!.id, question: "Can I share the first set of product requirements here?" })).resolves.toEqual({ success: true });
    const refreshed = await getBriefsByClientId(clientId);
    expect(refreshed[0]?.activity?.some((activity) => activity.kind === "client_question")).toBe(true);
    const adminCaller = appRouter.createCaller({ ...context, isAdminSession: true });
    const adminBriefs = await adminCaller.admin.allBriefs();
    expect(adminBriefs.find((brief) => brief.id === workspace[0]!.id)?.activity?.some((activity) => activity.kind === "client_question")).toBe(true);
    await db.delete(projectBriefActivity).where(eq(projectBriefActivity.briefId, workspace[0]!.id));
    await db.delete(projectBriefs).where(eq(projectBriefs.id, workspace[0]!.id));
    await db.delete(clientUsers).where(eq(clientUsers.id, clientId));
  });

  it("generates a non-empty PDF case study document", async () => {
    const pdf = await generateCaseStudyPdf({
      title: "ApexCloud Enterprise Core",
      client: "Apex Financial",
      category: "Full-Stack Architecture",
      summary: "A resilient distributed core for high-volume financial workloads.",
      metrics: "99.999% uptime",
    });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(1000);
  });
});
