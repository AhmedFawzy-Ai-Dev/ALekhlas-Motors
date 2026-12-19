import { NextResponse, type NextRequest } from "next/server";
import { motorcycles } from "@/data/motorcycles";
import { branches } from "@/data/branches";
import { normaliseInquiry, inquirySpamReason } from "@/lib/inquiries";
import { appendInquiry } from "@/lib/inquiries.server";
import { notifyNewLead } from "@/lib/notify";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Per-IP abuse limit: a genuine shopper submits a handful of leads at most.
const RATE_LIMIT = 6;
const RATE_WINDOW_MS = 10 * 60 * 1000;

/** POST JSON: { tab, name, phone, model, branch, message } — stores a customer lead. */
export async function POST(req: NextRequest) {
  // 1) Rate limit per IP — cheapest guard, runs before parsing.
  const limit = rateLimit({
    namespace: "inquiry",
    key: clientIp(req),
    limit: RATE_LIMIT,
    windowMs: RATE_WINDOW_MS,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  // 2) Honeypot / timing / link heuristics. Pretend success so bots don't adapt,
  //    but store nothing.
  if (inquirySpamReason((body ?? {}) as Record<string, unknown>, Date.now())) {
    return NextResponse.json({ ok: true });
  }

  const result = normaliseInquiry((body ?? {}) as Record<string, string>);
  if (!result.ok) {
    return NextResponse.json({ ok: false, errors: result.errors }, { status: 400 });
  }

  const value = result.value;
  // Keep references consistent with the catalog (model required; branch optional).
  if (!motorcycles.some((m) => m.slug === value.model)) {
    return NextResponse.json({ ok: false, errors: ["model"] }, { status: 400 });
  }
  if (value.branch && !branches.some((b) => b.id === value.branch)) {
    value.branch = "";
  }

  const record = await appendInquiry(value);
  void notifyNewLead(record); // opt-in webhook; fire-and-forget
  return NextResponse.json({ ok: true, id: record.id });
}
