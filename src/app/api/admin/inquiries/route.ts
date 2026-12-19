import { NextResponse, type NextRequest } from "next/server";
import { assertAdmin } from "@/lib/uploads.server";
import { readInquiries, updateInquiryStatus, deleteInquiry } from "@/lib/inquiries.server";
import { INQUIRY_STATUSES, type InquiryStatus } from "@/lib/inquiries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

/** GET — token-gated list of customer inquiries (newest first). */
export async function GET(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const inquiries = await readInquiries();
  return NextResponse.json({ ok: true, inquiries }, { headers: NO_STORE });
}

/** PATCH JSON { id, status } — update a lead's status (new | contacted). */
export async function PATCH(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { id?: string; status?: string };
  const id = String(body.id ?? "").trim();
  const status = body.status as InquiryStatus;
  if (!id || !INQUIRY_STATUSES.includes(status)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const updated = await updateInquiryStatus(id, status);
  if (!updated) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, inquiry: updated }, { headers: NO_STORE });
}

/** DELETE ?id= — permanently remove a lead. */
export async function DELETE(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id")?.trim() ?? "";
  if (!id) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const removed = await deleteInquiry(id);
  return NextResponse.json({ ok: removed }, { status: removed ? 200 : 404, headers: NO_STORE });
}
