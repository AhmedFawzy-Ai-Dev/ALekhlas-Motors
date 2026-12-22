"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { Model3DAsset } from "@/types";

/**
 * Stage ground plane (normalized units). The model's wheels are dropped here so the bike
 * stands on the floor / its contact shadow instead of floating. The viewer places the contact
 * shadow at this same height and orbits the camera around the model's centre.
 */
export const STAGE_GROUND_Y = -1;

/** Crisp textures at grazing angles and on close zoom: max anisotropic filtering + mipmaps. */
function sharpenTextures(mat: THREE.MeshStandardMaterial, maxAniso: number) {
  const maps = [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap, mat.aoMap, mat.emissiveMap];
  for (const t of maps) {
    if (!t) continue;
    t.anisotropy = maxAniso;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
  }
}

const PAINT_EXCLUDE = ["glass", "window", "lens", "chrome", "metal", "rubber", "tire", "tyre", "seat", "black", "disc", "rim", "mirror"];

/** Does a material/mesh name look like paintable bodywork? */
function isPaintMaterial(name: string, hints: string[]): boolean {
  const n = name.toLowerCase();
  if (hints.length && hints.some((h) => n.includes(h.toLowerCase()))) return true;
  if (PAINT_EXCLUDE.some((x) => n.includes(x))) return false;
  // No hint match and not obviously excluded → treat largest surfaces as paint (handled by fallback).
  return false;
}

interface ExplodablePart {
  object: THREE.Object3D;
  base: THREE.Vector3;
  dir: THREE.Vector3;
}

export function GLBModel({
  asset,
  color,
  explodeTarget,
  onReady,
  onFit,
}: {
  asset: Model3DAsset;
  color: string | null;
  /** 0 = assembled, 1 = fully exploded */
  explodeTarget: number;
  onReady?: () => void;
  /** Reports the model's vertical centre (world Y) after it is grounded, so the viewer can
   *  aim the orbit camera and shift model-space hotspots by the same amount. */
  onFit?: (centerY: number) => void;
}) {
  // Draco decoder served locally from /public/draco (only fetched if the GLB is Draco-packed);
  // Meshopt is decoded by the bundled decoder (no external files). KTX2: see README — attach a
  // KTX2Loader in an extendLoader when an authentic KTX2 asset is registered.
  const gltf = useGLTF(asset.src, "/draco/");
  const maxAniso = useThree((s) => s.gl.capabilities.getMaxAnisotropy());

  const paintMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const partsRef = useRef<ExplodablePart[]>([]);
  const explodeRef = useRef(0);

  // Build a normalized, independently-coloured clone once per asset.
  const root = useMemo(() => {
    const clone = gltf.scene.clone(true);

    // Center + uniform-scale to ~2 units on the largest axis.
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2 / maxDim;

    const group = new THREE.Group();
    // Centre on X/Z, but drop the model's BASE to the local ground plane so after scaling the
    // wheels sit at y=0; the whole group is then lowered to STAGE_GROUND_Y — the bike stands on
    // the stage floor (and its contact shadow) rather than floating at mid-height.
    clone.position.set(-center.x, -box.min.y, -center.z);
    group.add(clone);
    group.scale.setScalar(scale);
    group.position.y = STAGE_GROUND_Y;
    // World Y of the model's vertical centre once grounded — the viewer orbits here and shifts
    // every model-space hotspot by this amount (they were authored around a centred model).
    group.userData.centerY = STAGE_GROUND_Y + (size.y * scale) / 2;

    // Clone paint materials (so recolouring never mutates the cached original) and
    // collect explodable parts (direct children of the loaded scene).
    // An authentic baked asset keeps its real materials — never classified or recoloured.
    const baked = asset.bakedMaterials === true;
    const paintMats: THREE.MeshStandardMaterial[] = [];
    const hints = asset.paintMeshes ?? [];
    const candidatePaint: { mat: THREE.MeshStandardMaterial; area: number }[] = [];

    clone.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const original = mesh.material;
      const mats: THREE.Material[] = Array.isArray(original) ? original : original ? [original] : [];
      const cloned = mats.map((m) => {
        const cm = (m as THREE.MeshStandardMaterial).clone();
        sharpenTextures(cm, maxAniso);
        return cm;
      });
      if (!baked) {
        cloned.forEach((cm) => {
          const named = `${cm.name} ${mesh.name}`;
          if (isPaintMaterial(named, hints)) {
            paintMats.push(cm);
          } else {
            // Track as fallback paint candidate by surface-extent.
            mesh.geometry.computeBoundingBox();
            const bb = mesh.geometry.boundingBox;
            const area = bb ? bb.getSize(new THREE.Vector3()).length() : 0;
            candidatePaint.push({ mat: cm, area });
          }
        });
      }
      if (cloned.length === 1) mesh.material = cloned[0]!;
      else if (cloned.length > 1) mesh.material = cloned;
    });

    // If no material matched paint hints, fall back to the largest-surface material.
    if (!baked && paintMats.length === 0 && candidatePaint.length) {
      candidatePaint.sort((a, b) => b.area - a.area);
      const largest = candidatePaint[0];
      if (largest) paintMats.push(largest.mat);
    }
    paintMatsRef.current = paintMats;

    // Explodable parts: offset each top-level child radially from the model centre.
    const parts: ExplodablePart[] = [];
    clone.children.forEach((child) => {
      const childBox = new THREE.Box3().setFromObject(child);
      const childCenter = new THREE.Vector3();
      childBox.getCenter(childCenter);
      const dir = childCenter.clone().sub(new THREE.Vector3(0, 0, 0));
      if (dir.lengthSq() < 1e-4) dir.set(0, 1, 0);
      dir.normalize().multiplyScalar(0.6);
      parts.push({ object: child, base: child.position.clone(), dir });
    });
    partsRef.current = parts;

    return group;
  }, [gltf.scene, asset.paintMeshes, asset.bakedMaterials, maxAniso]);

  // Apply the configurable paint colour (never for authentic baked assets).
  useEffect(() => {
    if (!color || asset.bakedMaterials) return;
    const c = new THREE.Color(color);
    paintMatsRef.current.forEach((m) => {
      m.color.copy(c);
      m.needsUpdate = true;
    });
  }, [color]);

  useEffect(() => {
    onReady?.();
    onFit?.((root.userData.centerY as number) ?? 0);
  }, [onReady, onFit, root]);

  // Smoothly animate the exploded view.
  useFrame((_, delta) => {
    const t = explodeRef.current;
    const next = THREE.MathUtils.damp(t, explodeTarget, 6, delta);
    if (Math.abs(next - t) < 1e-4 && next === explodeRef.current) return;
    explodeRef.current = next;
    partsRef.current.forEach(({ object, base, dir }) => {
      object.position.set(
        base.x + dir.x * next,
        base.y + dir.y * next,
        base.z + dir.z * next,
      );
    });
  });

  // Dispose every GPU resource owned by this clone on unmount.
  useEffect(() => {
    const disposed = root;
    return () => {
      disposed.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            const std = m as THREE.MeshStandardMaterial;
            std.map?.dispose();
            std.normalMap?.dispose();
            std.roughnessMap?.dispose();
            std.metalnessMap?.dispose();
            std.aoMap?.dispose();
            std.emissiveMap?.dispose();
            std.dispose();
          });
        }
      });
      // Drop the cached original so re-entry reloads cleanly and frees memory.
      useGLTF.clear(asset.src);
    };
  }, [root, asset.src]);

  return <primitive object={root} />;
}
