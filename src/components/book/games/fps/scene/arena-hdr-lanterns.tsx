"use client";

/**
 * arena-hdr-lanterns.tsx — فانوس‌های ایمنی ریل و پای آبشار (`FPS v15 Phase 1`):
 * - دو گروه رنگ/شدت HDR مستقل با `toneMapped: false`:
 *   1) ریل: کهربایی `#f59e0b` با `emissiveIntensity: 1.75`
 *   2) پای آبشار: گرم روشن `#fde68a` با `emissiveIntensity: 1.98`
 * - بازآرایی کامل با `InstancedMesh` (کاهش از ~۲۴ Draw Call به ۴ Draw Call!).
 */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { MapSpec } from "../maps";
import { freezeStaticHierarchy } from "./world-static-logic";

export type LanternGroupKind = "rail" | "waterfall";

export interface LanternPlacement {
  x: number;
  y: number;
  z: number;
  color: string;
  intensity: number;
  group: LanternGroupKind;
}

export const RAIL_LANTERN_HDR = { color: "#f59e0b", intensity: 1.75 } as const;
export const WATERFALL_LANTERN_HDR = { color: "#fde68a", intensity: 1.98 } as const;

/** تولید جایگذاری قطعی فانوس‌های ایمنی ریل و کنار صخره‌های آبشار */
export function resolveArenaLanternPlacements(spec: MapSpec): LanternPlacement[] {
  if (spec.id === "range") {
    return [
      { x: -18.8, y: 0, z: -6.0, ...RAIL_LANTERN_HDR, group: "rail" },
      { x: 18.8, y: 0, z: -6.0, ...RAIL_LANTERN_HDR, group: "rail" },
      { x: -18.8, y: 0, z: -28.0, ...RAIL_LANTERN_HDR, group: "rail" },
      { x: 18.8, y: 0, z: -28.0, ...RAIL_LANTERN_HDR, group: "rail" },
      { x: -18.8, y: 0, z: -50.0, ...RAIL_LANTERN_HDR, group: "rail" },
      { x: 18.8, y: 0, z: -50.0, ...RAIL_LANTERN_HDR, group: "rail" },
      // فانوس‌های گرم پای آبشار آلپ (هماهنگ با `WATERFALL_POS [36, 0, -66]`)
      { x: 30.8, y: 0.4, z: -60.2, ...WATERFALL_LANTERN_HDR, group: "waterfall" },
      { x: 40.2, y: 0.4, z: -61.8, ...WATERFALL_LANTERN_HDR, group: "waterfall" },
    ];
  }
  const color = spec.hasNeon ? spec.accentColor : RAIL_LANTERN_HDR.color;
  const intensity = spec.hasNeon ? 1.9 : 1.72;
  return [
    { x: -17.5, y: 0, z: -12.0, color, intensity, group: "rail" },
    { x: 17.5, y: 0, z: -12.0, color, intensity, group: "rail" },
    { x: -17.5, y: 0, z: -40.0, color, intensity, group: "rail" },
    { x: 17.5, y: 0, z: -40.0, color, intensity, group: "rail" },
  ];
}

const POST_GEO = new THREE.CylinderGeometry(0.06, 0.08, 1.55, 8);
const CAP_GEO = new THREE.ConeGeometry(0.24, 0.16, 6);
const BULB_GEO = new THREE.CylinderGeometry(0.11, 0.11, 0.34, 8);
const _dummy = new THREE.Object3D();

function makeBulbMat(color: string, intensity: number): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
    roughness: 0.18,
    metalness: 0.1,
    toneMapped: false,
  });
  mat.userData.lanternBaseIntensity = intensity;
  return mat;
}

/** به‌روزرسانی نرم درخشش فانوس‌های HDR با فاز نور موج (بدون تخصیص حافظه یا ری‌کامپایل شیدر) */
export function updateSceneLanternGlow(root: THREE.Object3D, boost: number): void {
  const safeBoost = Math.max(0.75, Math.min(1.85, boost));
  root.traverse((obj) => {
    const mat = (obj as THREE.Mesh).material;
    if (!mat) return;
    const list = Array.isArray(mat) ? mat : [mat];
    for (const m of list) {
      const base = m.userData?.lanternBaseIntensity as number | undefined;
      if (typeof base === "number" && "emissiveIntensity" in m) {
        (m as THREE.MeshStandardMaterial).emissiveIntensity = base * safeBoost;
      }
    }
  });
}

function populateGroup(mesh: THREE.InstancedMesh | null, list: readonly LanternPlacement[], yOff: number): void {
  if (!mesh || list.length === 0) return;
  for (let i = 0; i < list.length; i++) {
    const p = list[i]!;
    _dummy.position.set(p.x, p.y + yOff, p.z);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    mesh.setMatrixAt(i, _dummy.matrix);
  }
  mesh.count = list.length;
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}

export function ArenaHdrLanterns({ spec }: { spec: MapSpec }) {
  const groupRef = useRef<THREE.Group>(null);
  const postsRef = useRef<THREE.InstancedMesh>(null);
  const capsRef = useRef<THREE.InstancedMesh>(null);
  const railBulbsRef = useRef<THREE.InstancedMesh>(null);
  const waterfallBulbsRef = useRef<THREE.InstancedMesh>(null);

  const placements = useMemo(() => resolveArenaLanternPlacements(spec), [spec]);
  const railList = useMemo(() => placements.filter((p) => p.group === "rail"), [placements]);
  const wfList = useMemo(() => placements.filter((p) => p.group === "waterfall"), [placements]);

  const postMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#1f2937", roughness: 0.48, metalness: 0.82 }),
    [],
  );
  const railMat = useMemo(
    () => makeBulbMat(railList[0]?.color ?? RAIL_LANTERN_HDR.color, railList[0]?.intensity ?? RAIL_LANTERN_HDR.intensity),
    [railList],
  );
  const wfMat = useMemo(
    () => makeBulbMat(wfList[0]?.color ?? WATERFALL_LANTERN_HDR.color, wfList[0]?.intensity ?? WATERFALL_LANTERN_HDR.intensity),
    [wfList],
  );

  useEffect(() => {
    populateGroup(postsRef.current, placements, 0.775);
    populateGroup(capsRef.current, placements, 1.88);
    populateGroup(railBulbsRef.current, railList, 1.66);
    populateGroup(waterfallBulbsRef.current, wfList, 1.66);
    freezeStaticHierarchy(groupRef.current);
  }, [placements, railList, wfList]);

  useEffect(() => () => {
    postMat.dispose();
    railMat.dispose();
    wfMat.dispose();
  }, [postMat, railMat, wfMat]);

  return (
    <group ref={groupRef}>
      <instancedMesh ref={postsRef} args={[POST_GEO, postMat, Math.max(1, placements.length)]} />
      <instancedMesh ref={capsRef} args={[CAP_GEO, postMat, Math.max(1, placements.length)]} />
      <instancedMesh ref={railBulbsRef} args={[BULB_GEO, railMat, Math.max(1, railList.length)]} />
      {wfList.length > 0 && (
        <instancedMesh ref={waterfallBulbsRef} args={[BULB_GEO, wfMat, wfList.length]} />
      )}
    </group>
  );
}
