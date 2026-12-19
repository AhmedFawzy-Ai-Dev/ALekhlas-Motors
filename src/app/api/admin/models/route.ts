import { NextResponse } from "next/server";
import { readModelsIndex } from "@/lib/uploads.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET — public runtime index of uploaded authentic 3D models, mapping
 * "<brand>/<model>" to a served GLB URL. The product viewer merges this at
 * runtime so an uploaded model appears without a rebuild. No auth: it exposes
 * only public asset URLs (same as the image uploads index).
 */
export async function GET() {
  const index = await readModelsIndex();
  return NextResponse.json(index, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
