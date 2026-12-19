# 3D Models — asset slot

This folder holds the GLB/glTF assets served to the interactive 3D viewer.

## Layout

```
public/models/
  generic-motorcycle.glb          # shared generic DEMONSTRATION model (optional)
  <brandId>/<modelSlug>.glb       # authentic, model-specific model (preferred)
public/draco/                     # Draco decoder — only needed if a GLB is Draco-compressed
public/basis/                     # KTX2/Basis transcoder — only needed for KTX2 textures
```

## How resolution works

`src/lib/model3d.ts` → `resolveModel3D(brandId, modelSlug)`:

1. **Authentic** — if `src/data/model3dManifest.ts → authentic3dManifest["<brand>/<model>"]`
   has an entry, that GLB is always used. Registering one **automatically replaces** the
   generic demo for that model, with no component changes.
2. **Generic demo** — otherwise the shared `generic-motorcycle.glb` is used, but **only when
   generic previews are enabled** (see the env flag below). It is always shown with a visible
   "Representative 3D model — demonstration asset, not an exact replica" badge.
3. **None** — otherwise the product page keeps its static 2D gallery (no 3D affordance).

## Production gating

Generic demonstration previews are **off in production by default**. Enable them only in a
non-production/staging context:

```
# .env.local
NEXT_PUBLIC_ENABLE_GENERIC_3D=true
```

In local development they are on by default (set `NEXT_PUBLIC_ENABLE_GENERIC_3D=false` to
force them off). Authentic model-specific GLBs are always shown regardless of this flag.

## Asset requirements

- **Format:** `.glb` (binary glTF 2.0), Y-up, real-world-ish proportions. The viewer centres
  the model and scales its largest axis to ~2 units, so absolute scale is not critical.
- **Compression:** Meshopt (`EXT_meshopt_compression`) is decoded with no extra files.
  Draco is supported — drop the decoder in `public/draco/` (from
  `node_modules/three/examples/jsm/libs/draco/`). KTX2 textures: drop the Basis transcoder in
  `public/basis/` and attach a `KTX2Loader` in `GLBModel.tsx`'s loader hook (see the comment
  there). Target well under ~5 MB per model for mobile.
- **Paint meshes:** name bodywork materials/meshes with any of
  `body, paint, tank, fairing, fender, cowl, panel` so the colour configurator targets them;
  otherwise the largest surface is recoloured as a fallback.
- **Do not** upload a model that misrepresents a real product. The generic model must read as
  a neutral representative motorcycle, never a low-quality cartoon.

## Authenticity

Per project policy, no 3D file here may be a fabricated, inaccurate replica of a real
motorcycle. Use either (a) a genuine, accurate manufacturer/CC-licensed model for that exact
machine, or (b) a clearly-labelled generic demonstration model. The generic slot is for the
latter and is badged and production-gated accordingly.
