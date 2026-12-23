import { NextResponse, type NextRequest } from "next/server";
import {
  isAuthenticated,
  isAdminEmail,
  adminEmail,
  maskEmail,
  createOtpChallenge,
  sendOtpEmail,
  ADMIN_OTP_COOKIE,
  otpCookieOptions,
} from "@/lib/admin-auth.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST { email? } → start a password reset: email a one-time code to the admin
 * and set a short-lived OTP-challenge cookie. When already signed in (changing
 * the password) the email is not required; otherwise it must match the admin's.
 */
export async function POST(req: NextRequest) {
  let body: { email?: unknown } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    /* empty body is fine when authenticated */
  }

  if (!isAuthenticated(req)) {
    const email = typeof body.email === "string" ? body.email : "";
    if (!isAdminEmail(email)) {
      return NextResponse.json({ ok: false, error: "unknown email" }, { status: 401 });
    }
  }

  const { challengeId, code } = await createOtpChallenge();
  try {
    await sendOtpEmail(code);
  } catch {
    return NextResponse.json({ ok: false, error: "email send failed" }, { status: 502 });
  }

  const res = NextResponse.json({ ok: true, sentTo: maskEmail(adminEmail()) });
  res.cookies.set(ADMIN_OTP_COOKIE, challengeId, otpCookieOptions);
  return res;
}
