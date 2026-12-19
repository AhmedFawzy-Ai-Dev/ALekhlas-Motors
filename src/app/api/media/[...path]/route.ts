import { NextResponse, type NextRequest } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { PRODUCTS_DIR } from "@/lib/uploads.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
  mp4: "video/mp4",
  glb: "model/gltf-binary",
  gltf: "model/gltf+json",
};

/**
 * Streams uploaded product media from /public/products. Needed because
 * `next start` does not serve files created after the server booted. Path is
 * sanitized and confined to the products directory.
 */
export async function GET(_req: NextRequest, { params }: { params: { path?: string[] } }) {
  const segments = params.path ?? [];
  if (
    segments.length === 0 ||
    segments.some((s) => !s || s === "." || s === ".." || s.includes("/") || s.includes("\\"))
  ) {
    return new NextResponse("bad request", { status: 400 });
  }

  const abs = path.join(PRODUCTS_DIR, ...segments);
  const rel = path.relative(PRODUCTS_DIR, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    return new NextResponse("forbidden", { status: 403 });
  }

  try {
    const data = await fs.readFile(abs);
    const ext = path.extname(abs).slice(1).toLowerCase();
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return new NextResponse("not found", { status: 404 });
  }
}
