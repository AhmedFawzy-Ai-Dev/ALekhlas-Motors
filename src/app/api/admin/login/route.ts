import { NextResponse, type NextRequest } from "next/server";
import {
  checkCredentials,
  createOtpChallenge,
  sendOtpEmail,
  adminEmail,
  ADMIN_OTP_COOKIE,
  otpCookieOptions,
} from "@/lib/admin-auth.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Mask an email for display: a***@example.com */
function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!user || !domain) return email;
  const head = user.slice(0, 1);
  return `${head}${"*".repeat(Math.max(1, user.length - 1))}@${domain}`;
}

/**
 * POST { email, password } → on valid credentials, email a one-time code and set
 * a short-lived OTP-challenge cookie. The session is only granted once the code
 * is confirmed at /api/admin/verify-otp.
 */
export async function POST(req: NextRequest) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!checkCredentials(email, password)) {
    return NextResponse.json({ ok: false, error: "invalid credentials" }, { status: 401 });
  }

  const { challengeId, code } = await createOtpChallenge();
  try {
    await sendOtpEmail(code);
  } catch {
    return NextResponse.json({ ok: false, error: "email send failed" }, { status: 502 });
  }

  const res = NextResponse.json({ ok: true, step: "otp", sentTo: maskEmail(adminEmail()) });
  res.cookies.set(ADMIN_OTP_COOKIE, challengeId, otpCookieOptions);
  return res;
}
