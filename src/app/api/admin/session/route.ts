import { NextResponse, type NextRequest } from "next/server";
import { isAuthenticated } from "@/lib/admin-auth.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET → whether the current request carries a valid admin session. */
export async function GET(req: NextRequest) {
  return NextResponse.json(
    { authenticated: isAuthenticated(req) },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
