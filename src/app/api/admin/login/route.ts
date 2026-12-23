import { NextResponse, type NextRequest } from "next/server";
import { checkCredentials, createSessionValue, ADMIN_SESSION_COOKIE, sessionCookieOptions } from "@/lib/admin-auth.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST { email, password } → on valid credentials, issue the signed admin
 * session cookie. (A one-time code is only used to reset the password, not here.)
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

  if (!(await checkCredentials(email, password))) {
    return NextResponse.json({ ok: false, error: "invalid credentials" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, createSessionValue(), sessionCookieOptions);
  return res;
}
