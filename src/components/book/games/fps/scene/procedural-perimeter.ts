/**
 * procedural-perimeter.ts — تولیدگر رویه‌ای و قطعی دکورهای محیط پیرامونی (`-90..90m`)
 * با بذر ثابت هر نقشه، پرکنندهٔ `InstancedMesh`ها با تنوع رنگی `setColorAt` و کنترل زندهٔ `perfDecorDensity`.
 */

import * as THREE from "three";
import type { Quality } from "../constants";
import type { MapLayout } from "../layouts";
import { BASE_Z } from "../physics";
import type { MapId } from "../types";
import {
  BIOME_PERIMETER_THEMES,
  PERIMETER_SAFE_MARGIN,
  PERIMETER_WORLD_EXTENT,
  type PerimeterInstancedRefs,
  type PerimeterPropInstance,
  type ProceduralPerimeterPlan,
} from "./procedural-perimeter-themes";

export * from "./procedural-perimeter-themes";

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function hashMapSeed(mapId: MapId): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < mapId.length; i++) {
    h ^= mapId.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tintHex(baseHex: string, delta: number): string {
  const c = new THREE.Color(baseHex);
  c.offsetHSL(delta * 0.04, delta * 0.08, delta * 0.14);
  return `#${c.getHexString()}`;
}

function isInsideExclusion(
  x: number, z: number, minX: number, maxX: number, minZ: number, maxZ: number, mapId: MapId,
): boolean {
  if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) return true;
  return mapId === "range" && Math.abs(x) <= 24.5 && z >= -62 && z <= 15;
}

function sampleRing(
  rand: () => number, count: number, baseHex: string,
  minX: number, maxX: number, minZ: number, maxZ: number,
  mapId: MapId, sMin: number, sMax: number,
): PerimeterPropInstance[] {
  const out: PerimeterPropInstance[] = [];
  for (let attempt = 0; attempt < count * 14 && out.length < count; attempt++) {
    const x = (rand() * 2 - 1) * PERIMETER_WORLD_EXTENT;
    const z = -20 + (rand() * 2 - 1) * PERIMETER_WORLD_EXTENT;
    if (Math.abs(x) > PERIMETER_WORLD_EXTENT || Math.abs(z) > PERIMETER_WORLD_EXTENT) continue;
    if (isInsideExclusion(x, z, minX, maxX, minZ, maxZ, mapId) || Math.hypot(x, z + 20) > 84) continue;
    out.push({ x, z, rotY: rand() * Math.PI * 2, scale: sMin + rand() * (sMax - sMin), tintHex: tintHex(baseHex, rand() * 2 - 1) });
  }
  return out;
}

export function buildProceduralPerimeterPlan(mapId: MapId, layout: MapLayout, quality: Quality): ProceduralPerimeterPlan {
  const seed = hashMapSeed(mapId);
  const rand = createMulberry32(seed ^ 0x5f3759df);
  const theme = BIOME_PERIMETER_THEMES[mapId];
  const k = quality === "low" ? 0.55 : 1.0;
  const b = layout.bounds ?? { minX: -18, maxX: 18, minZ: -44, maxZ: 6 };
  const [minX, maxX] = [b.minX - PERIMETER_SAFE_MARGIN, b.maxX + PERIMETER_SAFE_MARGIN];
  const [minZ, maxZ] = [BASE_Z + b.minZ - PERIMETER_SAFE_MARGIN, BASE_Z + b.maxZ + PERIMETER_SAFE_MARGIN];
  const pick = (n: number) => Math.round(n * k);
  return {
    mapId, seed, theme,
    trees: sampleRing(rand, pick(theme.treeCount), theme.foliageLow, minX, maxX, minZ, maxZ, mapId, 0.85, 1.35),
    rocks: sampleRing(rand, pick(theme.rockCount), theme.rockBase, minX, maxX, minZ, maxZ, mapId, 0.72, 1.55),
    tufts: sampleRing(rand, pick(theme.tuftCount), theme.tuftColor, minX, maxX, minZ, maxZ, mapId, 0.75, 1.3),
    poles: sampleRing(rand, pick(theme.poleCount), theme.poleColor, minX, maxX, minZ, maxZ, mapId, 0.9, 1.15),
    pipes: sampleRing(rand, pick(theme.pipeCount), theme.pipeColor, minX, maxX, minZ, maxZ, mapId, 0.85, 1.25),
    flowers: sampleRing(rand, pick(theme.flowerCount), theme.flowerColor, minX, maxX, minZ, maxZ, mapId, 0.75, 1.25),
  };
}

function finalizeMesh(mesh: THREE.InstancedMesh | null, count: number, hasColor = false): void {
  if (!mesh) return;
  mesh.count = count;
  mesh.instanceMatrix.needsUpdate = true;
  if (hasColor && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}

export function populatePerimeterMeshes(refs: PerimeterInstancedRefs, plan: ProceduralPerimeterPlan): void {
  plan.trees.forEach((p, idx) => {
    const s = p.scale;
    _dummy.rotation.set(0, p.rotY, 0);
    _dummy.position.set(p.x, 1.05 * s, p.z); _dummy.scale.set(s, s, s); _dummy.updateMatrix();
    refs.treeTrunk?.setMatrixAt(idx, _dummy.matrix);
    _dummy.position.set(p.x, 2.75 * s, p.z); _dummy.scale.set(s * 1.08, s * 1.05, s * 1.08); _dummy.updateMatrix();
    refs.treeLow?.setMatrixAt(idx, _dummy.matrix);
    refs.treeLow?.setColorAt(idx, _color.set(p.tintHex));
    _dummy.position.set(p.x, 4.45 * s, p.z); _dummy.scale.set(s * 0.78, s * 0.92, s * 0.78); _dummy.updateMatrix();
    refs.treeTop?.setMatrixAt(idx, _dummy.matrix);
  });
  finalizeMesh(refs.treeTrunk, plan.trees.length);
  finalizeMesh(refs.treeLow, plan.trees.length, true);
  finalizeMesh(refs.treeTop, plan.trees.length);

  plan.rocks.forEach((p, idx) => {
    const s = p.scale;
    _dummy.position.set(p.x, s * 0.42, p.z);
    _dummy.rotation.set(p.rotY * 0.14, p.rotY, p.rotY * 0.12);
    _dummy.scale.set(s * 1.45, s * 0.92, s * 1.25); _dummy.updateMatrix();
    refs.rock?.setMatrixAt(idx, _dummy.matrix); refs.rock?.setColorAt(idx, _color.set(p.tintHex));
  });
  finalizeMesh(refs.rock, plan.rocks.length, true);

  plan.tufts.forEach((p, idx) => {
    const s = p.scale;
    _dummy.position.set(p.x, 0.24 * s, p.z); _dummy.rotation.set(0.08, p.rotY, -0.06);
    _dummy.scale.set(s * 1.25, s * 0.78, s * 1.25); _dummy.updateMatrix();
    refs.tuft?.setMatrixAt(idx, _dummy.matrix); refs.tuft?.setColorAt(idx, _color.set(p.tintHex));
  });
  finalizeMesh(refs.tuft, plan.tufts.length, true);

  plan.poles.forEach((p, idx) => {
    const s = p.scale;
    _dummy.rotation.set(0, p.rotY, 0);
    _dummy.position.set(p.x, 2.75 * s, p.z); _dummy.scale.set(1, s, 1); _dummy.updateMatrix();
    refs.poleMast?.setMatrixAt(idx, _dummy.matrix);
    _dummy.position.set(p.x, 5.55 * s, p.z); _dummy.scale.set(s, s, s); _dummy.updateMatrix();
    refs.poleLamp?.setMatrixAt(idx, _dummy.matrix);
  });
  finalizeMesh(refs.poleMast, plan.poles.length);
  finalizeMesh(refs.poleLamp, plan.poles.length);

  let collarIdx = 0;
  plan.pipes.forEach((p, idx) => {
    const s = p.scale;
    const [dx, dz] = [Math.cos(p.rotY) * 1.65 * s, Math.sin(p.rotY) * 1.65 * s];
    _dummy.rotation.set(0, p.rotY, Math.PI / 2); _dummy.scale.set(s, s, s);
    _dummy.position.set(p.x, 0.52 * s, p.z); _dummy.updateMatrix(); refs.pipeBody?.setMatrixAt(idx, _dummy.matrix);
    _dummy.position.set(p.x - dx, 0.52 * s, p.z - dz); _dummy.updateMatrix(); refs.pipeCollar?.setMatrixAt(collarIdx++, _dummy.matrix);
    _dummy.position.set(p.x + dx, 0.52 * s, p.z + dz); _dummy.updateMatrix(); refs.pipeCollar?.setMatrixAt(collarIdx++, _dummy.matrix);
  });
  finalizeMesh(refs.pipeBody, plan.pipes.length);
  finalizeMesh(refs.pipeCollar, collarIdx);

  plan.flowers.forEach((p, idx) => {
    const s = p.scale;
    _dummy.position.set(p.x, 0.18 * s, p.z); _dummy.rotation.set(0, p.rotY, 0);
    _dummy.scale.set(s, s * 0.65, s); _dummy.updateMatrix();
    refs.flower?.setMatrixAt(idx, _dummy.matrix); refs.flower?.setColorAt(idx, _color.set(p.tintHex));
  });
  finalizeMesh(refs.flower, plan.flowers.length, true);
}

export function applyPerimeterDensity(refs: PerimeterInstancedRefs, plan: ProceduralPerimeterPlan, density: number): void {
  const k = Math.max(0.35, Math.min(1, density));
  const sc = (n: number) => (n === 0 ? 0 : Math.max(2, Math.round(n * k)));
  const [t, r, u, p, i, f] = [sc(plan.trees.length), sc(plan.rocks.length), sc(plan.tufts.length), sc(plan.poles.length), sc(plan.pipes.length), sc(plan.flowers.length)];
  if (refs.treeTrunk) refs.treeTrunk.count = t;
  if (refs.treeLow) refs.treeLow.count = t;
  if (refs.treeTop) refs.treeTop.count = t;
  if (refs.rock) refs.rock.count = r;
  if (refs.tuft) refs.tuft.count = u;
  if (refs.poleMast) refs.poleMast.count = p;
  if (refs.poleLamp) refs.poleLamp.count = p;
  if (refs.pipeBody) refs.pipeBody.count = i;
  if (refs.pipeCollar) refs.pipeCollar.count = i * 2;
  if (refs.flower) refs.flower.count = f;
}
