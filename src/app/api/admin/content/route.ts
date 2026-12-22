import { NextResponse, type NextRequest } from "next/server";
import { assertAdmin } from "@/lib/uploads.server";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/config";
import { flattenStrings, type HomeSection, type HomeSectionId } from "@/lib/content";
import {
  readOverrides,
  getMotorcycles,
  getBranches,
  getCategories,
  getBrands,
  getSettings,
  setSettings,
  getHomeSections,
  setHomeSections,
  patchMotorcycle,
  createMotorcycle,
  deleteMotorcycle,
  patchBranch,
  createBranch,
  deleteBranch,
  patchCategory,
  createCategory,
  deleteCategory,
  patchBrand,
  createBrand,
  deleteBrand,
  setString,
  clearString,
} from "@/lib/content.server";
import {
  sanitizeMotorcyclePatch,
  buildMotorcycle,
  sanitizeBranchPatch,
  buildBranch,
  sanitizeCategoryPatch,
  buildCategory,
  sanitizeBrandPatch,
  buildBrand,
  sanitizeSettings,
  type Refs,
} from "@/lib/content-validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

const unauthorized = () => NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
const bad = (error: string, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ ok: false, error, ...extra }, { status: 400 });

async function refs(): Promise<Refs> {
  const [cats, brs, brandList] = await Promise.all([getCategories(), getBranches(), getBrands()]);
  return {
    brandIds: brandList.map((b) => b.id),
    categoryIds: cats.map((c) => c.id),
    branchIds: brs.map((b) => b.id),
  };
}

/** GET — token-gated: everything the admin content editor needs. */
export async function GET(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) return unauthorized();
  const [overrides, motorcycles, branchList, categories, brandList, settings, home] = await Promise.all([
    readOverrides(),
    getMotorcycles(),
    getBranches(),
    getCategories(),
    getBrands(),
    getSettings(),
    getHomeSections(),
  ]);
  return NextResponse.json(
    {
      ok: true,
      overrides,
      motorcycles,
      branches: branchList,
      categories,
      settings,
      home,
      brands: brandList.map((b) => ({ id: b.id, name: b.name, partner: b.partner ?? false })),
      strings: {
        en: flattenStrings(getDictionary("en")),
        ar: flattenStrings(getDictionary("ar")),
        overrides: overrides.strings ?? {},
      },
    },
    { headers: NO_STORE },
  );
}

/** POST — token-gated: a single content mutation described by `action`. */
export async function POST(req: NextRequest) {
  if (!assertAdmin(req.headers.get("x-admin-token"))) return unauthorized();
  const body = (await req.json().catch(() => null)) as { action?: string } & Record<string, unknown>;
  if (!body || typeof body.action !== "string") return bad("invalid");
  const r = await refs();

  try {
    switch (body.action) {
      /* motorcycles */
      case "patchMotorcycle": {
        const slug = String(body.slug ?? "");
        const existing = (await getMotorcycles()).some((m) => m.slug === slug);
        if (!existing) return bad("not_found");
        const fields = sanitizeMotorcyclePatch((body.fields ?? {}) as Record<string, unknown>, r);
        await patchMotorcycle(slug, fields);
        return ok();
      }
      case "createMotorcycle": {
        const slugs = (await getMotorcycles()).map((m) => m.slug);
        const built = buildMotorcycle((body.model ?? {}) as Record<string, unknown>, r, slugs);
        if (!built.ok) return bad("validation", { errors: built.errors });
        await createMotorcycle(built.value);
        return ok({ slug: built.value.slug });
      }
      case "deleteMotorcycle": {
        await deleteMotorcycle(String(body.slug ?? ""));
        return ok();
      }

      /* branches */
      case "patchBranch": {
        const id = String(body.id ?? "");
        if (!(await getBranches()).some((b) => b.id === id)) return bad("not_found");
        await patchBranch(id, sanitizeBranchPatch((body.fields ?? {}) as Record<string, unknown>));
        return ok();
      }
      case "createBranch": {
        const ids = (await getBranches()).map((b) => b.id);
        const built = buildBranch((body.branch ?? {}) as Record<string, unknown>, ids);
        if (!built.ok) return bad("validation", { errors: built.errors });
        await createBranch(built.value);
        return ok({ id: built.value.id });
      }
      case "deleteBranch": {
        await deleteBranch(String(body.id ?? ""));
        return ok();
      }

      /* categories */
      case "patchCategory": {
        const id = String(body.id ?? "");
        if (!(await getCategories()).some((c) => c.id === id)) return bad("not_found");
        await patchCategory(id, sanitizeCategoryPatch((body.fields ?? {}) as Record<string, unknown>));
        return ok();
      }
      case "createCategory": {
        const ids = (await getCategories()).map((c) => c.id);
        const built = buildCategory((body.category ?? {}) as Record<string, unknown>, ids);
        if (!built.ok) return bad("validation", { errors: built.errors });
        await createCategory(built.value);
        return ok({ id: built.value.id });
      }
      case "deleteCategory": {
        await deleteCategory(String(body.id ?? ""));
        return ok();
      }

      /* brands (manufacturers) */
      case "patchBrand": {
        const id = String(body.id ?? "");
        if (!(await getBrands()).some((b) => b.id === id)) return bad("not_found");
        await patchBrand(id, sanitizeBrandPatch((body.fields ?? {}) as Record<string, unknown>));
        return ok();
      }
      case "createBrand": {
        const ids = (await getBrands()).map((b) => b.id);
        const built = buildBrand((body.brand ?? {}) as Record<string, unknown>, ids);
        if (!built.ok) return bad("validation", { errors: built.errors });
        await createBrand(built.value);
        return ok({ id: built.value.id });
      }
      case "deleteBrand": {
        const id = String(body.id ?? "");
        // Guard: don't orphan models that still reference this brand.
        if ((await getMotorcycles()).some((m) => m.brandId === id)) {
          return bad("brand_in_use");
        }
        await deleteBrand(id);
        return ok();
      }

      /* site settings */
      case "setSettings": {
        await setSettings(sanitizeSettings((body.settings ?? {}) as Record<string, unknown>));
        return ok();
      }

      /* home-page layout */
      case "setHomeSections": {
        const raw = Array.isArray(body.sections) ? body.sections : [];
        const sections: HomeSection[] = raw.map((s) => {
          const o = (s ?? {}) as Record<string, unknown>;
          return { id: String(o.id ?? "") as HomeSectionId, enabled: o.enabled !== false };
        });
        await setHomeSections(sections);
        return ok();
      }

      /* strings */
      case "setString": {
        const locale = String(body.locale ?? "");
        const path = String(body.path ?? "").slice(0, 200);
        if (!isLocale(locale) || !path) return bad("invalid");
        await setString(locale, path, String(body.value ?? "").slice(0, 2000));
        return ok();
      }
      case "clearString": {
        const locale = String(body.locale ?? "");
        const path = String(body.path ?? "");
        if (!isLocale(locale) || !path) return bad("invalid");
        await clearString(locale, path);
        return ok();
      }

      default:
        return bad("unknown_action");
    }
  } catch {
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}

function ok(extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: true, ...extra }, { headers: NO_STORE });
}
