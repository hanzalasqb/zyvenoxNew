import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { verifyAdminRequest } from "../adminAuth";
import { verifyClientRequest } from "../clientAuth";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  isAdminSession: boolean;
  clientUser: { id: number; email: string; name: string; status: string } | null;
};

export async function createContext(
  opts: CreateExpressContextOptions,
): Promise<TrpcContext> {
  const isAdminSession = await verifyAdminRequest(opts.req);
  const clientUser = await verifyClientRequest(opts.req);

  return {
    req: opts.req,
    res: opts.res,
    user: null,
    isAdminSession,
    clientUser,
  };
}
