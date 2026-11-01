import { randomBytes, timingSafeEqual } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import type { Request, Response } from "express";
import { ENV } from "./_core/env";

export const ADMIN_SESSION_COOKIE = "zyvenox_admin_session";

/**
 * Admin credentials are read from the environment at call time and are never stored in the code.
 * Set ADMIN_USERNAME and ADMIN_PASSWORD in your .env file or hosting provider.
 * If either value is missing, the admin login is disabled.
 */
export function getAdminCredentials() {
  const username = process.env.ADMIN_USERNAME?.trim() ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  return username && password ? { username, password } : null;
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyAdminCredentials(username: string, password: string) {
  const credentials = getAdminCredentials();
  if (!credentials) return false;
  const usernameMatches = safeEqual(username.trim(), credentials.username);
  const passwordMatches = safeEqual(password, credentials.password);
  return usernameMatches && passwordMatches;
}

// Never fall back to a publicly known secret in production: without JWT_SECRET a random
// per-process secret is used, so admin sessions simply reset when the server restarts.
const secret = new TextEncoder().encode(
  ENV.cookieSecret || (ENV.isProduction ? randomBytes(32).toString("hex") : "zyvenox-local-development-only-secret"),
);

function readCookie(req: Request, name: string) {
  const cookieHeader = req?.headers?.cookie ?? "";
  const entry = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

export async function createAdminToken(username: string) {
  return new SignJWT({ scope: "zyvenox-admin", username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret);
}

export async function verifyAdminRequest(req: Request) {
  const credentials = getAdminCredentials();
  if (!credentials) return false;
  const headerToken = req?.headers?.["x-zyvenox-admin-token"];
  const token = readCookie(req, ADMIN_SESSION_COOKIE) ?? (typeof headerToken === "string" ? headerToken : null);
  if (!token) return false;

  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.scope === "zyvenox-admin" && payload.username === credentials.username;
  } catch {
    return false;
  }
}

export function setAdminSessionCookie(res: Response, token: string) {
  res.cookie(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: ENV.isProduction,
    maxAge: 12 * 60 * 60 * 1000,
    path: "/",
  });
}

export function clearAdminSessionCookie(res: Response) {
  res.clearCookie(ADMIN_SESSION_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure: ENV.isProduction,
    path: "/",
  });
}
