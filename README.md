# ALEKHLAS MOTORS — الإخلاص موتورز

A production-quality bilingual (English LTR / Arabic RTL) motorcycle & scooter showroom
platform. It faithfully reproduces the **approved "Showroom Platform" design** (primary
reference) and layers in the **"Cinematic Experience"** motion, graphics and interactive
concepts (secondary reference) — original UI/UX + cinematic visuals + premium motion +
production engineering.

> Hero headline preserved as **“More Than a Ride.”** · White-and-blue automotive aesthetic
> preserved · prices/specs shown as clearly-labeled **indicative placeholders** (never
> fabricated), matching the source design.

## Tech stack

- **Next.js 14 (App Router)** + **TypeScript (strict)**
- **Tailwind CSS 3.4** — design tokens ported verbatim from the approved design system
- **GSAP + ScrollTrigger** — scroll-driven technical storytelling
- **Motion for React** (`motion/react`) — component & micro-interactions
- **Lenis** — optional smooth scroll (auto-disabled under reduced motion)
- **lucide-react** icons · **next/font** (Barlow Condensed, Manrope, Cairo) · **next/image** (AVIF/WebP)
- **zustand** (persisted) — favorites & compare

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000  → redirects to /en
npm run build && npm start
npm run typecheck  # tsc --noEmit (strict)
npm run lint
```

Routes: `/en` · `/ar` · `/{locale}/catalog` · `/{locale}/motorcycles/{slug}` ·
`/{locale}/installments` · `/{locale}/admin` (Media Manager).

## Project structure

```
src/
  app/[locale]/           # localized routes (html lang/dir set per locale)
    page.tsx              # homepage (hero → categories → brands → featured → …)
    catalog/              # filterable catalog
    motorcycles/[slug]/   # details: viewer + hotspots + scroll story + specs
    installments/         # installment calculator
    admin/                # upload-ready media dashboard scaffold
  components/
    layout/   ui/   motion/   cinematic/   home/   product/   catalog/   calculator/
  data/       # motorcycles, brands, categories, branches, asset manifest
  i18n/       # config, en/ar dictionaries, loader
  lib/        # finance (configurable), format (EGP), assets resolver, motion, cn
  store/      # favorites/compare, toasts
```

## Design integration matrix (how the two references combine)

| Element | Source | Treatment |
| --- | --- | --- |
| Layout, section order, nav, footer, grid, typography, tokens | Showroom (1st) | Preserved verbatim |
| Hero headline, product cards, catalog, calculator flow | Showroom (1st) | Preserved |
| Radial platform glow, blueprint grid, tunnel scrim, light beams, floor reflection | Cinematic (2nd) | Re-implemented as CSS/SVG layers |
| Scroll-driven technical storytelling | Cinematic (2nd) | New GSAP component, added to details |
| 360 / color configurator / hotspots | Cinematic (2nd) | Folded into reusable `MotorcycleViewer` |
| Cash/installment inquiry modal | Cinematic (2nd) | New accessible dialog |
| Dark global theme, alt typography (Space Grotesk/Ubuntu/Mono) | Cinematic (2nd) | **Intentionally not adopted** |

## Reusable product-asset system

UI components never hardcode image paths — they ask `resolveProductImage()` which returns
either a registered authentic photo or a **branded studio placeholder** (illuminated
platform + silhouette + reflection). A wrong photo is therefore never shown for a model.

```
public/products/<brand>/<model>/<color>/<angle>.webp   # product photo
public/products/<brand>/<model>/360/01..NN.webp         # optional 360 sequence
public/products/<brand>/<model>/video.mp4               # optional walkaround
```

Register real media in `src/data/assetManifest.ts` (or via the `/admin` dashboard once a
backend is wired). The 360 viewer and walkaround button appear automatically only when real
frames/video are registered. Cinematic **background** photography lives separately in
`public/images/cinematic/` and is strictly atmospheric (see its `CREDITS.md`).

## Financing

`src/lib/finance.ts` holds **configurable** rules (terms, down-payment bounds, and a single
flat cost factor mirroring the approved calculator). All monthly figures are **indicative
estimates** — not real rates, fees, or offers.

## Internationalization & RTL

- `/en` (LTR, Manrope/Barlow Condensed) and `/ar` (RTL, Cairo) with full dictionary parity.
- `dir`/`lang` set on `<html>` per locale; logical properties + `ltr:`/`rtl:` variants used
  throughout; directional icons mirror in RTL.

## Accessibility & performance

- `prefers-reduced-motion` honored globally and per-component (GSAP/Lenis/Motion disabled).
- Keyboard-accessible dialogs, focus-visible rings, skip link, ARIA labels/pressed states.
- `next/image` responsive AVIF/WebP + lazy loading; only transform/opacity animated; no
  layout shift from animations; no horizontal overflow.

## Notes on authenticity

The original Stitch motorcycle/hero photos had expired and were unrecoverable. Per the
agreed approach, licensed cinematic stock is used for ambiance only, branded placeholders
stand in for product photos until authentic ones are added, and all prices/specs remain
labeled indicative — nothing about a real motorcycle is fabricated or altered.

---

Reference Stitch exports are kept under `_design-refs/` (git-ignored) for comparison.
