import { NextResponse, type NextRequest } from "next/server";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/uploads";
import { assertAdmin, saveSiteAsset, removeSiteAsset } from "@/lib/uploads.server";
import { setSettings } from "@/lib/content.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The only site asset this route manages for now. */
const SHOWROOM_BACKDROP = "showroom-backdrop";

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

/**
 * POST multipart/form-data: file → stores the showroom backdrop image and points
 * the live site settings at it. One call uploads AND activates it.
 */
export async function POST(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) return bad("unauthorized", 401);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return bad("invalid form data");
  }

  const file = form.get("file");
  if (!(file instanceof File)) return bad("no file provided");
  if (file.size === 0) return bad("empty file");
  if (file.size > MAX_UPLOAD_BYTES) return bad("file too large (max 10MB)", 413);

  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) return bad("unsupported type (use WebP, JPEG, PNG or AVIF)", 415);

  const bytes = Buffer.from(await file.arrayBuffer());
  const url = await saveSiteAsset(SHOWROOM_BACKDROP, ext, bytes);
  await setSettings({ showroomBackdrop: url });

  return NextResponse.json({ ok: true, url });
}

/** DELETE → removes the custom backdrop and reverts to the built-in default. */
export async function DELETE(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) return bad("unauthorized", 401);
  await removeSiteAsset(SHOWROOM_BACKDROP);
  await setSettings({ showroomBackdrop: "" });
  return NextResponse.json({ ok: true });
}
