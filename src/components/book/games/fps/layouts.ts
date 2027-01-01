/**
 * Layouts — هندسهٔ فیزیکی مجزا، پلتفرم‌های قابل‌صعود دوطبقه، جعبه‌های تخریب‌پذیر، بشکه‌های کرایو،
 * جان‌پناه‌های هولوگرافیک، دروازه‌های تلپورت، نقاط استقرار چندمنطقه‌ای اهداف (`spawnZones`)،
 * آشیانه‌های دیدبانی (`sniperVantageZones`) و بررسی خط دید (Line of Sight) برای هر ۸ نقشه (`Phase 2 FPS v10`).
 */

import type { MapId } from "./types";
import { LANE_X } from "./constants";
import { LAYOUTS } from "./layouts-data";

export { LAYOUTS };

export interface MapBox {
  x: number; z: number; w: number; d: number;
  hw?: number; hd?: number; h: number; bottomY?: number;
  kind?: "pillar" | "crate"; walkable?: boolean; tint?: "wall" | "accent";
}

export interface JumpPad {
  x: number; z: number; y?: number;
  boostVy?: number; boostVx?: number; boostVz?: number;
}

export interface DestructibleCrateSpec {
  id: string; x: number; z: number; w: number; d: number;
  hw?: number; hd?: number; h: number;
}

export interface CryoBarrelSpec {
  id: string; x: number; z: number;
}

export interface HoloCoverSpec {
  id: string; switchX: number; switchZ: number;
  x: number; z: number; w: number; d: number;
  hw?: number; hd?: number; h: number;
}

export interface TeleporterPairSpec {
  id: string; x: number; z: number;
  targetX: number; targetZ: number; targetY?: number;
}

export interface MapBounds {
  minX: number; maxX: number; minZ: number; maxZ: number;
}

export interface SpawnZoneSpec {
  x: number; y: number; z: number;
}

export interface SectorZoneSpec {
  id: string;
  nameFa: string;
  centerX: number;
  centerZ: number;
  radius: number;
}

export interface MapLayout {
  id: MapId;
  boxes: MapBox[];
  jumpPads: JumpPad[];
  bounds?: MapBounds;
  destructibleCrates?: DestructibleCrateSpec[];
  cryoBarrels?: CryoBarrelSpec[];
  holoCovers?: HoloCoverSpec[];
  teleporters?: TeleporterPairSpec[];
  spawnZones?: SpawnZoneSpec[];
  /** آشیانه‌های دیدبانی مرتفع برای پاداش پایداری اسکوپ و دقت رایفل/اسنایپر (`Phase 2 FPS v10`) */
  sniperVantageZones?: SpawnZoneSpec[];
  /** زون‌ها و لندمارک‌های معماری نقشه‌های بزرگ چندبخشی (`Phase 3 FPS v13`) */
  sectors?: SectorZoneSpec[];
}

export function getMapLayout(mapId: MapId): MapLayout {
  return LAYOUTS[mapId] ?? LAYOUTS.range;
}

/** آیا بازیکن روی یکی از آشیانه‌های دیدبانی مرتفع (`sniperVantageZones`) ایستاده است؟ */
export function isPlayerInSniperVantage(
  playerX: number,
  playerJumpY: number,
  playerWorldZ: number,
  mapId: MapId,
): boolean {
  const layout = getMapLayout(mapId);
  const vantages = layout.sniperVantageZones;
  if (!vantages || vantages.length === 0) return playerJumpY >= 1.75;
  for (let i = 0; i < vantages.length; i++) {
    const v = vantages[i]!;
    if (Math.hypot(playerX - v.x, playerWorldZ - v.z) <= 2.6 && Math.abs(playerJumpY - v.y) <= 0.9) {
      return true;
    }
  }
  return playerJumpY >= 1.8;
}

/** محاسبهٔ موقعیت پایهٔ سه‌بعدی هدف بر اساس زون‌های نقشه و ردیف هدف (`Phase 2 FPS v10`) */
export function resolveTargetSpawnAnchor(
  mapId: MapId,
  laneIndex: number,
  isGolden?: boolean,
): SpawnZoneSpec {
  const layout = getMapLayout(mapId);
  if (isGolden) {
    return { x: 0, y: 3.45, z: layout.bounds ? -2.2 : -1.4 };
  }
  const zones = layout.spawnZones;
  if (zones && zones.length > 0) {
    const idx = Math.abs(laneIndex) % zones.length;
    return zones[idx]!;
  }
  return {
    x: LANE_X[laneIndex] ?? 0,
    y: 1.85 + (laneIndex % 2) * 0.55,
    z: laneIndex === 1 || laneIndex === 2 ? -0.7 : 0.4,
  };
}

export function isBoxWalkable(box: MapBox): boolean {
  if (typeof box.walkable === "boolean") return box.walkable;
  if (box.kind === "crate") return true;
  if (box.kind === "pillar") return false;
  return box.h <= 1.55;
}

export function segmentIntersectsAABB2D(
  x0: number, z0: number, x1: number, z1: number,
  cx: number, cz: number, hw: number, hd: number,
): boolean {
  const dx = x1 - x0, dz = z1 - z0;
  const minX = cx - hw, maxX = cx + hw, minZ = cz - hd, maxZ = cz + hd;
  let tmin = 0, tmax = 1;
  if (Math.abs(dx) < 1e-8) {
    if (x0 < minX || x0 > maxX) return false;
  } else {
    const invX = 1 / dx;
    let t1 = (minX - x0) * invX, t2 = (maxX - x0) * invX;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  if (Math.abs(dz) < 1e-8) {
    if (z0 < minZ || z0 > maxZ) return false;
  } else {
    const invZ = 1 / dz;
    let t1 = (minZ - z0) * invZ, t2 = (maxZ - z0) * invZ;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  return tmin <= tmax;
}

export function hasLineOfSight(
  x0: number, z0: number, x1: number, z1: number,
  layout: MapLayout,
  holoCoverActiveUntil?: Record<string, number>,
  nowMs = 0,
  playerJumpY = 0,
): boolean {
  const playerEyeY = 1.65 + playerJumpY;
  for (let i = 0; i < layout.boxes.length; i++) {
    const bx = layout.boxes[i]!;
    if (bx.h < playerEyeY + 0.15) continue;
    if ((bx.bottomY ?? 0) > playerEyeY) continue;
    const hw = bx.hw ?? bx.w * 0.5, hd = bx.hd ?? bx.d * 0.5;
    if (Math.abs(x1 - bx.x) <= hw && Math.abs(z1 - bx.z) <= hd && playerJumpY >= bx.h - 0.35) continue;
    if (segmentIntersectsAABB2D(x0, z0, x1, z1, bx.x, bx.z, hw, hd)) return false;
  }
  if (holoCoverActiveUntil && layout.holoCovers) {
    for (let i = 0; i < layout.holoCovers.length; i++) {
      const hc = layout.holoCovers[i]!;
      if ((holoCoverActiveUntil[hc.id] ?? 0) > nowMs && hc.h >= playerEyeY) {
        if (segmentIntersectsAABB2D(x0, z0, x1, z1, hc.x, hc.z, hc.hw ?? hc.w * 0.5, hc.hd ?? hc.d * 0.5)) return false;
      }
    }
  }
  return true;
}
