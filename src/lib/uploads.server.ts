/**
 * Server-only filesystem side of the upload system (writes under /public).
 * Never import this from a client component — it uses Node `fs`.
 */
import { promises as fs } from "fs";
import path from "path";
import { KNOWN_IMAGE_EXTS, MEDIA_ROUTE, modelKey, uploadKey, type ModelsIndex, type UploadsIndex } from "./uploads";

const PUBLIC_DIR = path.join(process.cwd(), "public");
export const PRODUCTS_DIR = path.join(PUBLIC_DIR, "products");
const INDEX_FILE = path.join(PRODUCTS_DIR, "index.json");
const MODELS_INDEX_FILE = path.join(PRODUCTS_DIR, "models.json");

/** Served URL (via the media API route) for a stored product-media relative path. */
function mediaUrl(relFromProducts: string): string {
  return `${MEDIA_ROUTE}/${relFromProducts.split(path.sep).join("/")}`;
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
  try {
    const raw = await fs.readFile(INDEX_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as UploadsIndex) : {};
  } catch {
    return {};
  }
}

async function writeIndex(index: UploadsIndex): Promise<void> {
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
  const served = mediaUrl(path.posix.join(brandId, modelSlug, colorId, fileName));
  const index = await readIndex();
  index[uploadKey(brandId, modelSlug, colorId, angleId)] = served;
  await writeIndex(index);
  return served;
}

/* -------------------- authentic 3D models (GLB) -------------------- */

/** Read the 3D-model index (empty object if none / unreadable). */
export async function readModelsIndex(): Promise<ModelsIndex> {
  try {
    const raw = await fs.readFile(MODELS_INDEX_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as ModelsIndex) : {};
  } catch {
    return {};
  }
}

async function writeModelsIndex(index: ModelsIndex): Promise<void> {
  await fs.mkdir(path.dirname(MODELS_INDEX_FILE), { recursive: true });
  await fs.writeFile(MODELS_INDEX_FILE, `${JSON.stringify(index, null, 2)}\n`, "utf8");
}

/**
 * Persist an authentic GLB for a model (one per model) and register it in the
 * model index. Returns the served URL. These are real, model-specific assets the
 * dealership supplies — they always win over the generic demonstration model.
 */
export async function saveProductModel(brandId: string, modelSlug: string, bytes: Buffer): Promise<string> {
  const absDir = path.join(PUBLIC_DIR, "products", brandId, modelSlug);
  await fs.mkdir(absDir, { recursive: true });
  await fs.writeFile(path.join(absDir, "model.glb"), bytes);

  const served = mediaUrl(path.posix.join(brandId, modelSlug, "model.glb"));
  const index = await readModelsIndex();
  index[modelKey(brandId, modelSlug)] = served;
  await writeModelsIndex(index);
  return served;
}

/** Remove an uploaded GLB and its index entry (reverts to the generic/none state). */
export async function removeProductModel(brandId: string, modelSlug: string): Promise<void> {
  const absDir = path.join(PUBLIC_DIR, "products", brandId, modelSlug);
  await fs.rm(path.join(absDir, "model.glb"), { force: true }).catch(() => {});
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
  const relDir = path.posix.join("products", brandId, modelSlug, colorId);
  const absDir = path.join(PUBLIC_DIR, relDir);
  await Promise.all(
    KNOWN_IMAGE_EXTS.map((e) =>
      fs.rm(path.join(absDir, `${angleId}.${e}`), { force: true }).catch(() => {}),
    ),
  );
  const index = await readIndex();
  delete index[uploadKey(brandId, modelSlug, colorId, angleId)];
  await writeIndex(index);
}
