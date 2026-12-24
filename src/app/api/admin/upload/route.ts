import { NextResponse, type NextRequest } from "next/server";
import { STD_ANGLES } from "@/data/motorcycles";
import { getMotorcycles } from "@/lib/content.server";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES, uploadKey } from "@/lib/uploads";
import { saveProductImage, removeProductImage } from "@/lib/uploads.server";
import { isAuthenticated } from "@/lib/admin-auth.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

/** POST multipart/form-data: brandId, modelSlug, colorId, angleId, file → saves an authentic product photo. */
export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return bad("unauthorized", 401);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return bad("invalid form data");
  }

  const brandId = String(form.get("brandId") ?? "").trim();
  const modelSlug = String(form.get("modelSlug") ?? "").trim();
  const colorId = String(form.get("colorId") ?? "").trim();
  const angleId = String(form.get("angleId") ?? "").trim();
  const file = form.get("file");

  // Validate against the EFFECTIVE catalogue (static list + admin-created/edited
  // models), so colours and models added through the Content tab can also receive a
  // photo upload. Mirrors the GLB model-upload route.
  const catalogue = await getMotorcycles();
  const model = catalogue.find((m) => m.brandId === brandId && m.slug === modelSlug);
  if (!model) return bad("unknown model");
  if (!model.colors.some((c) => c.id === colorId)) return bad("unknown color");
  // Admin-created models fall back to the standard gallery angles.
  const angles = model.angles.length ? model.angles : STD_ANGLES;
  if (!angles.some((a) => a.id === angleId)) return bad("unknown angle");

  if (!(file instanceof File)) return bad("no file provided");
  if (file.size === 0) return bad("empty file");
  if (file.size > MAX_UPLOAD_BYTES) return bad("file too large (max 10MB)", 413);

  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) return bad("unsupported type (use WebP, JPEG, PNG or AVIF)", 415);

  const bytes = Buffer.from(await file.arrayBuffer());
  const publicPath = await saveProductImage({ brandId, modelSlug, colorId, angleId, ext, bytes });

  return NextResponse.json({
    ok: true,
    key: uploadKey(brandId, modelSlug, colorId, angleId),
    path: publicPath,
  });
}

/** DELETE ?brandId&modelSlug&colorId&angleId → removes an uploaded photo (reverts to placeholder). */
export async function DELETE(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return bad("unauthorized", 401);
  }
  const { searchParams } = new URL(req.url);
  const brandId = (searchParams.get("brandId") ?? "").trim();
  const modelSlug = (searchParams.get("modelSlug") ?? "").trim();
  const colorId = (searchParams.get("colorId") ?? "").trim();
  const angleId = (searchParams.get("angleId") ?? "").trim();
  if (!brandId || !modelSlug || !colorId || !angleId) return bad("missing parameters");

  await removeProductImage(brandId, modelSlug, colorId, angleId);
  return NextResponse.json({ ok: true, key: uploadKey(brandId, modelSlug, colorId, angleId) });
}
