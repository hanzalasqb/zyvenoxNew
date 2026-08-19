import { and, asc, desc, eq, gte, lte, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  agencySettings,
  clientUsers,
  contactEntries,
  InsertUser,
  portfolioItems,
  projectBriefActivity,
  projectBriefs,
  projects,
  services,
  successStats,
  clientAssets,
  teamMembers,
  users,
  projectMilestones,
  passwordResets,
  visitorEvents,
} from "../drizzle/schema";
import { canClientAccessBrief } from "./briefAccessPolicy";
import { deleteLocalMedia } from "./mediaProxy";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  }
  values.lastSignedIn ??= new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function getSiteContent() {
  const db = await getDb();
  if (!db) {
    return { settings: null, services: [], projects: [], portfolioItems: [], successStats: [], teamMembers: [] };
  }
  const [settings, serviceRows, projectRows, portfolioRows, statRows, teamRows, contactRows] = await Promise.all([
    db.select().from(agencySettings).limit(1),
    db.select().from(services).orderBy(asc(services.order)),
    db.select().from(projects).orderBy(asc(projects.order)),
    db.select().from(portfolioItems).orderBy(asc(portfolioItems.order)),
    db.select().from(successStats).orderBy(asc(successStats.order)),
    db.select().from(teamMembers).orderBy(asc(teamMembers.order)),
    db.select().from(contactEntries).orderBy(asc(contactEntries.order)),
  ]);
  return {
    settings: settings[0] ?? null,
    services: serviceRows,
    projects: projectRows,
    portfolioItems: portfolioRows,
    successStats: statRows,
    teamMembers: teamRows,
    contactEntries: contactRows,
  };
}

export async function updateSiteSettings(input: Partial<typeof agencySettings.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  const current = await db.select({ id: agencySettings.id }).from(agencySettings).limit(1);
  if (current[0]) {
    await db.update(agencySettings).set(input).where(eq(agencySettings.id, current[0].id));
  } else {
    await db.insert(agencySettings).values({
      siteTitle: input.siteTitle ?? "Zyvenox Lab — Digital Systems & Cyber Intelligence",
      tagline: input.tagline ?? "Architecting resilient digital systems.",
      description: input.description ?? "Zyvenox Lab is a technology studio.",
      portfolioVisible: input.portfolioVisible ?? 1,
      contactEmail: input.contactEmail ?? "contact@zyvenoxlab.com",
      contactPhone: input.contactPhone ?? "+1 (800) 993-8366",
      address: input.address ?? "Silicon Valley, CA",
      socialLinks: input.socialLinks,
      pricingCurrency: input.pricingCurrency ?? "USD",
      estimatePrimaryCapability: input.estimatePrimaryCapability ?? "Full-stack platform",
      estimateEngagementShape: input.estimateEngagementShape ?? "Growth build",
      estimateArchitectureComplexity: input.estimateArchitectureComplexity ?? "Multi-system",
      estimateIntegrations: input.estimateIntegrations ?? 5,
      estimateZeroTrust: input.estimateZeroTrust ?? 1,
      estimateAiAcceleration: input.estimateAiAcceleration ?? 1,
      estimateRangeMin: input.estimateRangeMin ?? 83000,
      estimateRangeMax: input.estimateRangeMax ?? 135000,
      estimateTimeline: input.estimateTimeline ?? "16 – 20 weeks",
      estimateModel: input.estimateModel ?? "Senior pod",
      estimateNote: input.estimateNote ?? "Use this as a conversation starter, not a quote. We will sharpen it after discovery.",
    });
  }
}

export async function createService(input: typeof services.$inferInsert) {
  const db = await getDb();
  if (db) await db.insert(services).values(input);
}
export async function updateService(id: number, input: Partial<typeof services.$inferInsert>) {
  const db = await getDb();
  if (db) await db.update(services).set(input).where(eq(services.id, id));
}
export async function deleteService(id: number) {
  const db = await getDb();
  if (db) await db.delete(services).where(eq(services.id, id));
}

export async function getProjectById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  return rows[0];
}

export async function createProject(input: typeof projects.$inferInsert) {
  const db = await getDb();
  if (db) await db.insert(projects).values(input);
}
export async function updateProject(id: number, input: Partial<typeof projects.$inferInsert>) {
  const db = await getDb();
  if (db) await db.update(projects).set(input).where(eq(projects.id, id));
}
export async function deleteProject(id: number) {
  const db = await getDb();
  if (db) await db.delete(projects).where(eq(projects.id, id));
}

export async function createPortfolioItem(input: typeof portfolioItems.$inferInsert) {
  const db = await getDb();
  if (db) await db.insert(portfolioItems).values(input);
}
export async function updatePortfolioItem(id: number, input: Partial<typeof portfolioItems.$inferInsert>) {
  const db = await getDb();
  if (db) await db.update(portfolioItems).set(input).where(eq(portfolioItems.id, id));
}
export async function deletePortfolioItem(id: number) {
  const db = await getDb();
  if (db) await db.delete(portfolioItems).where(eq(portfolioItems.id, id));
}

export async function createStat(input: typeof successStats.$inferInsert) {
  const db = await getDb();
  if (db) await db.insert(successStats).values(input);
}
export async function updateStat(id: number, input: Partial<typeof successStats.$inferInsert>) {
  const db = await getDb();
  if (db) await db.update(successStats).set(input).where(eq(successStats.id, id));
}
export async function deleteStat(id: number) {
  const db = await getDb();
  if (db) await db.delete(successStats).where(eq(successStats.id, id));
}

export async function createTeamMember(input: typeof teamMembers.$inferInsert) {
  const db = await getDb();
  if (db) await db.insert(teamMembers).values(input);
}
export async function updateTeamMember(id: number, input: Partial<typeof teamMembers.$inferInsert>) {
  const db = await getDb();
  if (db) await db.update(teamMembers).set(input).where(eq(teamMembers.id, id));
}
export async function deleteTeamMember(id: number) {
  const db = await getDb();
  if (db) await db.delete(teamMembers).where(eq(teamMembers.id, id));
}

export async function createContactEntry(input: typeof contactEntries.$inferInsert) {
  const db = await getDb();
  if (db) await db.insert(contactEntries).values(input);
}
export async function updateContactEntry(id: number, input: Partial<typeof contactEntries.$inferInsert>) {
  const db = await getDb();
  if (db) await db.update(contactEntries).set(input).where(eq(contactEntries.id, id));
}
export async function deleteContactEntry(id: number) {
  const db = await getDb();
  if (db) await db.delete(contactEntries).where(eq(contactEntries.id, id));
}

export async function createProjectBrief(input: typeof projectBriefs.$inferInsert) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(projectBriefs).values(input);
  const briefId = Number(result[0]?.insertId ?? 0);
  if (briefId) {
    await db.insert(projectBriefActivity).values({
      briefId,
      kind: "submitted",
      title: "Project brief submitted",
      description: "Your brief is now in the Zyvenox Lab delivery queue.",
      clientReadAt: new Date(),
      adminReadAt: null,
    });
  }
  return briefId;
}

export async function ensureClientWorkspaceBrief(clientUserId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const client = await db.select().from(clientUsers).where(eq(clientUsers.id, clientUserId)).limit(1);
  if (!client[0]) return undefined;
  const existing = await db.select({ id: projectBriefs.id }).from(projectBriefs).where(or(eq(projectBriefs.clientUserId, clientUserId), eq(projectBriefs.clientEmail, client[0].email))).orderBy(desc(projectBriefs.createdAt)).limit(1);
  if (existing[0]) return existing[0].id;
  const result = await db.insert(projectBriefs).values({
    clientUserId,
    clientEmail: client[0].email,
    clientName: client[0].name,
    projectTitle: "Client workspace",
    serviceCategory: "General support",
    estimatedBudget: "Pending discovery",
    estimatedTimeline: "To be confirmed",
    briefDescription: "Secure direct workspace for client conversations, shared resources, and delivery progress.",
    status: "Under Review",
  });
  const briefId = Number(result[0]?.insertId ?? 0);
  if (briefId) {
    await db.insert(projectBriefActivity).values({
      briefId,
      kind: "submitted",
      title: "Client workspace opened",
      description: "A secure client workspace is ready for direct chat, file sharing, and delivery updates.",
      clientReadAt: new Date(),
      adminReadAt: null,
    });
  }
  return briefId || undefined;
}

export async function getBriefsByEmail(email: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(projectBriefs).where(eq(projectBriefs.clientEmail, email));
}

export async function getBriefsByClientId(clientUserId: number) {
  const db = await getDb();
  if (!db) return [];
  const client = await db.select({ email: clientUsers.email }).from(clientUsers).where(eq(clientUsers.id, clientUserId)).limit(1);
  const briefs = await db.select().from(projectBriefs).where(client[0] ? or(eq(projectBriefs.clientUserId, clientUserId), eq(projectBriefs.clientEmail, client[0].email)) : eq(projectBriefs.clientUserId, clientUserId));
  return Promise.all(briefs.map(async (brief) => ({
    ...brief,
    activity: await db.select().from(projectBriefActivity).where(eq(projectBriefActivity.briefId, brief.id)).orderBy(desc(projectBriefActivity.createdAt)),
    assets: await db.select().from(clientAssets).where(eq(clientAssets.briefId, brief.id)).orderBy(desc(clientAssets.createdAt)),
  })));
}

export async function addBriefActivity(briefId: number, input: Omit<typeof projectBriefActivity.$inferInsert, "briefId">) {
  const db = await getDb();
  if (db) await db.insert(projectBriefActivity).values({ ...input, briefId });
}

export async function markBriefActivityReadForClient(briefId: number, clientUserId: number) {
  const db = await getDb();
  if (!db || !(await clientOwnsBrief(briefId, clientUserId))) return false;
  await db.update(projectBriefActivity).set({ clientReadAt: new Date() }).where(eq(projectBriefActivity.briefId, briefId));
  return true;
}

export async function markBriefActivityReadForAdmin(briefId: number) {
  const db = await getDb();
  if (!db) return false;
  await db.update(projectBriefActivity).set({ adminReadAt: new Date() }).where(eq(projectBriefActivity.briefId, briefId));
  return true;
}

export async function getAllBriefs() {
  const db = await getDb();
  if (!db) return [];
  const briefs = await db.select().from(projectBriefs).orderBy(desc(projectBriefs.createdAt));
  return Promise.all(briefs.map(async (brief) => ({
    ...brief,
    activity: await db.select().from(projectBriefActivity).where(eq(projectBriefActivity.briefId, brief.id)).orderBy(desc(projectBriefActivity.createdAt)),
    assets: await db.select().from(clientAssets).where(eq(clientAssets.briefId, brief.id)).orderBy(desc(clientAssets.createdAt)),
  })));
}

export async function updateBriefStatus(id: number, status: string, adminNotes?: string) {
  const db = await getDb();
  if (db) {
    await db.update(projectBriefs).set({ status, ...(adminNotes !== undefined ? { adminNotes } : {}) }).where(eq(projectBriefs.id, id));
    await db.insert(projectBriefActivity).values({
      briefId: id,
      kind: "milestone",
      title: `Milestone moved to ${status}`,
      description: adminNotes?.trim() || `The Zyvenox Lab team moved this workstream into ${status.toLowerCase()}.`,
      clientReadAt: null,
      adminReadAt: new Date(),
    });
  }
}

function removeLocalAssetFile(fileUrl: string) {
  if (!fileUrl.startsWith("/api/media/")) return;
  const fileName = fileUrl.replace("/api/media/", "");
  if (fileName) deleteLocalMedia(fileName);
}

export async function deleteBriefFully(briefId: number) {
  const db = await getDb();
  if (!db) return false;
  const linkedAssets = await db.select().from(clientAssets).where(eq(clientAssets.briefId, briefId));
  linkedAssets.forEach((asset) => removeLocalAssetFile(asset.fileUrl));
  await db.delete(projectBriefActivity).where(eq(projectBriefActivity.briefId, briefId));
  await db.delete(clientAssets).where(eq(clientAssets.briefId, briefId));
  await db.delete(projectBriefs).where(eq(projectBriefs.id, briefId));
  return true;
}

export async function deleteClientAccountFully(clientId: number) {
  const db = await getDb();
  if (!db) return false;
  const clientBriefs = await db.select().from(projectBriefs).where(eq(projectBriefs.clientUserId, clientId));
  const directAssets = await db.select().from(clientAssets).where(eq(clientAssets.clientUserId, clientId));
  directAssets.forEach((asset) => removeLocalAssetFile(asset.fileUrl));
  for (const b of clientBriefs) {
    const briefAssets = await db.select().from(clientAssets).where(eq(clientAssets.briefId, b.id));
    briefAssets.forEach((asset) => removeLocalAssetFile(asset.fileUrl));
    await db.delete(projectBriefActivity).where(eq(projectBriefActivity.briefId, b.id));
    await db.delete(clientAssets).where(eq(clientAssets.briefId, b.id));
    await db.delete(projectBriefs).where(eq(projectBriefs.id, b.id));
  }
  await db.delete(clientAssets).where(eq(clientAssets.clientUserId, clientId));
  await db.delete(passwordResets).where(eq(passwordResets.userId, clientId));
  await db.delete(clientUsers).where(eq(clientUsers.id, clientId));
  return true;
}

export async function findClientByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const res = await db.select().from(clientUsers).where(eq(clientUsers.email, email)).limit(1);
  return res[0];
}

export async function findClientById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const res = await db.select().from(clientUsers).where(eq(clientUsers.id, id)).limit(1);
  return res[0];
}

export async function clientOwnsBrief(briefId: number, clientUserId: number) {
  const db = await getDb();
  if (!db) return false;
  const rows = await db.select({ id: projectBriefs.id, clientUserId: projectBriefs.clientUserId }).from(projectBriefs).where(eq(projectBriefs.id, briefId)).limit(1);
  return Boolean(rows[0] && canClientAccessBrief(rows[0].clientUserId, clientUserId));
}

export async function createClientUser(input: typeof clientUsers.$inferInsert) {
  const db = await getDb();
  if (db) await db.insert(clientUsers).values(input);
}

export async function updateClientStatus(clientId: number, status: string) {
  const db = await getDb();
  if (db) await db.update(clientUsers).set({ status }).where(eq(clientUsers.id, clientId));
}

export async function addClientQuestion(briefId: number, clientUserId: number, question: string) {
  const db = await getDb();
  if (!db) return;
  const brief = await db.select({ id: projectBriefs.id }).from(projectBriefs).where(and(eq(projectBriefs.id, briefId), eq(projectBriefs.clientUserId, clientUserId))).limit(1);
  if (!brief[0]) return false;
  await db.insert(projectBriefActivity).values({ briefId, kind: "client_question", title: "Client question", description: question, clientReadAt: new Date(), adminReadAt: null });
  return true;
}

export async function createClientAsset(input: typeof clientAssets.$inferInsert) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(clientAssets).values({ ...input, uploadedBy: input.uploadedBy ?? "client" });
  return Number(result[0]?.insertId ?? 0);
}

export async function createAdminSharedAsset(input: Omit<typeof clientAssets.$inferInsert, "clientUserId" | "uploadedBy"> & { briefId: number }) {
  const db = await getDb();
  if (!db) return undefined;
  const brief = await db.select({ clientUserId: projectBriefs.clientUserId }).from(projectBriefs).where(eq(projectBriefs.id, input.briefId)).limit(1);
  const clientUserId = brief[0]?.clientUserId;
  if (!clientUserId) return undefined;
  const result = await db.insert(clientAssets).values({ ...input, clientUserId, uploadedBy: "admin" });
  return Number(result[0]?.insertId ?? 0);
}

export async function getClientAssets(clientUserId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(clientAssets).where(eq(clientAssets.clientUserId, clientUserId)).orderBy(desc(clientAssets.createdAt));
}

export async function deleteClientAsset(id: number, clientUserId: number) {
  const db = await getDb();
  if (db) {
    await db.delete(clientAssets).where(and(eq(clientAssets.id, id), eq(clientAssets.clientUserId, clientUserId), eq(clientAssets.uploadedBy, "client")));
  }
}

export async function deleteAssetByAdmin(id: number) {
  const db = await getDb();
  if (db) await db.delete(clientAssets).where(eq(clientAssets.id, id));
}

export async function recordVisitorEvent(input: { visitorId: string; path: string }) {
  const db = await getDb();
  if (!db) return;
  await db.insert(visitorEvents).values({
    visitorId: input.visitorId.slice(0, 96),
    path: input.path.slice(0, 255),
  });
}

export function buildVisitorAnalyticsSeries(rows: Array<{ visitorId: string; createdAt: Date }>, startDate: Date, endDate: Date) {
  const days = new Map<string, { visitors: Set<string>; pageViews: number }>();
  for (let cursor = new Date(startDate); cursor <= endDate; cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000)) {
    const key = cursor.toISOString().slice(0, 10);
    days.set(key, { visitors: new Set<string>(), pageViews: 0 });
  }
  for (const row of rows) {
    const key = new Date(row.createdAt).toISOString().slice(0, 10);
    const day = days.get(key);
    if (day) {
      day.visitors.add(row.visitorId);
      day.pageViews += 1;
    }
  }
  return Array.from(days.entries()).map(([date, value]) => ({ date, visitors: value.visitors.size, pageViews: value.pageViews }));
}

export async function getVisitorAnalytics(range?: { startDate?: Date; endDate?: Date }) {
  const db = await getDb();
  if (!db) return [];
  const endDate = range?.endDate ?? new Date();
  const startDate = range?.startDate ?? new Date(endDate.getTime() - 29 * 24 * 60 * 60 * 1000);
  const rows = await db.select({ visitorId: visitorEvents.visitorId, createdAt: visitorEvents.createdAt })
    .from(visitorEvents)
    .where(and(gte(visitorEvents.createdAt, startDate), lte(visitorEvents.createdAt, endDate)))
    .orderBy(asc(visitorEvents.createdAt));
  return buildVisitorAnalyticsSeries(rows, startDate, endDate);
}
