import { NextResponse, type NextRequest } from "next/server";
import {
  verifyOtpChallenge,
  createSessionValue,
  ADMIN_OTP_COOKIE,
  ADMIN_SESSION_COOKIE,
  sessionCookieOptions,
  otpCookieOptions,
} from "@/lib/admin-auth.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST { code } → verify the one-time code against the OTP-challenge cookie. On
 * success, clear the challenge and issue the signed admin session cookie.
 */
export async function POST(req: NextRequest) {
  let body: { code?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const code = typeof body.code === "string" ? body.code : "";
  const challengeId = req.cookies.get(ADMIN_OTP_COOKIE)?.value;
  const result = await verifyOtpChallenge(challengeId, code);

  if (result !== "ok") {
    const status = result === "locked" ? 429 : 401;
    const res = NextResponse.json({ ok: false, error: result }, { status });
    // Drop a spent/locked/expired challenge cookie so the user starts over.
    if (result !== "invalid") res.cookies.set(ADMIN_OTP_COOKIE, "", { ...otpCookieOptions, maxAge: 0 });
    return res;
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, createSessionValue(), sessionCookieOptions);
  res.cookies.set(ADMIN_OTP_COOKIE, "", { ...otpCookieOptions, maxAge: 0 });
  return res;
}
