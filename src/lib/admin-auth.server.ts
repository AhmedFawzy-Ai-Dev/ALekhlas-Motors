/**
 * Server-only admin authentication: a username + password login that issues a
 * signed, httpOnly session cookie. No database — the cookie is self-validating
 * (HMAC over its issue time), so any node can verify it.
 *
 * Credentials and the signing secret come from env, with safe dev fallbacks:
 *   ADMIN_USERNAME   (default "admin")
 *   ADMIN_PASSWORD   (default: the ADMIN_TOKEN value — so an existing deploy
 *                     works immediately with username "admin" + the token)
 *   ADMIN_SESSION_SECRET (default: the ADMIN_TOKEN value)
 */
import type { NextRequest } from "next/server";
import { createHmac, createHash, timingSafeEqual } from "crypto";
import { adminToken, assertAdmin } from "./uploads.server";

export const ADMIN_SESSION_COOKIE = "alekhlas_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET?.trim() || adminToken();
}

function sign(data: string): string {
  return createHmac("sha256", sessionSecret()).update(data).digest("hex");
}

/** A self-validating signed session value: "<issuedAtMs>.<hmac>". */
export function createSessionValue(): string {
  const issued = Date.now().toString();
  return `${issued}.${sign(issued)}`;
}

/** Constant-time compare of two hex strings. */
function safeEqualHex(a: string, b: string): boolean {
  let ab: Buffer;
  let bb: Buffer;
  try {
    ab = Buffer.from(a, "hex");
    bb = Buffer.from(b, "hex");
  } catch {
    return false;
  }
  if (ab.length === 0 || ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

/** Verify a session cookie value: signature valid and not expired. */
export function verifySessionValue(value: string | undefined | null): boolean {
  if (!value) return false;
  const dot = value.indexOf(".");
  if (dot <= 0) return false;
  const issued = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const issuedMs = Number(issued);
  if (!Number.isFinite(issuedMs)) return false;
  if (Date.now() - issuedMs > SESSION_MAX_AGE_SECONDS * 1000) return false;
  return safeEqualHex(sig, sign(issued));
}

/** Configured admin username (default "admin"). */
export function adminUsername(): string {
  return process.env.ADMIN_USERNAME?.trim() || "admin";
}

/** Configured admin password (defaults to the ADMIN_TOKEN value). */
function adminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || adminToken();
}

/** Constant-time string compare that never leaks length (both sides hashed first). */
function constantTimeEquals(a: string, b: string): boolean {
  const ah = createHash("sha256").update(a).digest();
  const bh = createHash("sha256").update(b).digest();
  return timingSafeEqual(ah, bh);
}

/** True when the supplied username + password match the configured credentials. */
export function checkCredentials(username: string, password: string): boolean {
  const okUser = constantTimeEquals(username, adminUsername());
  const okPass = constantTimeEquals(password, adminPassword());
  return okUser && okPass;
}

/**
 * Authenticated when a valid session cookie is present, or (back-compat) a valid
 * admin token is sent in the `x-admin-token` header.
 */
export function isAuthenticated(req: NextRequest): boolean {
  const cookie = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (verifySessionValue(cookie)) return true;
  return assertAdmin(req.headers.get("x-admin-token"));
}

/** Cookie attributes for the session (and for clearing it with maxAge 0). */
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};
