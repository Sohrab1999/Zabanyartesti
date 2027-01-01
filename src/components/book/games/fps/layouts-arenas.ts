/**
 * Layouts Arenas — هندسهٔ سه‌بعدی نقشه‌های بزرگ `orbital` (`56 × 60 m`) و `citadel` (`64 × 64 m`)
 * با پل فرماندهی شیشه‌ای `3.4m`، دژ ۳سطحی (`3.2m`)، زیرگذرهای باز و حفظ کامل سازگاری تست‌های v8/v10 (`FPS v13 Phase 3`).
 */

import type { MapId } from "./types";
import type {
  CryoBarrelSpec, DestructibleCrateSpec, HoloCoverSpec, JumpPad,
  MapBounds, MapBox, MapLayout, SectorZoneSpec, SpawnZoneSpec, TeleporterPairSpec,
} from "./layouts";

export interface RawMapLayout {
  id: MapId;
  bounds?: MapBounds;
  boxes: MapBox[];
  jumpPads: JumpPad[];
  destructibleCrates: DestructibleCrateSpec[];
  cryoBarrels: CryoBarrelSpec[];
  holoCovers: HoloCoverSpec[];
  teleporters?: TeleporterPairSpec[];
  spawnZones?: SpawnZoneSpec[];
  sniperVantageZones?: SpawnZoneSpec[];
  sectors?: SectorZoneSpec[];
}

/** پیش‌محاسبهٔ نیم‌عرض (`hw`) و نیم‌عمق (`hd`) هنگام بارگذاری ماژول (`V6-OPT-3.3`) */
export function bakeLayout(raw: RawMapLayout): MapLayout {
  return {
    id: raw.id,
    bounds: raw.bounds,
    boxes: raw.boxes.map((b) => ({ ...b, hw: b.w * 0.5, hd: b.d * 0.5 })),
    jumpPads: raw.jumpPads,
    destructibleCrates: raw.destructibleCrates.map((c) => ({ ...c, hw: c.w * 0.5, hd: c.d * 0.5 })),
    cryoBarrels: raw.cryoBarrels,
    holoCovers: raw.holoCovers.map((h) => ({ ...h, hw: h.w * 0.5, hd: h.d * 0.5 })),
    teleporters: raw.teleporters,
    spawnZones: raw.spawnZones,
    sniperVantageZones: raw.sniperVantageZones,
    sectors: raw.sectors,
  };
}

export const ARENA_RAW_LAYOUTS: Record<"orbital" | "citadel", RawMapLayout> = {
  orbital: {
    id: "orbital",
    bounds: { minX: -28, maxX: 28, minZ: -54, maxZ: 6 },
    sectors: [
      { id: "orbital-hangar", nameFa: "آشیانهٔ شاتل جنوبی", centerX: 0, centerZ: 3, radius: 13 },
      { id: "orbital-wing-w", nameFa: "بال غربی کم‌جاذبه", centerX: -20, centerZ: -16, radius: 12 },
      { id: "orbital-wing-e", nameFa: "بال شرقی کم‌جاذبه", centerX: 20, centerZ: -16, radius: 12 },
      { id: "orbital-bridge", nameFa: "پل فرماندهی شیشه‌ای ۳.۴m", centerX: 0, centerZ: -26, radius: 13 },
    ],
    boxes: [
      // عرشهٔ فرماندهی ۲.۸m و ستون‌های آشیانهٔ شاتل
      { x: -4.2, z: 2.4, w: 1.2, d: 1.2, h: 3.4, walkable: false, kind: "pillar", tint: "accent" },
      { x: 4.2, z: 2.4, w: 1.2, d: 1.2, h: 3.4, walkable: false, kind: "pillar", tint: "accent" },
      { x: 0, z: 3.5, w: 2.2, d: 1.5, h: 1.35, walkable: true, tint: "accent" },
      { x: -2.6, z: 5.6, w: 1.6, d: 1.5, h: 1.3, walkable: true },
      { x: 2.6, z: 5.6, w: 1.6, d: 1.5, h: 1.3, walkable: true },
      { x: -7.5, z: 4.8, w: 2.6, d: 2.0, h: 1.45, walkable: true, tint: "accent" },
      { x: 7.5, z: 4.8, w: 2.6, d: 2.0, h: 1.45, walkable: true, tint: "accent" },
      { x: -8.6, z: 3.5, w: 2.4, d: 1.6, h: 1.95, walkable: true, tint: "accent" },
      { x: 8.6, z: 3.5, w: 2.4, d: 1.6, h: 1.95, walkable: true, tint: "accent" },
      { x: -9.5, z: 2.0, w: 3.2, d: 2.4, h: 2.5, walkable: true, tint: "accent" },
      { x: 9.5, z: 2.0, w: 3.2, d: 2.4, h: 2.5, walkable: true, tint: "accent" },
      { x: 0, z: 1.4, w: 3.6, d: 2.2, h: 2.8, bottomY: 1.85, walkable: true, tint: "accent" },
      // پل فرماندهی شیشه‌ای مرتفع ۳.۴m (با زیرگذر باز و ۲ سکو-پلهٔ دسترسی)
      { x: 0, z: -26, w: 12.6, d: 3.6, h: 3.4, bottomY: 2.4, walkable: true, tint: "accent" },
      { x: -7.2, z: -22.5, w: 3.2, d: 2.8, h: 2.25, walkable: true, tint: "accent" },
      { x: 7.2, z: -22.5, w: 3.2, d: 2.8, h: 2.25, walkable: true, tint: "accent" },
      { x: -7.2, z: -18.8, w: 3.0, d: 2.4, h: 1.15, walkable: true },
      { x: 7.2, z: -18.8, w: 3.0, d: 2.4, h: 1.15, walkable: true },
      // سکوهای دیدبانی بال غربی و شرقی (برد اسنایپر بلند)
      { x: -19.5, z: -16, w: 4.6, d: 9.2, h: 2.6, walkable: true, tint: "accent" },
      { x: 19.5, z: -16, w: 4.6, d: 9.2, h: 2.6, walkable: true, tint: "accent" },
      { x: -19.5, z: -10.8, w: 3.0, d: 2.4, h: 1.45, walkable: true },
      { x: 19.5, z: -10.8, w: 3.0, d: 2.4, h: 1.45, walkable: true },
    ],
    jumpPads: [
      { x: 0, z: 5.8, boostVy: 8.2, boostVz: -2.6 },
      { x: -4.8, z: 4.4, boostVy: 8.0, boostVx: -2.4, boostVz: -1.6 },
      { x: 4.8, z: 4.4, boostVy: 8.0, boostVx: 2.4, boostVz: -1.6 },
      { x: -15.2, z: -16.5, boostVy: 8.8, boostVx: -2.4, boostVz: -1.4 },
      { x: 15.2, z: -16.5, boostVy: 8.8, boostVx: 2.4, boostVz: -1.4 },
      { x: 0, z: -31, boostVy: 9.2, boostVz: 2.6 },
    ],
    destructibleCrates: [
      { id: "orbital-c1", x: -1.9, z: 2.8, w: 0.95, d: 0.95, h: 1.15 },
      { id: "orbital-c2", x: 1.9, z: 2.8, w: 0.95, d: 0.95, h: 1.15 },
      { id: "orbital-c3", x: -12, z: -14, w: 1.05, d: 1.05, h: 1.15 },
      { id: "orbital-c4", x: 12, z: -14, w: 1.05, d: 1.05, h: 1.15 },
    ],
    cryoBarrels: [
      { id: "orbital-cryo-1", x: -3.2, z: 3.8 }, { id: "orbital-cryo-2", x: 3.2, z: 3.8 },
      { id: "orbital-cryo-3", x: 0, z: -14 },
    ],
    holoCovers: [
      { id: "orbital-holo-1", switchX: 0, switchZ: 1.6, x: 0, z: 4.7, w: 2.9, d: 0.35, h: 2.35 },
      { id: "orbital-holo-2", switchX: 0, switchZ: -17, x: 0, z: -15, w: 3.4, d: 0.35, h: 2.35 },
    ],
    teleporters: [
      { id: "orbital-tp-L", x: -6.3, z: 6.2, targetX: 9.5, targetZ: 2.0, targetY: 2.5 },
      { id: "orbital-tp-R", x: 6.3, z: 6.2, targetX: -9.5, targetZ: 2.0, targetY: 2.5 },
      { id: "orbital-tp-N1", x: -20, z: -34, targetX: 0, targetZ: -26, targetY: 3.4 },
      { id: "orbital-tp-N2", x: 20, z: -34, targetX: 0, targetZ: -26, targetY: 3.4 },
    ],
    spawnZones: [
      { x: -11.5, y: 3.3, z: -7.2 }, { x: -3.4, y: 2.75, z: -5.6 },
      { x: 3.4, y: 2.85, z: -5.6 }, { x: 11.5, y: 3.3, z: -7.2 },
    ],
    sniperVantageZones: [
      { x: 0, y: 2.8, z: 1.4 }, { x: 0, y: 3.4, z: -26 },
      { x: -19.5, y: 2.6, z: -16 }, { x: 19.5, y: 2.6, z: -16 },
    ],
  },
  citadel: {
    id: "citadel",
    bounds: { minX: -32, maxX: 32, minZ: -58, maxZ: 6 },
    sectors: [
      { id: "citadel-outer", nameFa: "حیاط بیرونی دژ", centerX: 0, centerZ: 5, radius: 13 },
      { id: "citadel-bridge", nameFa: "پل معلق مرکزی و زیرگذر", centerX: 0, centerZ: -2, radius: 12 },
      { id: "citadel-towers", nameFa: "برج‌های نگهبانی شرقی و غربی", centerX: 0, centerZ: -18, radius: 16 },
      { id: "citadel-upper", nameFa: "صحن فرماندهی طبقهٔ سوم", centerX: 0, centerZ: -36, radius: 14 },
    ],
    boxes: [
      // حفظ دقیق ایندکس 0..10 (پل معلق در index 10 و رمپ صعود x=-6.5) برای سازگاری تست‌های v8
      { x: -6.5, z: 8.6, w: 2.2, d: 1.8, h: 0.45, walkable: true },
      { x: -6.5, z: 6.8, w: 2.2, d: 1.8, h: 0.9, walkable: true },
      { x: -6.5, z: 5.0, w: 2.2, d: 1.8, h: 1.35, walkable: true, tint: "accent" },
      { x: -6.5, z: 3.2, w: 2.4, d: 1.8, h: 1.8, walkable: true },
      { x: -6.5, z: 1.2, w: 3.4, d: 2.4, h: 2.25, walkable: true, tint: "accent" },
      { x: 6.5, z: 8.6, w: 2.2, d: 1.8, h: 0.45, walkable: true },
      { x: 6.5, z: 6.8, w: 2.2, d: 1.8, h: 0.9, walkable: true },
      { x: 6.5, z: 5.0, w: 2.2, d: 1.8, h: 1.35, walkable: true, tint: "accent" },
      { x: 6.5, z: 3.2, w: 2.4, d: 1.8, h: 1.8, walkable: true },
      { x: 6.5, z: 1.2, w: 3.4, d: 2.4, h: 2.25, walkable: true, tint: "accent" },
      { x: 0, z: 1.2, w: 9.6, d: 1.8, h: 2.25, bottomY: 1.75, walkable: true, tint: "accent" },
      { x: 0, z: -1.2, w: 4.4, d: 2.4, h: 2.65, bottomY: 1.75, walkable: true, tint: "accent" },
      { x: -11.2, z: 3.8, w: 1.4, d: 1.4, h: 3.8, walkable: false, kind: "pillar" },
      { x: 11.2, z: 3.8, w: 1.4, d: 1.4, h: 3.8, walkable: false, kind: "pillar" },
      { x: 0, z: 5.6, w: 2.8, d: 1.6, h: 1.2, walkable: true },
      // دو برج نگهبانی جناحی دژ ۳سطحی
      { x: -20.5, z: -18, w: 5.4, d: 5.4, h: 2.8, walkable: true, tint: "accent" },
      { x: 20.5, z: -18, w: 5.4, d: 5.4, h: 2.8, walkable: true, tint: "accent" },
      { x: -20.5, z: -13.2, w: 3.2, d: 2.4, h: 1.65, walkable: true },
      { x: 20.5, z: -13.2, w: 3.2, d: 2.4, h: 1.65, walkable: true },
      { x: -20.5, z: -10.2, w: 3.2, d: 2.2, h: 0.8, walkable: true },
      { x: 20.5, z: -10.2, w: 3.2, d: 2.2, h: 0.8, walkable: true },
      // صحن فرماندهی بالایی (طبقهٔ سوم ۳.۲m + پلکان دسترسی میانی)
      { x: 0, z: -34, w: 12.4, d: 6.4, h: 3.2, walkable: true, tint: "accent" },
      { x: 0, z: -27.5, w: 4.8, d: 2.6, h: 2.1, walkable: true, tint: "accent" },
      { x: 0, z: -24.2, w: 4.8, d: 2.4, h: 1.05, walkable: true },
    ],
    jumpPads: [
      { x: -10.2, z: 6.5, boostVy: 10.2, boostVx: 2.2, boostVz: -2.6 },
      { x: 10.2, z: 6.5, boostVy: 10.2, boostVx: -2.2, boostVz: -2.6 },
      { x: 0, z: 8.4, boostVy: 9.8, boostVz: -2.8 },
      { x: -14, z: -26, boostVy: 10.6, boostVx: 2.6, boostVz: -2.2 },
      { x: 14, z: -26, boostVy: 10.6, boostVx: -2.6, boostVz: -2.2 },
    ],
    destructibleCrates: [
      { id: "citadel-c1", x: -3.2, z: 4.6, w: 1.05, d: 1.05, h: 1.15 },
      { id: "citadel-c2", x: 3.2, z: 4.6, w: 1.05, d: 1.05, h: 1.15 },
      { id: "citadel-c3", x: 0, z: 3.4, w: 1.1, d: 1.1, h: 1.2 },
      { id: "citadel-c4", x: -12, z: -18, w: 1.15, d: 1.15, h: 1.2 },
      { id: "citadel-c5", x: 12, z: -18, w: 1.15, d: 1.15, h: 1.2 },
    ],
    cryoBarrels: [
      { id: "citadel-cryo-1", x: -8.8, z: 2.6 }, { id: "citadel-cryo-2", x: 8.8, z: 2.6 },
      { id: "citadel-cryo-3", x: 0, z: -16 },
    ],
    holoCovers: [
      { id: "citadel-holo-1", switchX: -2.8, switchZ: 6.8, x: -2.8, z: 3.8, w: 2.6, d: 0.4, h: 2.4 },
      { id: "citadel-holo-2", switchX: 2.8, switchZ: 6.8, x: 2.8, z: 3.8, w: 2.6, d: 0.4, h: 2.4 },
    ],
    teleporters: [
      { id: "citadel-tp-L", x: -12.8, z: 8.2, targetX: 6.5, targetZ: 1.2, targetY: 2.25 },
      { id: "citadel-tp-R", x: 12.8, z: 8.2, targetX: -6.5, targetZ: 1.2, targetY: 2.25 },
      { id: "citadel-tp-N1", x: -25, z: -34, targetX: 0, targetZ: -34, targetY: 3.2 },
      { id: "citadel-tp-N2", x: 25, z: -34, targetX: 0, targetZ: -34, targetY: 3.2 },
    ],
    spawnZones: [
      { x: -12.5, y: 3.35, z: -4.2 }, { x: -3.6, y: 3.25, z: -2.4 },
      { x: 3.6, y: 3.35, z: -2.4 }, { x: 12.5, y: 3.35, z: -4.2 },
    ],
    sniperVantageZones: [
      { x: 0, y: 2.65, z: -1.2 }, { x: -6.5, y: 2.25, z: 1.2 },
      { x: 6.5, y: 2.25, z: 1.2 }, { x: 0, y: 3.2, z: -34 },
    ],
  },
};
