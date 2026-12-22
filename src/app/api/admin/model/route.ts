import { NextResponse, type NextRequest } from "next/server";
import { getMotorcycles } from "@/lib/content.server";
import { MAX_MODEL_BYTES, modelKey } from "@/lib/uploads";
import { assertAdmin, saveProductModel, removeProductModel } from "@/lib/uploads.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

/** The ASCII magic of a binary glTF file: "glTF". */
function isGlb(bytes: Buffer): boolean {
  return bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "glTF";
}

/** POST multipart/form-data: brandId, modelSlug, file → saves an authentic GLB model. */
export async function POST(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) return bad("unauthorized", 401);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return bad("invalid form data");
  }

  const brandId = String(form.get("brandId") ?? "").trim();
  const modelSlug = String(form.get("modelSlug") ?? "").trim();
  const file = form.get("file");

  // Validate against the EFFECTIVE catalogue (static list + admin-created models),
  // so models added through the Content tab can also receive a GLB upload.
  const catalogue = await getMotorcycles();
  if (!catalogue.some((m) => m.brandId === brandId && m.slug === modelSlug)) {
    return bad("unknown model");
  }
  if (!(file instanceof File)) return bad("no file provided");
  if (file.size === 0) return bad("empty file");
  if (file.size > MAX_MODEL_BYTES) return bad("file too large (max 50MB)", 413);

  const bytes = Buffer.from(await file.arrayBuffer());
  // Trust the content, not the name/type: GLB is often sent as octet-stream.
  if (!file.name.toLowerCase().endsWith(".glb") || !isGlb(bytes)) {
    return bad("unsupported type (upload a binary .glb model)", 415);
  }

  const path = await saveProductModel(brandId, modelSlug, bytes);
  return NextResponse.json({ ok: true, key: modelKey(brandId, modelSlug), path });
}

/** DELETE ?brandId&modelSlug → removes an uploaded GLB. */
export async function DELETE(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) return bad("unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const brandId = (searchParams.get("brandId") ?? "").trim();
  const modelSlug = (searchParams.get("modelSlug") ?? "").trim();
  if (!brandId || !modelSlug) return bad("missing parameters");

  await removeProductModel(brandId, modelSlug);
  return NextResponse.json({ ok: true, key: modelKey(brandId, modelSlug) });
}
