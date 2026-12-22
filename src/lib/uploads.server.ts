/**
 * Server-only filesystem side of the upload system (writes under /public).
 * Never import this from a client component — it uses Node `fs`.
 */
import { promises as fs } from "fs";
import path from "path";
import { KNOWN_IMAGE_EXTS, MEDIA_ROUTE, modelKey, uploadKey, type ModelsIndex, type UploadsIndex } from "./uploads";
import { getSupabase, MEDIA_BUCKET } from "./supabase.server";

const PUBLIC_DIR = path.join(process.cwd(), "public");
export const PRODUCTS_DIR = path.join(PUBLIC_DIR, "products");
const INDEX_FILE = path.join(PRODUCTS_DIR, "index.json");
const MODELS_INDEX_FILE = path.join(PRODUCTS_DIR, "models.json");

/** app_kv table keys that hold the media indexes when on Supabase. The indexes
 *  live in Postgres (not Storage) because Storage reads are CDN-cached, which
 *  would serve a stale index right after an upload/delete. */
const KV_TABLE = "app_kv";
const UPLOADS_INDEX_KEY = "media_uploads_index";
const MODELS_INDEX_KEY = "media_models_index";

/** Served URL (via the media API route) for a stored product-media relative path. */
function mediaUrl(relFromProducts: string): string {
  return `${MEDIA_ROUTE}/${relFromProducts.split(path.sep).join("/")}`;
}

/** ext → content type for stored media (GLB + the accepted image formats). */
function contentTypeForExt(ext: string): string {
  const map: Record<string, string> = {
    glb: "model/gltf-binary",
    webp: "image/webp",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    avif: "image/avif",
  };
  return map[ext] ?? "application/octet-stream";
}

/* ------------------- Supabase Storage helpers (when configured) --------- */

/** Upload bytes to the public media bucket; returns the public CDN URL. */
async function putMedia(objectPath: string, bytes: Buffer, ext: string): Promise<string> {
  const sb = getSupabase()!;
  const { error } = await sb.storage
    .from(MEDIA_BUCKET)
    .upload(objectPath, bytes, { upsert: true, contentType: contentTypeForExt(ext) });
  if (error) throw new Error(`media upload failed: ${error.message}`);
  const url = sb.storage.from(MEDIA_BUCKET).getPublicUrl(objectPath).data.publicUrl;
  // Version query busts the CDN/browser cache when a file is replaced at the same path.
  return `${url}?v=${Date.now()}`;
}

/** Remove objects from the media bucket (missing paths are ignored). */
async function removeMedia(objectPaths: string[]): Promise<void> {
  const sb = getSupabase();
  if (!sb || objectPaths.length === 0) return;
  await sb.storage.from(MEDIA_BUCKET).remove(objectPaths);
}

/** Read a JSON index row from the app_kv table (empty object if absent). */
async function readKvIndex(key: string): Promise<Record<string, string>> {
  const sb = getSupabase();
  if (!sb) return {};
  const { data, error } = await sb.from(KV_TABLE).select("data").eq("key", key).maybeSingle();
  if (error || !data) return {};
  const value = (data as { data: unknown }).data;
  return value && typeof value === "object" ? (value as Record<string, string>) : {};
}

/** Upsert a JSON index row into the app_kv table. */
async function writeKvIndex(key: string, index: Record<string, string>): Promise<void> {
  const sb = getSupabase()!;
  const { error } = await sb.from(KV_TABLE).upsert({ key, data: index, updated_at: new Date().toISOString() });
  if (error) throw new Error(`index write failed: ${error.message}`);
}

/** The admin token required to upload. Falls back to a dev default if unset. */
export function adminToken(): string {
  return process.env.ADMIN_TOKEN?.trim() || "alekhlas-admin";
}

/** Whether a real token was configured via env (vs. the insecure dev default). */
export function isAdminTokenConfigured(): boolean {
  return Boolean(process.env.ADMIN_TOKEN?.trim());
}

/** Constant-time-ish comparison of a supplied token against the configured one. */
export function assertAdmin(token: string | null | undefined): boolean {
  if (!token) return false;
  const expected = adminToken();
  if (token.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i += 1) {
    diff |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

/** Read the uploads index (empty object if none / unreadable). */
export async function readIndex(): Promise<UploadsIndex> {
  if (getSupabase()) return readKvIndex(UPLOADS_INDEX_KEY);
  try {
    const raw = await fs.readFile(INDEX_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as UploadsIndex) : {};
  } catch {
    return {};
  }
}

async function writeIndex(index: UploadsIndex): Promise<void> {
  if (getSupabase()) {
    await writeKvIndex(UPLOADS_INDEX_KEY, index);
    return;
  }
  await fs.mkdir(path.dirname(INDEX_FILE), { recursive: true });
  await fs.writeFile(INDEX_FILE, `${JSON.stringify(index, null, 2)}\n`, "utf8");
}

export interface SaveImageInput {
  brandId: string;
  modelSlug: string;
  colorId: string;
  angleId: string;
  /** stored extension (webp|jpg|png|avif) */
  ext: string;
  bytes: Buffer;
}

/**
 * Persist an authentic product photo under the asset convention and register it
 * in the uploads index. Returns the public path. Any previously stored file for
 * the same slot (other extension) is removed so stale assets never linger.
 */
export async function saveProductImage(input: SaveImageInput): Promise<string> {
  const { brandId, modelSlug, colorId, angleId, ext, bytes } = input;
  const key = uploadKey(brandId, modelSlug, colorId, angleId);
  let served: string;

  if (getSupabase()) {
    // Clear any previously stored extension for this slot, then upload.
    await removeMedia(
      KNOWN_IMAGE_EXTS.filter((e) => e !== ext).map((e) => `${brandId}/${modelSlug}/${colorId}/${angleId}.${e}`),
    );
    served = await putMedia(`${brandId}/${modelSlug}/${colorId}/${angleId}.${ext}`, bytes, ext);
  } else {
    const relDir = path.posix.join("products", brandId, modelSlug, colorId);
    const absDir = path.join(PUBLIC_DIR, relDir);
    await fs.mkdir(absDir, { recursive: true });
    await Promise.all(
      KNOWN_IMAGE_EXTS.filter((e) => e !== ext).map((e) =>
        fs.rm(path.join(absDir, `${angleId}.${e}`), { force: true }).catch(() => {}),
      ),
    );
    const fileName = `${angleId}.${ext}`;
    await fs.writeFile(path.join(absDir, fileName), bytes);
    // index value is the media-route URL (served even for files created post-boot)
    served = mediaUrl(path.posix.join(brandId, modelSlug, colorId, fileName));
  }

  const index = await readIndex();
  index[key] = served;
  await writeIndex(index);
  return served;
}

/* -------------------- site-wide assets (showroom backdrop, …) -------------------- */

/**
 * Persist a single site-wide image asset (e.g. the showroom backdrop) under a
 * reserved `_site/` namespace and return its served URL. Replaces any previous
 * file for the same name (other extension) so nothing stale lingers.
 */
export async function saveSiteAsset(name: string, ext: string, bytes: Buffer): Promise<string> {
  if (getSupabase()) {
    await removeMedia(KNOWN_IMAGE_EXTS.filter((e) => e !== ext).map((e) => `_site/${name}.${e}`));
    return putMedia(`_site/${name}.${ext}`, bytes, ext);
  }
  const absDir = path.join(PUBLIC_DIR, "products", "_site");
  await fs.mkdir(absDir, { recursive: true });
  await Promise.all(
    KNOWN_IMAGE_EXTS.filter((e) => e !== ext).map((e) =>
      fs.rm(path.join(absDir, `${name}.${e}`), { force: true }).catch(() => {}),
    ),
  );
  await fs.writeFile(path.join(absDir, `${name}.${ext}`), bytes);
  return mediaUrl(path.posix.join("_site", `${name}.${ext}`));
}

/** Remove every stored extension of a site-wide asset. */
export async function removeSiteAsset(name: string): Promise<void> {
  if (getSupabase()) {
    await removeMedia(KNOWN_IMAGE_EXTS.map((e) => `_site/${name}.${e}`));
    return;
  }
  const absDir = path.join(PUBLIC_DIR, "products", "_site");
  await Promise.all(
    KNOWN_IMAGE_EXTS.map((e) => fs.rm(path.join(absDir, `${name}.${e}`), { force: true }).catch(() => {})),
  );
}

/* -------------------- authentic 3D models (GLB) -------------------- */

/** Read the 3D-model index (empty object if none / unreadable). */
export async function readModelsIndex(): Promise<ModelsIndex> {
  if (getSupabase()) return readKvIndex(MODELS_INDEX_KEY);
  try {
    const raw = await fs.readFile(MODELS_INDEX_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as ModelsIndex) : {};
  } catch {
    return {};
  }
}

async function writeModelsIndex(index: ModelsIndex): Promise<void> {
  if (getSupabase()) {
    await writeKvIndex(MODELS_INDEX_KEY, index);
    return;
  }
  await fs.mkdir(path.dirname(MODELS_INDEX_FILE), { recursive: true });
  await fs.writeFile(MODELS_INDEX_FILE, `${JSON.stringify(index, null, 2)}\n`, "utf8");
}

/**
 * Persist an authentic GLB for a model (one per model) and register it in the
 * model index. Returns the served URL. These are real, model-specific assets the
 * dealership supplies — they always win over the generic demonstration model.
 */
export async function saveProductModel(brandId: string, modelSlug: string, bytes: Buffer): Promise<string> {
  let served: string;
  if (getSupabase()) {
    served = await putMedia(`${brandId}/${modelSlug}/model.glb`, bytes, "glb");
  } else {
    const absDir = path.join(PUBLIC_DIR, "products", brandId, modelSlug);
    await fs.mkdir(absDir, { recursive: true });
    await fs.writeFile(path.join(absDir, "model.glb"), bytes);
    served = mediaUrl(path.posix.join(brandId, modelSlug, "model.glb"));
  }
  const index = await readModelsIndex();
  index[modelKey(brandId, modelSlug)] = served;
  await writeModelsIndex(index);
  return served;
}

/** Remove an uploaded GLB and its index entry (reverts to the generic/none state). */
export async function removeProductModel(brandId: string, modelSlug: string): Promise<void> {
  if (getSupabase()) {
    await removeMedia([`${brandId}/${modelSlug}/model.glb`]);
  } else {
    const absDir = path.join(PUBLIC_DIR, "products", brandId, modelSlug);
    await fs.rm(path.join(absDir, "model.glb"), { force: true }).catch(() => {});
  }
  const index = await readModelsIndex();
  delete index[modelKey(brandId, modelSlug)];
  await writeModelsIndex(index);
}

/** Remove an uploaded product photo and its index entry. */
export async function removeProductImage(
  brandId: string,
  modelSlug: string,
  colorId: string,
  angleId: string,
): Promise<void> {
  if (getSupabase()) {
    await removeMedia(KNOWN_IMAGE_EXTS.map((e) => `${brandId}/${modelSlug}/${colorId}/${angleId}.${e}`));
  } else {
    const relDir = path.posix.join("products", brandId, modelSlug, colorId);
    const absDir = path.join(PUBLIC_DIR, relDir);
    await Promise.all(
      KNOWN_IMAGE_EXTS.map((e) =>
        fs.rm(path.join(absDir, `${angleId}.${e}`), { force: true }).catch(() => {}),
      ),
    );
  }
  const index = await readIndex();
  delete index[uploadKey(brandId, modelSlug, colorId, angleId)];
  await writeIndex(index);
}
