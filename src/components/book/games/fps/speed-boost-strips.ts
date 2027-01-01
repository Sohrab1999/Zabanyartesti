/**
 * speed-boost-strips.ts — پدهای شتاب افقی (`Speed Boost Strips`) روی پل‌ها و میان واگن‌ها/جناح‌ها
 * برای جابه‌جایی سریع، پرانرژی و روان در نقشه‌های بزرگ ۶۰ تا ۷۲ متری (`FPS v13 Phase 4`).
 */

import type { MapId, SceneBridge } from "./types";

export interface SpeedBoostStripSpec {
  id: string;
  x: number;
  z: number;
  y?: number;
  w: number;
  d: number;
  dirX: number;
  dirZ: number;
  boostSpeed: number;
}

const SPEED_BOOST_STRIPS_BY_MAP: Record<MapId, ReadonlyArray<SpeedBoostStripSpec>> = {
  range: [
    { id: "range-sb-1", x: 0, z: -4.5, y: 0, w: 2.8, d: 4.2, dirX: 0, dirZ: -1, boostSpeed: 13.8 },
    { id: "range-sb-2", x: 0, z: -21.0, y: 0, w: 2.8, d: 4.2, dirX: 0, dirZ: -1, boostSpeed: 13.8 },
    { id: "range-sb-3", x: -13.4, z: -18.0, y: 1.2, w: 2.4, d: 4.0, dirX: 0, dirZ: -1, boostSpeed: 13.2 },
    { id: "range-sb-4", x: 13.4, z: -18.0, y: 1.2, w: 2.4, d: 4.0, dirX: 0, dirZ: -1, boostSpeed: 13.2 },
    { id: "range-sb-5", x: 0, z: -45.0, y: 0, w: 2.8, d: 4.2, dirX: 0, dirZ: 1, boostSpeed: 13.6 },
  ],
  arch: [
    { id: "arch-sb-1", x: 0, z: -12.0, y: 2.35, w: 5.4, d: 2.0, dirX: 1, dirZ: 0, boostSpeed: 12.8 },
    { id: "arch-sb-2", x: -17.5, z: -12.0, y: 0, w: 2.4, d: 4.2, dirX: 0, dirZ: -1, boostSpeed: 13.2 },
    { id: "arch-sb-3", x: 17.5, z: -12.0, y: 0, w: 2.4, d: 4.2, dirX: 0, dirZ: -1, boostSpeed: 13.2 },
  ],
  snow: [
    { id: "snow-sb-1", x: 0, z: -12.0, y: 0, w: 3.0, d: 4.4, dirX: 0, dirZ: -1, boostSpeed: 13.4 },
    { id: "snow-sb-2", x: -12.0, z: -18.0, y: 0, w: 2.4, d: 4.0, dirX: 0, dirZ: -1, boostSpeed: 13.0 },
    { id: "snow-sb-3", x: 12.0, z: -18.0, y: 0, w: 2.4, d: 4.0, dirX: 0, dirZ: -1, boostSpeed: 13.0 },
  ],
  dust: [
    { id: "dust-sb-1", x: 0, z: -14.0, y: 2.25, w: 5.2, d: 1.9, dirX: 1, dirZ: 0, boostSpeed: 12.6 },
    { id: "dust-sb-2", x: -13.0, z: -14.0, y: 0, w: 2.4, d: 4.0, dirX: 0, dirZ: -1, boostSpeed: 13.0 },
    { id: "dust-sb-3", x: 13.0, z: -14.0, y: 0, w: 2.4, d: 4.0, dirX: 0, dirZ: -1, boostSpeed: 13.0 },
  ],
  cyber: [
    { id: "cyber-sb-1", x: -16.5, z: -14.0, y: 2.4, w: 2.4, d: 5.2, dirX: 0, dirZ: -1, boostSpeed: 14.0 },
    { id: "cyber-sb-2", x: 16.5, z: -14.0, y: 2.4, w: 2.4, d: 5.2, dirX: 0, dirZ: -1, boostSpeed: 14.0 },
    { id: "cyber-sb-3", x: 0, z: -12.0, y: 0, w: 2.8, d: 4.4, dirX: 0, dirZ: -1, boostSpeed: 14.2 },
  ],
  orbital: [
    { id: "orbital-sb-1", x: 0, z: -12.0, y: 0, w: 2.8, d: 4.6, dirX: 0, dirZ: -1, boostSpeed: 14.0 },
    { id: "orbital-sb-2", x: -13.0, z: -16.0, y: 0, w: 2.4, d: 4.2, dirX: 0, dirZ: -1, boostSpeed: 13.6 },
    { id: "orbital-sb-3", x: 13.0, z: -16.0, y: 0, w: 2.4, d: 4.2, dirX: 0, dirZ: -1, boostSpeed: 13.6 },
  ],
  citadel: [
    { id: "citadel-sb-1", x: 0, z: 1.2, y: 2.25, w: 4.6, d: 1.5, dirX: 1, dirZ: 0, boostSpeed: 12.8 },
    { id: "citadel-sb-2", x: 0, z: -14.0, y: 0, w: 3.0, d: 4.6, dirX: 0, dirZ: -1, boostSpeed: 13.8 },
    { id: "citadel-sb-3", x: -15.0, z: -22.0, y: 0, w: 2.6, d: 4.4, dirX: 0, dirZ: -1, boostSpeed: 13.5 },
    { id: "citadel-sb-4", x: 15.0, z: -22.0, y: 0, w: 2.6, d: 4.4, dirX: 0, dirZ: -1, boostSpeed: 13.5 },
  ],
  nexus: [
    { id: "nexus-sb-1", x: -11.5, z: -18.0, y: 2.6, w: 5.4, d: 2.0, dirX: -1, dirZ: 0, boostSpeed: 13.6 },
    { id: "nexus-sb-2", x: 11.5, z: -18.0, y: 2.6, w: 5.4, d: 2.0, dirX: 1, dirZ: 0, boostSpeed: 13.6 },
    { id: "nexus-sb-3", x: 0, z: -6.0, y: 0, w: 3.0, d: 4.6, dirX: 0, dirZ: -1, boostSpeed: 14.0 },
    { id: "nexus-sb-4", x: 0, z: -26.0, y: 0, w: 3.0, d: 4.6, dirX: 0, dirZ: -1, boostSpeed: 14.0 },
  ],
};

export function getMapSpeedStrips(mapId: MapId): ReadonlyArray<SpeedBoostStripSpec> {
  return SPEED_BOOST_STRIPS_BY_MAP[mapId] ?? SPEED_BOOST_STRIPS_BY_MAP.range;
}

/**
 * اعمال شتاب افقی فوری هنگام عبور بازیکن از روی نوارهای شتاب (`Speed Boost Strips`) بدون تخصیص حافظه.
 * اگر بازیکن جهت دلخواه را نگه داشته باشد، در همان جهت (یا جهت پیش‌فرض نوار) شتاب می‌گیرد.
 */
export function applySpeedBoostStrips(
  b: Pick<SceneBridge, "vel" | "jumpY" | "speedBoostUntil" | "locked">,
  playerWorldX: number,
  playerWorldZ: number,
  mapId: MapId,
  nowMs: number,
): boolean {
  if (b.locked) return false;
  const strips = getMapSpeedStrips(mapId);
  for (let i = 0; i < strips.length; i++) {
    const s = strips[i]!;
    const stripY = s.y ?? 0;
    if (Math.abs(b.jumpY - stripY) > 0.35) continue;
    if (Math.abs(playerWorldX - s.x) <= s.w * 0.5 && Math.abs(playerWorldZ - s.z) <= s.d * 0.5) {
      const len = Math.hypot(s.dirX, s.dirZ) || 1;
      let dx = s.dirX / len;
      let dz = s.dirZ / len;
      // اگر بازیکن در خلاف جهت پیش‌فرض روی پل دوطرفه می‌دود، در راستای حرکت خودش شتاب می‌گیرد
      const dot = b.vel.x * dx + b.vel.z * dz;
      if (dot < -1.2) {
        dx = -dx;
        dz = -dz;
      }
      b.vel.x = dx * s.boostSpeed;
      b.vel.z = dz * s.boostSpeed;
      b.speedBoostUntil = nowMs + 650;
      return true;
    }
  }
  return false;
}
