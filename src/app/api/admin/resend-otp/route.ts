import { NextResponse, type NextRequest } from "next/server";
import {
  createOtpChallenge,
  sendOtpEmail,
  ADMIN_OTP_COOKIE,
  otpCookieOptions,
} from "@/lib/admin-auth.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST → re-send a fresh code. Requires an existing OTP-challenge cookie (i.e. the
 * caller already passed the credential step), so it can't be used to spam email.
 */
export async function POST(req: NextRequest) {
  if (!req.cookies.get(ADMIN_OTP_COOKIE)?.value) {
    return NextResponse.json({ ok: false, error: "no challenge" }, { status: 400 });
  }

  const { challengeId, code } = await createOtpChallenge();
  try {
    await sendOtpEmail(code);
  } catch {
    return NextResponse.json({ ok: false, error: "email send failed" }, { status: 502 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_OTP_COOKIE, challengeId, otpCookieOptions);
  return res;
}
