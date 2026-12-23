/**
 * Server-only admin authentication: a plain email + password login that issues a
 * signed, httpOnly session cookie (HMAC over its issue time — no database needed
 * to verify it). A one-time code (OTP) emailed via Resend is used ONLY to reset /
 * change the password (forgot-password), never on the normal login.
 *
 * The password can be changed from the app: a new password is stored HASHED
 * (scrypt) in Supabase app_kv (else a local .data file) and takes precedence over
 * the env var, so a change persists across redeploys. When no stored password
 * exists, the env password (below) is used.
 *
 * Env (all optional in dev, with safe fallbacks):
 *   ADMIN_EMAIL          the admin's email — the login identifier AND where the
 *                        reset OTP is sent (default "admin@example.com" for dev)
 *   ADMIN_PASSWORD       initial password (default: the ADMIN_TOKEN value)
 *   ADMIN_SESSION_SECRET signing secret (default: ADMIN_TOKEN)
 *   RESEND_API_KEY       Resend API key; when unset the code is logged to the
 *                        server console so local dev still works
 *   ADMIN_EMAIL_FROM     verified sender (default Resend's shared test sender)
 */
import type { NextRequest } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { createHmac, createHash, timingSafeEqual, randomBytes, randomInt, scryptSync } from "crypto";
import { adminToken, assertAdmin } from "./uploads.server";
import { getSupabase } from "./supabase.server";

export const ADMIN_SESSION_COOKIE = "alekhlas_admin_session";
export const ADMIN_OTP_COOKIE = "alekhlas_admin_otp";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_MAX_ATTEMPTS = 5;

/** Shared key/value table + local-fallback dir for OTP challenges and the stored password. */
const OTP_TABLE = "app_kv";
const DATA_DIR = path.join(process.cwd(), ".data");

/* ----------------------------- signing / session ----------------------------- */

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

/* ------------------------------- credentials -------------------------------- */

/** Configured admin email — the login identifier and reset-OTP destination. */
export function adminEmail(): string {
  return process.env.ADMIN_EMAIL?.trim() || "admin@example.com";
}

/** Mask an email for display: a****@example.com */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!user || !domain) return email;
  return `${user.slice(0, 1)}${"*".repeat(Math.max(1, user.length - 1))}@${domain}`;
}

/** True when the supplied email matches the configured admin email (constant-time). */
export function isAdminEmail(email: string): boolean {
  return constantTimeEquals(email.trim().toLowerCase(), adminEmail().toLowerCase());
}

/** Initial/env admin password (defaults to the ADMIN_TOKEN value). */
function envPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || adminToken();
}

/** Constant-time string compare that never leaks length (both sides hashed first). */
function constantTimeEquals(a: string, b: string): boolean {
  const ah = createHash("sha256").update(a).digest();
  const bh = createHash("sha256").update(b).digest();
  return timingSafeEqual(ah, bh);
}

/* --------------------------- stored (changeable) password --------------------------- */

const PW_KV_KEY = "admin_auth:password";
const AUTH_FILE = path.join(DATA_DIR, "admin-auth.json");

/** Hash a password with scrypt + a random salt: "scrypt$<saltHex>$<hashHex>". */
function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const dk = scryptSync(password, salt, 32);
  return `scrypt$${salt.toString("hex")}$${dk.toString("hex")}`;
}

/** Constant-time verify of a password against a stored scrypt hash. */
function verifyPasswordHash(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const want = Buffer.from(hashHex, "hex");
  const dk = scryptSync(password, Buffer.from(saltHex, "hex"), 32);
  return dk.length === want.length && timingSafeEqual(dk, want);
}

async function getStoredPasswordHash(): Promise<string | null> {
  const sb = getSupabase();
  if (sb) {
    const { data } = await sb.from(OTP_TABLE).select("data").eq("key", PW_KV_KEY).maybeSingle();
    const value = data ? (data as { data: unknown }).data : null;
    const hash = value && typeof value === "object" ? (value as { hash?: unknown }).hash : null;
    return typeof hash === "string" ? hash : null;
  }
  try {
    const raw = JSON.parse(await fs.readFile(AUTH_FILE, "utf8")) as { passwordHash?: unknown };
    return typeof raw.passwordHash === "string" ? raw.passwordHash : null;
  } catch {
    return null;
  }
}

/** Persist a new admin password (stored hashed; survives redeploys). */
export async function setPassword(newPassword: string): Promise<void> {
  const hash = hashPassword(newPassword);
  const sb = getSupabase();
  if (sb) {
    await sb.from(OTP_TABLE).upsert({ key: PW_KV_KEY, data: { hash }, updated_at: new Date().toISOString() });
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(AUTH_FILE, JSON.stringify({ passwordHash: hash }), "utf8");
}

/** True when the password matches the stored hash, or (if none stored) the env password. */
async function checkPassword(password: string): Promise<boolean> {
  const stored = await getStoredPasswordHash();
  if (stored) return verifyPasswordHash(password, stored);
  return constantTimeEquals(password, envPassword());
}

/** True when the supplied email + password match the admin credentials. */
export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const okEmail = constantTimeEquals(email.trim().toLowerCase(), adminEmail().toLowerCase());
  const okPass = await checkPassword(password);
  return okEmail && okPass;
}

/* ------------------------------- OTP challenge ------------------------------- */

type OtpChallenge = { codeHash: string; expiresAt: number; attempts: number };

const OTP_KV_PREFIX = "admin_otp:";
const OTP_FILE = path.join(DATA_DIR, "admin-otp.json");

/** Store only a keyed hash of the code, so a store leak never reveals it. */
function hashCode(code: string): string {
  return createHmac("sha256", sessionSecret()).update(`otp:${code}`).digest("hex");
}

async function readOtpFile(): Promise<Record<string, OtpChallenge>> {
  try {
    return JSON.parse(await fs.readFile(OTP_FILE, "utf8")) as Record<string, OtpChallenge>;
  } catch {
    return {};
  }
}

async function writeOtpFile(map: Record<string, OtpChallenge>): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(OTP_FILE, JSON.stringify(map), "utf8");
}

async function otpGet(id: string): Promise<OtpChallenge | null> {
  const sb = getSupabase();
  if (sb) {
    const { data } = await sb.from(OTP_TABLE).select("data").eq("key", OTP_KV_PREFIX + id).maybeSingle();
    const value = data ? (data as { data: unknown }).data : null;
    return value && typeof value === "object" ? (value as OtpChallenge) : null;
  }
  return (await readOtpFile())[id] ?? null;
}

async function otpPut(id: string, ch: OtpChallenge): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    await sb.from(OTP_TABLE).upsert({ key: OTP_KV_PREFIX + id, data: ch, updated_at: new Date().toISOString() });
    return;
  }
  const map = await readOtpFile();
  const now = Date.now();
  for (const [k, v] of Object.entries(map)) if (v.expiresAt < now) delete map[k]; // prune expired
  map[id] = ch;
  await writeOtpFile(map);
}

async function otpDel(id: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    await sb.from(OTP_TABLE).delete().eq("key", OTP_KV_PREFIX + id);
    return;
  }
  const map = await readOtpFile();
  delete map[id];
  await writeOtpFile(map);
}

/** Create a fresh 6-digit OTP challenge; returns the challenge id and plain code. */
export async function createOtpChallenge(): Promise<{ challengeId: string; code: string }> {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const challengeId = randomBytes(24).toString("hex");
  await otpPut(challengeId, { codeHash: hashCode(code), expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });
  return { challengeId, code };
}

export type OtpResult = "ok" | "invalid" | "expired" | "locked";

/** Check a submitted code against the stored challenge, enforcing expiry + attempts. */
export async function verifyOtpChallenge(challengeId: string | undefined | null, code: string): Promise<OtpResult> {
  if (!challengeId) return "invalid";
  const ch = await otpGet(challengeId);
  if (!ch) return "invalid";
  if (Date.now() > ch.expiresAt) {
    await otpDel(challengeId);
    return "expired";
  }
  if (ch.attempts >= OTP_MAX_ATTEMPTS) {
    await otpDel(challengeId);
    return "locked";
  }
  if (!safeEqualHex(ch.codeHash, hashCode(code.trim()))) {
    await otpPut(challengeId, { ...ch, attempts: ch.attempts + 1 });
    return "invalid";
  }
  await otpDel(challengeId);
  return "ok";
}

/** Email the login code via Resend. Without RESEND_API_KEY the code is logged (dev). */
export async function sendOtpEmail(code: string): Promise<void> {
  const to = adminEmail();
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.ADMIN_EMAIL_FROM?.trim() || "ALEKHLAS Motors <onboarding@resend.dev>";

  if (!apiKey) {
    // eslint-disable-next-line no-console
    console.log(`[admin-otp] Resend not configured — password reset code for ${to}: ${code}`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "ALEKHLAS Motors — password reset code",
      text: `Your ALEKHLAS Motors password reset code is ${code}. It expires in 10 minutes. If you didn't request this, ignore this email.`,
      html: `<div style="font-family:system-ui,Arial,sans-serif">
        <p>Your ALEKHLAS Motors password reset code is:</p>
        <p style="font-size:28px;font-weight:700;letter-spacing:6px;margin:12px 0">${code}</p>
        <p style="color:#666">It expires in 10 minutes. If you didn't request a password change, you can ignore this email.</p>
      </div>`,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend send failed (${res.status}): ${body.slice(0, 200)}`);
  }
}

/* ------------------------------- request auth ------------------------------- */

/**
 * Authenticated when a valid session cookie is present, or (back-compat) a valid
 * admin token is sent in the `x-admin-token` header.
 */
export function isAuthenticated(req: NextRequest): boolean {
  const cookie = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (verifySessionValue(cookie)) return true;
  return assertAdmin(req.headers.get("x-admin-token"));
}

/* --------------------------------- cookies ---------------------------------- */

const baseCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

/** Attributes for the session cookie (and for clearing it with maxAge 0). */
export const sessionCookieOptions = { ...baseCookie, maxAge: SESSION_MAX_AGE_SECONDS };

/** Attributes for the short-lived OTP-challenge cookie. */
export const otpCookieOptions = { ...baseCookie, maxAge: Math.floor(OTP_TTL_MS / 1000) };
