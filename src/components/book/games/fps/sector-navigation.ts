/**
 * sector-navigation.ts — سیستم زون‌های فعال (`Sector-Aware Spawning`)،
 * اسپاون هوشمند اهداف در شعاع بهینهٔ سلاح و خط دید قابل‌دسترس نسبت به موقعیت بازیکن،
 * و مقیاس پویای رادار (`Zoom-aware Radar`) برای نقشه‌های بزرگ (`FPS v13 Phase 4`).
 */

import { LANE_X, TARGET_R } from "./constants";
import { getMapLayout, hasLineOfSight, type SectorZoneSpec, type SpawnZoneSpec } from "./layouts";
import type { RadarPoint } from "./hud-radar";
import type { MapId, WeaponId } from "./types";

export interface ActiveSectorInfo {
  id: string;
  index: number;
  total: number;
  codeLabel: string;
  nameFa: string;
  centerX: number;
  centerZ: number;
  radius: number;
}

const DEFAULT_SECTOR: SectorZoneSpec = {
  id: "sector-core",
  nameFa: "منطقهٔ مرکزی",
  centerX: 0,
  centerZ: -4,
  radius: 12,
};

/** فاصلهٔ درگیری بهینه (متر) بر اساس کلاس سلاح برای اسپاون هوشمند بدون گشتن کورکورانه */
export function resolveWeaponOptimalDistance(weaponId: WeaponId): number {
  switch (weaponId) {
    case "shotgun":
      return 8.5;
    case "smg":
      return 10.5;
    case "sniper":
      return 17.5;
    case "rifle":
    default:
      return 13.0;
  }
}

/** محاسبهٔ زون فعال موج فعلی (`CAR 1/5`..`CAR 5/5` در قطار آلپ و `ZONE 1/N`..`ZONE N/N` در سایر نقشه‌ها) */
export function resolveActiveSector(mapId: MapId, wave: number): ActiveSectorInfo {
  const layout = getMapLayout(mapId);
  const sectors = layout.sectors && layout.sectors.length > 0 ? layout.sectors : [DEFAULT_SECTOR];
  const total = sectors.length;
  const index = (Math.max(1, Math.floor(wave)) - 1) % total;
  const spec = sectors[index]!;
  const prefix = mapId === "range" ? "CAR" : "ZONE";
  return {
    id: spec.id,
    index,
    total,
    codeLabel: `${prefix} ${index + 1}/${total}`,
    nameFa: spec.nameFa,
    centerX: spec.centerX,
    centerZ: spec.centerZ,
    radius: spec.radius,
  };
}

/**
 * اسپاون هوشمند هدف در زون فعال موج با در نظر گرفتن موقعیت فعلی بازیکن (`playerPos`)،
 * شعاع بهینهٔ سلاح (`weaponId`) و خط دید قابل‌دسترس (`hasLineOfSight`).
 */
export function resolveSectorAwareTargetAnchor(
  mapId: MapId,
  laneIndex: number,
  wave: number,
  playerX: number,
  playerWorldZ: number,
  weaponId: WeaponId = "rifle",
  isGolden = false,
): SpawnZoneSpec {
  const layout = getMapLayout(mapId);
  const sector = resolveActiveSector(mapId, wave);
  const bounds = layout.bounds;
  const minX = (bounds?.minX ?? -12) + 2.4;
  const maxX = (bounds?.maxX ?? 12) - 2.4;
  const worldMinZ = (bounds ? 7 + bounds.minZ : -10) + 3.2;
  const worldMaxZ = (bounds ? 7 + bounds.maxZ : 10) - 2.4;

  const optDist = resolveWeaponOptimalDistance(weaponId);
  const dxToSector = sector.centerX - playerX;
  const dzToSector = sector.centerZ - playerWorldZ;
  const distToSector = Math.hypot(dxToSector, dzToSector);

  let anchorCenterX = sector.centerX;
  let anchorCenterZ = sector.centerZ;

  if (distToSector > optDist + 4.5) {
    const ratio = optDist / Math.max(0.001, distToSector);
    anchorCenterX = playerX + dxToSector * ratio;
    anchorCenterZ = playerWorldZ + dzToSector * ratio;
  } else if (distToSector < 4.5) {
    anchorCenterZ = playerWorldZ - Math.min(optDist, 10.5);
  }

  if (isGolden) {
    return {
      x: Math.max(minX, Math.min(maxX, anchorCenterX)),
      y: 3.45,
      z: Math.max(worldMinZ, Math.min(worldMaxZ, anchorCenterZ - 1.2)),
    };
  }

  const spreadX = LANE_X[Math.abs(laneIndex) % LANE_X.length] ?? 0;
  const laneScale = Math.min(1.08, Math.max(0.75, sector.radius / 11.5));
  const rawX = anchorCenterX + spreadX * laneScale;
  const rawZ = anchorCenterZ + (laneIndex === 1 || laneIndex === 2 ? -0.9 : 0.45);

  const clampedX = Math.max(minX, Math.min(maxX, rawX));
  const clampedZ = Math.max(worldMinZ, Math.min(worldMaxZ, rawZ));
  const baseY = 2.1 + (laneIndex % 2) * 0.42;

  const liftClear = (x: number, y: number, z: number) => {
    let outY = y;
    for (let i = 0; i < layout.boxes.length; i++) {
      const bx = layout.boxes[i]!;
      if (Math.abs(x - bx.x) < (bx.hw ?? bx.w * 0.5) + TARGET_R * 0.55 && Math.abs(z - bx.z) < (bx.hd ?? bx.d * 0.5) + TARGET_R * 0.55) {
        outY = Math.max(outY, bx.h + TARGET_R + 0.4);
      }
    }
    return { x, y: Math.min(3.55, outY), z };
  };

  if (hasLineOfSight(clampedX, clampedZ, playerX, playerWorldZ, layout, undefined, 0, 0.25)) {
    return liftClear(clampedX, baseY, clampedZ);
  }

  // در صورت انسداد دید پشت ستون، هدف بدون کشیده‌شدن روی ستون یا نزدیک‌شدن به دوربین کمی عقب‌تر و بازتر چیده می‌شود
  const safeZ = Math.max(worldMinZ, Math.min(worldMaxZ, Math.min(clampedZ - 2.2, playerWorldZ - 9.5)));
  const safeX = Math.max(minX, Math.min(maxX, anchorCenterX + spreadX * Math.min(0.88, laneScale)));
  return liftClear(safeX, baseY + 0.15, safeZ);
}

/**
 * مقیاس پویای رادار (`Zoom-aware Radar`) بر اساس ابعاد نقشه، حالت اسکوپ، فاصلهٔ زون فعال و دورترین هدف.
 * خروجی در بازهٔ `[14, 42]` متر قرار می‌گیرد تا هم در نبرد نزدیک خوانا باشد و هم در نقشه‌های ۶۸ متری جهت زون را دقیق نشان دهد.
 */
export function computeDynamicRadarRange(
  mapId: MapId,
  points: ReadonlyArray<RadarPoint>,
  px: number,
  pz: number,
  scoping = false,
  sectorCenter?: { x: number; z: number } | null,
): number {
  const layout = getMapLayout(mapId);
  const span = layout.bounds
    ? Math.max(layout.bounds.maxX - layout.bounds.minX, layout.bounds.maxZ - layout.bounds.minZ)
    : 24;
  let targetRange = Math.max(14, Math.min(28, span * 0.36));

  for (let i = 0; i < points.length; i++) {
    const pt = points[i]!;
    const dist = Math.hypot(pt.x - px, pt.z - pz);
    if (dist + 3 > targetRange) targetRange = dist + 3;
  }

  if (sectorCenter) {
    const sectorDist = Math.hypot(sectorCenter.x - px, sectorCenter.z - pz);
    if (sectorDist + 4 > targetRange) targetRange = sectorDist + 4;
  }

  if (scoping) {
    targetRange = Math.min(42, targetRange * 1.25);
  }

  return Math.round(Math.max(14, Math.min(42, targetRange)));
}
