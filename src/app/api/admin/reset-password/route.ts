import { NextResponse, type NextRequest } from "next/server";
import {
  verifyOtpChallenge,
  setPassword,
  createSessionValue,
  ADMIN_OTP_COOKIE,
  ADMIN_SESSION_COOKIE,
  sessionCookieOptions,
  otpCookieOptions,
} from "@/lib/admin-auth.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_PASSWORD_LENGTH = 8;

/**
 * POST { code, newPassword } → confirm the reset code (from the OTP-challenge
 * cookie), store the new password (hashed), and sign the admin in.
 */
export async function POST(req: NextRequest) {
  let body: { code?: unknown; newPassword?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const code = typeof body.code === "string" ? body.code : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return NextResponse.json({ ok: false, error: "weak password" }, { status: 400 });
  }

  const challengeId = req.cookies.get(ADMIN_OTP_COOKIE)?.value;
  const result = await verifyOtpChallenge(challengeId, code);
  if (result !== "ok") {
    const status = result === "locked" ? 429 : 401;
    const res = NextResponse.json({ ok: false, error: result }, { status });
    if (result !== "invalid") res.cookies.set(ADMIN_OTP_COOKIE, "", { ...otpCookieOptions, maxAge: 0 });
    return res;
  }

  await setPassword(newPassword);

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, createSessionValue(), sessionCookieOptions);
  res.cookies.set(ADMIN_OTP_COOKIE, "", { ...otpCookieOptions, maxAge: 0 });
  return res;
}
