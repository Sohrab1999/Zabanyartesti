/**
 * level-reachability-audit.ts — ممیز گراف دسترسی و عدم Soft-Lock برای هر ۸ نقشه (`FPS v13 Phase 6`)
 * بر مبنای معادلات فیزیک واقعی (`JUMP_V`, `GRAVITY`, پرش دوگانه، `STEP_UP_TOLERANCE`, `JumpPad`, `Teleporter`):
 * 1) راستی‌آزمایی دسترسی BFS به تمام سکوهای قابل‌صعود، زون‌ها و نقاط دیدبانی (`sniperVantageZones`)
 * 2) راستی‌آزمایی قرارگیری معتبر `spawnZones` درون `bounds` و خارج از جعبه‌های برخورد
 * 3) راستی‌آزمایی صفر تداخل دکورهای رویه‌ای/افق/قطار با جعبه‌های فیزیکی
 */

import { GRAVITY, JUMP_V, TARGET_R } from "./constants";
import { type JumpPad, type MapBox, type MapLayout, isBoxWalkable } from "./layouts";
import { BASE_Z, STEP_UP_TOLERANCE } from "./physics";
import type { MapId } from "./types";
import { buildProceduralPerimeterPlan } from "./scene/procedural-perimeter";
import { ROCK_SPOTS, TUFT_SPOTS } from "./scene/world-horizon";
import { BROADLEAF_SPOTS, FLOWER_SPOTS, PINE_SPOTS } from "./scene/train-foliage-instancing";

export const SINGLE_JUMP_H = (JUMP_V * JUMP_V) / (2 * GRAVITY);
export const MAX_JUMP_H = SINGLE_JUMP_H + (JUMP_V * 0.95 * (JUMP_V * 0.95)) / (2 * GRAVITY);
export const DEFAULT_JUMPPAD_VY = 9.2;
export const MAX_HORIZONTAL_JUMP_GAP = 5.8;
export const MAX_JUMPPAD_REACH_GAP = 7.5;

export interface MapReachabilityReport {
  mapId: MapId;
  walkableCount: number;
  reachableWalkableCount: number;
  unreachablePlatforms: string[];
  unreachableSectors: string[];
  unreachableVantages: string[];
  invalidSpawnZones: string[];
  decorBoxCollisions: string[];
  ok: boolean;
}

export function computeJumpPadApex(pad: JumpPad): number {
  const vy = pad.boostVy ?? DEFAULT_JUMPPAD_VY;
  return (pad.y ?? 0) + (vy * vy) / (2 * GRAVITY);
}

export function boxEdgeGapXZ(a: MapBox, b: MapBox): number {
  const dx = Math.max(0, Math.abs(a.x - b.x) - ((a.hw ?? a.w * 0.5) + (b.hw ?? b.w * 0.5)));
  const dz = Math.max(0, Math.abs(a.z - b.z) - ((a.hd ?? a.d * 0.5) + (b.hd ?? b.d * 0.5)));
  return Math.hypot(dx, dz);
}

export function pointToBoxEdgeXZ(px: number, pz: number, bx: MapBox): number {
  const dx = Math.max(0, Math.abs(px - bx.x) - (bx.hw ?? bx.w * 0.5));
  const dz = Math.max(0, Math.abs(pz - bx.z) - (bx.hd ?? bx.d * 0.5));
  return Math.hypot(dx, dz);
}

function isPointInsideSolidBox3D(x: number, y: number, z: number, bx: MapBox, pad = 0.15): boolean {
  const bottomY = bx.bottomY ?? 0;
  const hw = (bx.hw ?? bx.w * 0.5) + pad;
  const hd = (bx.hd ?? bx.d * 0.5) + pad;
  return Math.abs(x - bx.x) < hw && Math.abs(z - bx.z) < hd && y > bottomY - 0.1 && y < bx.h + TARGET_R * 0.4;
}

function computeReachableWalkableIndices(layout: MapLayout, walkables: MapBox[]): Set<number> {
  const reachable = new Set<number>();
  const queue: number[] = [];
  const mark = (idx: number) => {
    if (!reachable.has(idx)) { reachable.add(idx); queue.push(idx); }
  };

  for (let i = 0; i < walkables.length; i++) {
    const bx = walkables[i]!;
    if (bx.h <= MAX_JUMP_H + STEP_UP_TOLERANCE) mark(i);
    for (const pad of layout.jumpPads) {
      if ((pad.y ?? 0) <= MAX_JUMP_H + STEP_UP_TOLERANCE && computeJumpPadApex(pad) >= bx.h - STEP_UP_TOLERANCE && pointToBoxEdgeXZ(pad.x, pad.z, bx) <= MAX_JUMPPAD_REACH_GAP) {
        mark(i);
      }
    }
    for (const tp of layout.teleporters ?? []) {
      if ((tp.targetY ?? 0) + MAX_JUMP_H + STEP_UP_TOLERANCE >= bx.h && pointToBoxEdgeXZ(tp.targetX, tp.targetZ, bx) <= 3.2) {
        mark(i);
      }
    }
  }

  while (queue.length > 0) {
    const u = walkables[queue.shift()!]!;
    for (let vIdx = 0; vIdx < walkables.length; vIdx++) {
      if (reachable.has(vIdx)) continue;
      const v = walkables[vIdx]!;
      if (v.h - u.h <= MAX_JUMP_H + STEP_UP_TOLERANCE && boxEdgeGapXZ(u, v) <= MAX_HORIZONTAL_JUMP_GAP) mark(vIdx);
    }
    for (const pad of layout.jumpPads) {
      if (pointToBoxEdgeXZ(pad.x, pad.z, u) > 1.5 || Math.abs((pad.y ?? 0) - u.h) > 0.6) continue;
      const apex = computeJumpPadApex(pad);
      for (let vIdx = 0; vIdx < walkables.length; vIdx++) {
        if (reachable.has(vIdx)) continue;
        const v = walkables[vIdx]!;
        if (apex >= v.h - STEP_UP_TOLERANCE && pointToBoxEdgeXZ(pad.x, pad.z, v) <= MAX_JUMPPAD_REACH_GAP) mark(vIdx);
      }
    }
  }
  return reachable;
}

export function auditMapReachability(mapId: MapId, layout: MapLayout): MapReachabilityReport {
  const walkables = layout.boxes.filter(isBoxWalkable);
  const reachable = computeReachableWalkableIndices(layout, walkables);
  const bounds = layout.bounds!;
  const [worldMinZ, worldMaxZ] = [BASE_Z + bounds.minZ, BASE_Z + bounds.maxZ];

  const unreachablePlatforms = walkables
    .map((bx, idx) => (reachable.has(idx) ? null : `(${bx.x},${bx.z},h=${bx.h})`))
    .filter((v): v is string => v !== null);

  const unreachableSectors: string[] = [];
  for (const sec of layout.sectors ?? []) {
    const inBounds = sec.centerX >= bounds.minX - 0.5 && sec.centerX <= bounds.maxX + 0.5 && sec.centerZ >= worldMinZ - 0.5 && sec.centerZ <= worldMaxZ + 0.5;
    if (!inBounds) unreachableSectors.push(`${sec.id}:out-of-bounds(${sec.centerX},${sec.centerZ})`);
  }

  const unreachableVantages: string[] = [];
  for (const vz of layout.sniperVantageZones ?? []) {
    const supported = walkables.some((bx, idx) => reachable.has(idx) && pointToBoxEdgeXZ(vz.x, vz.z, bx) <= 2.4 && Math.abs(vz.y - bx.h) <= 0.65);
    const groundOk = vz.y <= 0.25 && vz.x >= bounds.minX && vz.x <= bounds.maxX && vz.z >= worldMinZ && vz.z <= worldMaxZ;
    if (!supported && !groundOk) unreachableVantages.push(`vantage(${vz.x},${vz.y},${vz.z})`);
  }

  const invalidSpawnZones: string[] = [];
  for (const sz of layout.spawnZones ?? []) {
    if (sz.x < bounds.minX - 1.2 || sz.x > bounds.maxX + 1.2 || sz.z < worldMinZ - 1.5 || sz.z > worldMaxZ + 1.5) {
      invalidSpawnZones.push(`out-of-bounds(${sz.x},${sz.y},${sz.z})`);
    }
    for (const bx of layout.boxes) {
      if (isPointInsideSolidBox3D(sz.x, sz.y, sz.z, bx, 0.1)) {
        invalidSpawnZones.push(`inside-box(${sz.x},${sz.y},${sz.z})->box(${bx.x},${bx.z},h=${bx.h})`);
      }
    }
  }

  const decorBoxCollisions: string[] = [];
  const plan = buildProceduralPerimeterPlan(mapId, layout, "high");
  const allDecor: Array<[number, number, number]> = [
    ...[...plan.trees, ...plan.rocks, ...plan.tufts, ...plan.poles, ...plan.pipes, ...plan.flowers].map((p) => [p.x, p.z, 0.5] as [number, number, number]),
    ...ROCK_SPOTS.map(([x, z, s]) => [x, z, s] as [number, number, number]),
    ...TUFT_SPOTS.map(([x, z]) => [x, z, 0.25] as [number, number, number]),
    ...(mapId === "range"
      ? [
          ...PINE_SPOTS.map(([x, z]) => [x, z, 0.6] as [number, number, number]),
          ...BROADLEAF_SPOTS.map(([x, z]) => [x, z, 0.6] as [number, number, number]),
          ...FLOWER_SPOTS.map(([x, z]) => [x, z, 0.25] as [number, number, number]),
        ]
      : []),
  ];
  for (const [dx, dz, rad] of allDecor) {
    for (const bx of layout.boxes) {
      if (pointToBoxEdgeXZ(dx, dz, bx) < rad) decorBoxCollisions.push(`decor(${dx.toFixed(1)},${dz.toFixed(1)})->box(${bx.x},${bx.z})`);
    }
  }

  const ok =
    unreachablePlatforms.length === 0 && unreachableSectors.length === 0 &&
    unreachableVantages.length === 0 && invalidSpawnZones.length === 0 && decorBoxCollisions.length === 0;
  return {
    mapId, walkableCount: walkables.length, reachableWalkableCount: reachable.size,
    unreachablePlatforms, unreachableSectors, unreachableVantages, invalidSpawnZones, decorBoxCollisions, ok,
  };
}
