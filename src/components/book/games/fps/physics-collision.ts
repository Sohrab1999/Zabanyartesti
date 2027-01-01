/**
 * Physics Collision & Tactical Math — برخورد افقی دایره-مربع با پیش‌محاسبهٔ hw/hd
 * زاویه ۳۶۰ درجه آزاد (wrapAngleRad)، صعود پله‌ها (STEP_UP_TOLERANCE) و مرزهای جهان.
 */

import { type MapId } from "./types";
import { getMapLayout, isBoxWalkable, type MapBox, type MapLayout } from "./layouts";

export { isBoxWalkable };
export {
  CROUCH_EYE_DROP,
  DASH_DURATION,
  DASH_SPEED,
  SLIDE_DURATION,
  SLIDE_INITIAL_BOOST,
  triggerTacticalDash,
  triggerTacticalSlide,
} from "./physics-maneuvers";

/** مرز پیش‌فرض مستطیل قابل‌حرکت بازیکن در فضای محلی */
export const DEFAULT_WORLD_BOUNDS = {
  minX: -7.5,
  maxX: 7.5,
  minZ: -5.8,
  maxZ: 1.8,
} as const;

export const WORLD_BOUNDS = DEFAULT_WORLD_BOUNDS;
export const PILLAR_HALF = 0.625;
export const PLAYER_R = 0.48;
/** افزایش تلرانس صعود پلکانی به ۰.۴۸ متر برای بالا رفتن نرم از پله‌ها و جعبه‌ها */
export const STEP_UP_TOLERANCE = 0.48;

/** نرمال‌سازی زاویه به بازه [-π, π] برای چرخش پیوسته و ۳۶۰ درجه بدون قفل شدن */
export function wrapAngleRad(angle: number): number {
  let a = angle % (2 * Math.PI);
  if (a > Math.PI) a -= 2 * Math.PI;
  else if (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

const _pushOutResult = { x: 0, z: 0, hit: false };
const _resolveHorizResult = { x: 0, wz: 0 };

export function getPillars(mapId: MapId): ReadonlyArray<{ x: number; z: number }> {
  const layout = getMapLayout(mapId);
  return layout.boxes.filter((b: MapBox) => !isBoxWalkable(b)).map((b) => ({ x: b.x, z: b.z }));
}

export function groundHeightAt(
  wx: number,
  wz: number,
  currentJumpY: number,
  layout: MapLayout,
): number {
  let maxFloor = 0;
  for (let i = 0; i < layout.boxes.length; i++) {
    const bx = layout.boxes[i]!;
    if (!isBoxWalkable(bx)) continue;
    const hw = (bx.hw ?? bx.w * 0.5) + PLAYER_R * 0.72;
    const hd = (bx.hd ?? bx.d * 0.5) + PLAYER_R * 0.72;
    if (Math.abs(wx - bx.x) <= hw && Math.abs(wz - bx.z) <= hd) {
      if (currentJumpY >= bx.h - STEP_UP_TOLERANCE && bx.h > maxFloor) {
        maxFloor = bx.h;
      }
    }
  }
  return maxFloor;
}

export function pushOutOfBox(
  px: number,
  pz: number,
  cx: number,
  cz: number,
  hw: number,
  hd: number,
  r: number,
): { x: number; z: number; hit: boolean } {
  const dx = px - cx;
  const dz = pz - cz;
  const clampedX = Math.max(-hw, Math.min(hw, dx));
  const clampedZ = Math.max(-hd, Math.min(hd, dz));
  const nearX = cx + clampedX;
  const nearZ = cz + clampedZ;
  const ox = px - nearX;
  const oz = pz - nearZ;
  const distSq = ox * ox + oz * oz;

  if (distSq >= r * r) {
    _pushOutResult.x = px;
    _pushOutResult.z = pz;
    _pushOutResult.hit = false;
    return _pushOutResult;
  }

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const push = r - dist;
    _pushOutResult.x = px + (ox / dist) * push;
    _pushOutResult.z = pz + (oz / dist) * push;
    _pushOutResult.hit = true;
    return _pushOutResult;
  }

  const penX = hw + r - Math.abs(dx);
  const penZ = hd + r - Math.abs(dz);
  if (penX < penZ) {
    _pushOutResult.x = cx + (dx >= 0 ? hw + r : -(hw + r));
    _pushOutResult.z = pz;
  } else {
    _pushOutResult.x = px;
    _pushOutResult.z = cz + (dz >= 0 ? hd + r : -(hd + r));
  }
  _pushOutResult.hit = true;
  return _pushOutResult;
}

export function resolveHorizontal(
  nx: number,
  nwz: number,
  mapId: MapId,
  currentJumpY = 0,
  crateStates?: Record<string, { hp: number; broken: boolean }>,
): { x: number; wz: number } {
  let x = nx;
  let wz = nwz;
  const layout = getMapLayout(mapId);

  for (let i = 0; i < layout.boxes.length; i++) {
    const bx = layout.boxes[i]!;
    if (isBoxWalkable(bx) && currentJumpY >= bx.h - STEP_UP_TOLERANCE) continue;
    if ((bx.bottomY ?? 0) > 0 && currentJumpY + 1.55 < (bx.bottomY ?? 0)) continue;
    const res = pushOutOfBox(x, wz, bx.x, bx.z, bx.hw ?? bx.w * 0.5, bx.hd ?? bx.d * 0.5, PLAYER_R);
    x = res.x;
    wz = res.z;
  }

  if (layout.destructibleCrates) {
    for (let i = 0; i < layout.destructibleCrates.length; i++) {
      const dc = layout.destructibleCrates[i]!;
      const st = crateStates?.[dc.id];
      if (st?.broken) continue;
      if (currentJumpY >= dc.h - STEP_UP_TOLERANCE) continue;
      const res = pushOutOfBox(x, wz, dc.x, dc.z, dc.hw ?? dc.w * 0.5, dc.hd ?? dc.d * 0.5, PLAYER_R);
      x = res.x;
      wz = res.z;
    }
  }

  _resolveHorizResult.x = x;
  _resolveHorizResult.wz = wz;
  return _resolveHorizResult;
}
