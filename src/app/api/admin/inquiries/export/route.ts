import { NextResponse, type NextRequest } from "next/server";
import { assertAdmin } from "@/lib/uploads.server";
import { readInquiries } from "@/lib/inquiries.server";
import { inquiriesToCsv } from "@/lib/inquiries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET — token-gated CSV export of all leads (fetched with the admin token header). */
export async function GET(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const rows = await readInquiries(10_000);
  const csv = inquiriesToCsv(rows);
  const date = new Date().toISOString().slice(0, 10);
  // Prefix a BOM so Excel reads UTF-8 (Arabic names) correctly.
  return new NextResponse(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="alekhlas-leads-${date}.csv"`,
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
