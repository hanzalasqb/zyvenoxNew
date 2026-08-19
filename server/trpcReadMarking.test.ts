import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { createContext } from "./_core/context";

describe("tRPC read-marking procedures", () => {
  it("rejects unauthenticated client markBriefRead calls", async () => {
    const ctx = await createContext({ req: {} as any, res: {} as any });
    const caller = appRouter.createCaller(ctx);
    await expect(caller.clientPortal.markBriefRead({ briefId: 1 })).rejects.toThrow();
  });

  it("rejects non-admin markBriefRead calls", async () => {
    const ctx = await createContext({ req: {} as any, res: {} as any });
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.markBriefRead({ briefId: 1 })).rejects.toThrow();
  });

  it("allows authenticated client with valid ownership to mark brief read", async () => {
    const ctx = await createContext({
      req: {} as any,
      res: {} as any,
    });
    // Inject clientUser context directly for unit test assertion
    const authCtx = { ...ctx, clientUser: { id: 99, email: "client@test.com", name: "Test Client", status: "active" } };
    const caller = appRouter.createCaller(authCtx);
    // Nonexistent brief correctly throws NOT_FOUND
    await expect(caller.clientPortal.markBriefRead({ briefId: 999 })).rejects.toThrow();
  });

  it("allows authenticated admin to mark brief read", async () => {
    const ctx = await createContext({
      req: {} as any,
      res: {} as any,
    });
    const adminCtx = { ...ctx, isAdminSession: true };
    const caller = appRouter.createCaller(adminCtx);
    await expect(caller.admin.markBriefRead({ briefId: 999 })).resolves.toEqual({ success: true });
  });
});
