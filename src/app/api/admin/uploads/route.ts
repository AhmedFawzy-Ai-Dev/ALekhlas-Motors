import { NextResponse } from "next/server";
import { readIndex } from "@/lib/uploads.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public read of the uploads index (which authentic photos exist). No auth: it
 *  only reveals which images the site already shows. */
export async function GET() {
  const index = await readIndex();
  return NextResponse.json(index, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
