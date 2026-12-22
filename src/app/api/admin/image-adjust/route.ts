import { NextResponse, type NextRequest } from "next/server";
import { assertAdmin } from "@/lib/uploads.server";
import { getImageAdjustments, setImageAdjust, clearImageAdjust } from "@/lib/content.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

/** Public read of the per-image stage framing (so the live site can apply it). */
export async function GET() {
  const index = await getImageAdjustments();
  return NextResponse.json(index, { headers: { "Cache-Control": "no-store, max-age=0" } });
}

/** POST { key, scale, x, y } → store the framing for one image (admin only). */
export async function POST(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) return bad("unauthorized", 401);

  let body: { key?: unknown; scale?: unknown; x?: unknown; y?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return bad("invalid json");
  }

  const key = typeof body.key === "string" ? body.key.trim() : "";
  if (!key || key.split("/").length !== 4) return bad("invalid key");

  // clampImageAdjust (inside setImageAdjust) fills defaults and bounds the numbers.
  await setImageAdjust(key, { scale: Number(body.scale), x: Number(body.x), y: Number(body.y) });
  return NextResponse.json({ ok: true });
}

/** DELETE ?key=… → revert one image to the default framing (admin only). */
export async function DELETE(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) return bad("unauthorized", 401);
  const key = req.nextUrl.searchParams.get("key")?.trim() ?? "";
  if (!key) return bad("missing key");
  await clearImageAdjust(key);
  return NextResponse.json({ ok: true });
}
