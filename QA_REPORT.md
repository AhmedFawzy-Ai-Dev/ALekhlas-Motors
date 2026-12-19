# ALEKHLAS MOTORS — QA & Fidelity Audit Report

**Date:** 2026-12-08
**Build:** Next.js 14.2.18 production build (`next start`), tested at `http://localhost:3000`
**Scope:** Visual fidelity, cinematic/motion, functional, asset management, business-data, and engineering-quality audit against the approved `stitch_alekhlas_motors_showroom_platform` design.

---

## 1. Executive summary

The site is **feature-complete and matches the approved showroom design** in layout, color, typography, section order, and navigation. All interactive features work. Engineering checks (TypeScript, ESLint, production build) are **green**. One real bug was found and fixed during this audit (mobile bottom-nav label overlap). No console errors. No fabricated specs/prices — all commercial figures are explicitly labeled indicative placeholders.

**Overall status: PASS** (with the understood caveat that imagery is branded placeholders and some flows are front-end scaffolds pending backend — see §7–8).

---

## 2. Visual fidelity audit

Pages reviewed in English at 1440px, plus Arabic RTL at desktop and mobile (375px).

| Page | Route | Result |
|---|---|---|
| Home | `/en` | ✅ Hero headline **"MORE THAN A RIDE."** preserved; white-and-navy aesthetic; badge, dual CTAs, Showroom Highlights card, 6 category cards, partner brands, featured grid, installment banner, offer, Why-us, wholesale, branches, footer — all present and in original order. |
| Catalog | `/en/catalog` | ✅ Filter sidebar (search, brand checkboxes w/ counts, category pills), sort dropdown, "Showing 7 of 7 models", product cards with placeholder + favorite + compare. |
| Details | `/en/motorcycles/[slug]` | ✅ Breadcrumb, interactive viewer (hotspots, zoom, 4 angle thumbs), color configurator, branch availability, Book/Quote/WhatsApp CTAs, scroll-story. |
| Installments | `/en/installments` | ✅ Model select, down-payment slider, term pills, live estimate summary, disclaimers. |
| Admin | `/en/admin` | ✅ Media Manager scaffold: path-convention docs, per-model/color/angle upload rows. |

**Breakpoints:** Verified clean layout at desktop (1440) and mobile (375). Header collapses to logo + icons + hamburger on mobile; bottom tab bar on mobile; desktop mega-nav on wide.

**Arabic RTL (`/ar`):** ✅ Full mirror — logo moves right, nav right-aligned, hero background photo mirrors to the left, arrows flip direction, Arabic headline **"أكثر من مجرد قيادة."** correctly renders "More Than a Ride." Cairo font applied.

---

## 3. Cinematic / motion audit

All motion verified as **real and running**, not static mockups:

- **Hero entrance** — fade-up animation on headline/subtitle/CTAs (observed animating on each load).
- **Lenis smooth scroll** — confirmed active (wheel input eases rather than jumping).
- **GSAP ScrollTrigger storytelling** — "ENGINEERED IN DETAIL" section on details page scrolls through component chapters (ENGINE → "Responsive Power Delivery").
- **Cinematic backgrounds** — hero/atmospheric photo layers behind navy gradient + blueprint grid + platform glow, used **only as backgrounds** (never representing a specific model).
- **Micro-interactions** — card hover, nav underline animation, toast slide-in, interactive viewer hotspots.
- **Reduced-motion** — global safety net in `globals.css`; Lenis disabled under `prefers-reduced-motion`.

---

## 4. Functional testing

| Feature | Test | Result |
|---|---|---|
| Nav / routing | All 26 routes prerender; links resolve | ✅ |
| Locale switch | EN↔AR preserves current path (`/en/admin`→`/ar/admin`) | ✅ |
| Catalog search | Typed "keeway" → narrowed 7→3 (RKZ, RKV, Superlight) | ✅ |
| Favorites | Heart toggle → "Remove" state + toast + header badge → 1 | ✅ |
| Favorites persistence | Badge survived reload (zustand persist) | ✅ |
| Compare | Add to tray (max 3), "Compare Now" opens side-by-side spec modal | ✅ |
| Color configurator | Swatch click updated "Midnight Navy Metallic"→"Matte Black" + viewer | ✅ |
| Hotspots | Component markers respond on the viewer | ✅ |
| Installment calculator | 24mo → EGP 4,251; 12mo → EGP 8,502 (recalculated live); WhatsApp deep-link updates | ✅ |
| Mobile hamburger drawer | Opens 2-col nav grid + language switch | ✅ |
| Mobile bottom tab bar | Home / Models / Plans / Saved, even columns, no overlap *(fixed — see §6)* | ✅ |
| Asset fallback | Branded StudioPlaceholder renders everywhere a photo is absent | ✅ |
| Console | No errors on any page | ✅ |

---

## 5. Asset-management audit

- **Resolver-driven:** `resolveProductImage` returns a real photo when present in `src/data/assetManifest.ts`, else the branded `StudioPlaceholder`. Manifest seeded empty → placeholders display site-wide with "Showroom photo pending".
- **Separation:** Product images and cinematic background layers are distinct — no background is used to represent a specific model.
- **Organized by brand / model / color / angle,** with slots for 360 sequences and walkaround video (shown only when a sequence/video exists).
- **Admin Media Manager** documents the drop-in path convention and lists every model/color/angle slot — UI is a **scaffold** (upload buttons are not yet wired to a backend; see §8).
- **Optimization:** `next/image` (responsive + lazy) throughout; AVIF/WebP enabled in `next.config`.

---

## 6. Bug found & fixed in this audit

**Mobile bottom-nav label overlap (375px).** The bottom tab bar reused the long header labels ("Motorcycles", "Installment Plans", "View saved favorites"), which overflowed their 4 columns and overlapped. `truncate` wasn't constraining because the label span had no bounded width.

**Fix:**
- Added dedicated short tab labels to both dictionaries (`tabbar`: Home / Models / Plans / Saved · الرئيسية / الموديلات / الأقساط / المحفوظة) — `src/i18n/dictionaries/en.ts`, `ar.ts`.
- `MobileNav.tsx` now uses `dict.tabbar.*` and constrains the label (`min-w-0` on the link, `w-full truncate text-center` on the label) so it can never overflow.
- Re-verified after rebuild: clean, evenly spaced, no overlap, in EN and AR.

---

## 7. Business-data validation

All commercial figures are **demo/indicative placeholders**, explicitly labeled — nothing is presented as official ALEKHLAS policy:

- Prices shown as "Cash (Indicative)" / "EGP … (indicative)"; monthly as "Est. … /mo".
- Catalog/featured subtitles state figures are "indicative placeholders pending final showroom quote".
- Installment page disclaimer: "indicative estimates, distinct from confirmed financing offers … subject to ALEKHLAS MOTORS financing policies."
- Footer: "Prices in EGP are indicative placeholders."
- The **1.23 installment factor is an internal demo assumption**, surfaced only as an estimate behind "Subject to financing policy" — **not** labeled an official 23% rate.
- Branch names/addresses, hotline/WhatsApp numbers, and specs are placeholders (e.g. "Nasr City Flagship (Placeholder Address)", "+20 100 000 0000").

---

## 8. Engineering quality

| Check | Result |
|---|---|
| `tsc --noEmit` (strict, `noUncheckedIndexedAccess`) | ✅ Pass |
| `next lint` (ESLint) | ✅ No warnings or errors |
| `next build` (production) | ✅ 26 routes prerendered |
| Bundle sizes | 87 kB shared; pages 87–207 kB (details page heaviest at 207 kB) |
| Console errors | ✅ None observed |
| Broken images | ✅ None (placeholders render as SVG, no 404s) |

---

## 9. Placeholder / demo data (replace before launch)

- All model prices, monthly estimates, and spec values (`src/data/motorcycles.ts`).
- The 1.23 finance factor, term list, down-payment range (`src/lib/finance.ts`).
- Branch names, addresses, hours, hotline & WhatsApp numbers, email.
- All product imagery (branded placeholders → authentic photos via `assetManifest.ts`).
- Cinematic background photos are licensed stock for ambiance — see `public/images/cinematic/CREDITS.md`; confirm licensing before production.

---

## 10. Backend / integration work still required (front-end scaffolds only)

- **Admin Media Manager uploads** — UI scaffold only; needs storage + an endpoint to write `assetManifest.ts` entries.
- **Request Quote / Book a Showroom Visit / Wholesale inquiry** — CTAs present; need a form handler / CRM or email integration (currently WhatsApp deep-links + static CTAs).
- **Inventory / availability** — hard-coded; needs a live source.
- **Finance quotation** — client-side estimate only; needs the real policy engine / lender integration.
- **Search/filter** — client-side over local data; fine for current catalog size, revisit if the catalog grows large or moves server-side.

---

## 11. Not claimed as production-ready

Per the brief: the imagery (branded placeholders), all commercial data, and the admin-upload / inquiry / inventory / finance flows are **demonstration scaffolds**, not production-ready. The **front-end application, design fidelity, bilingual UX, motion system, and engineering build are** complete and verified.
