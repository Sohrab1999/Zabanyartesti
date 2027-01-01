/**
 * layouts-classic-north.ts — نقشه‌های بزرگ چندبخشی (`Mega-Arenas` — `FPS v13 Phase 3`):
 * 1) `range` (قطار آلپ ۵-واگنه): `36 × 72 m` (`2,592 m²`) با واگن عقب، ۲ واگن باری، واگن دوطبقه، لوکوموتیو و ۲ خط موازی
 * 2) `arch` (طاق سنگی باستانی ۳بخشی): `48 × 52 m` (`2,496 m²`) با حیاط مرکزی، ۲ رواق کناری، پل سنگی و برج‌های شمالی
 */

import type { RawMapLayout } from "./layouts-arenas";

export const CLASSIC_NORTH_LAYOUTS: Record<"range" | "arch", RawMapLayout> = {
  range: {
    id: "range",
    bounds: { minX: -18, maxX: 18, minZ: -66, maxZ: 6 },
    sectors: [
      { id: "range-rear", nameFa: "واگن عقب (نقطهٔ شروع)", centerX: 0, centerZ: 6, radius: 10 },
      { id: "range-cargo-1", nameFa: "واگن باری میانی ۱", centerX: 0, centerZ: -10, radius: 11 },
      { id: "range-cargo-2", nameFa: "واگن باری کانتینری ۲", centerX: 0, centerZ: -26, radius: 11 },
      { id: "range-double", nameFa: "واگن مسافربری دوطبقه", centerX: 0, centerZ: -41, radius: 11 },
      { id: "range-loco", nameFa: "لوکوموتیو و دروازهٔ انرژی", centerX: 0, centerZ: -53, radius: 10 },
    ],
    boxes: [
      // واگن عقب (نقطه شروع و سکوهای صعود اولیه)
      { x: -3.2, z: 3.6, w: 1.4, d: 1.4, h: 1.15, walkable: true, tint: "accent" },
      { x: 3.2, z: 3.6, w: 1.4, d: 1.4, h: 1.15, walkable: true, tint: "accent" },
      { x: 0, z: 6.2, w: 2.4, d: 1.0, h: 0.95, walkable: true },
      { x: -5.8, z: 6.8, w: 1.8, d: 1.4, h: 1.0, walkable: true, tint: "accent" },
      { x: 5.8, z: 6.8, w: 1.8, d: 1.4, h: 1.0, walkable: true, tint: "accent" },
      { x: -5.8, z: 5.2, w: 2.2, d: 1.8, h: 1.85, walkable: true, tint: "accent" },
      { x: 5.8, z: 5.2, w: 2.2, d: 1.8, h: 1.85, walkable: true, tint: "accent" },
      { x: -4.8, z: 1.8, w: 1.15, d: 1.15, h: 2.8, walkable: false, kind: "pillar" },
      { x: 4.8, z: 1.8, w: 1.15, d: 1.15, h: 2.8, walkable: false, kind: "pillar" },
      // ۲ خط واگن موازی قابل پرش برای دور زدن (Flanking Railcars)
      { x: -13.4, z: -8, w: 3.2, d: 14, h: 1.2, walkable: true, tint: "accent" },
      { x: 13.4, z: -8, w: 3.2, d: 14, h: 1.2, walkable: true, tint: "accent" },
      { x: -13.4, z: -28, w: 3.2, d: 14, h: 1.35, walkable: true, tint: "accent" },
      { x: 13.4, z: -28, w: 3.2, d: 14, h: 1.35, walkable: true, tint: "accent" },
      // واگن باری میانی ۱ و ۲ (کانتینرها + پل فلزی زرد-مشکی میانی با زیرگذر باز)
      { x: -4.2, z: -13.5, w: 2.6, d: 4.8, h: 1.45, walkable: true },
      { x: 4.2, z: -13.5, w: 2.6, d: 4.8, h: 1.45, walkable: true },
      { x: 0, z: -16, w: 12.2, d: 2.2, h: 2.2, bottomY: 1.75, walkable: true, tint: "accent" },
      { x: -6.2, z: -26, w: 2.8, d: 5.4, h: 1.5, walkable: true },
      { x: 6.2, z: -26, w: 2.8, d: 5.4, h: 1.5, walkable: true },
      // واگن مسافربری دوطبقه (پلهٔ صعود به طبقهٔ دوم + سقف دیدبانی ۲.۴m)
      { x: 0, z: -34, w: 3.4, d: 2.4, h: 1.2, walkable: true, tint: "accent" },
      { x: 0, z: -38, w: 7.4, d: 6.8, h: 2.4, bottomY: 1.85, walkable: true, tint: "accent" },
      // لوکوموتیو جلو (سپرهای صنعتی + سکوی دیدبانی)
      { x: -6.4, z: -48, w: 2.2, d: 2.2, h: 3.1, walkable: false, kind: "pillar" },
      { x: 6.4, z: -48, w: 2.2, d: 2.2, h: 3.1, walkable: false, kind: "pillar" },
      { x: 0, z: -50, w: 5.2, d: 3.0, h: 1.45, walkable: true, tint: "accent" },
    ],
    jumpPads: [
      { x: 0, z: 3.6, boostVy: 9.2 },
      { x: -4.2, z: 6.2, boostVy: 9.0, boostVx: -2.2, boostVz: -1.4 },
      { x: 4.2, z: 6.2, boostVy: 9.0, boostVx: 2.2, boostVz: -1.4 },
      { x: -9.5, z: -6, boostVy: 9.2, boostVx: -2.4, boostVz: -1.6 },
      { x: 9.5, z: -6, boostVy: 9.2, boostVx: 2.4, boostVz: -1.6 },
      { x: 0, z: -28, boostVy: 9.6, boostVz: -2.8 },
    ],
    destructibleCrates: [
      { id: "range-c1", x: -1.65, z: 4.8, w: 0.95, d: 0.95, h: 1.1 },
      { id: "range-c2", x: 1.65, z: 4.8, w: 0.95, d: 0.95, h: 1.1 },
      { id: "range-c3", x: -2.6, z: -21, w: 1.05, d: 1.05, h: 1.15 },
      { id: "range-c4", x: 2.6, z: -21, w: 1.05, d: 1.05, h: 1.15 },
    ],
    cryoBarrels: [
      { id: "range-cryo-1", x: -4.6, z: 2.0 },
      { id: "range-cryo-2", x: 4.6, z: 2.0 },
      { id: "range-cryo-3", x: 0, z: -25 },
    ],
    holoCovers: [
      { id: "range-holo-1", switchX: -2.4, switchZ: 1.6, x: 0, z: 4.2, w: 2.6, d: 0.35, h: 2.2 },
      { id: "range-holo-2", switchX: 0, switchZ: -31, x: 0, z: -29, w: 3.0, d: 0.35, h: 2.2 },
    ],
    teleporters: [
      { id: "range-tp-L", x: -13.4, z: -33, targetX: 0, targetZ: -38, targetY: 2.4 },
      { id: "range-tp-R", x: 13.4, z: -33, targetX: 0, targetZ: -38, targetY: 2.4 },
    ],
    spawnZones: [
      { x: -6.8, y: 2.25, z: -3.2 }, { x: -2.4, y: 2.65, z: -6.5 },
      { x: 2.4, y: 2.25, z: -6.5 }, { x: 6.8, y: 2.65, z: -3.2 },
    ],
    sniperVantageZones: [
      { x: -5.8, y: 1.85, z: 5.2 }, { x: 5.8, y: 1.85, z: 5.2 }, { x: 0, y: 2.4, z: -38 },
    ],
  },
  arch: {
    id: "arch",
    bounds: { minX: -24, maxX: 24, minZ: -46, maxZ: 6 },
    sectors: [
      { id: "arch-courtyard", nameFa: "حیاط باستانی مرکزی", centerX: 0, centerZ: -2, radius: 13 },
      { id: "arch-west-cloister", nameFa: "رواق سرپوشیدهٔ غربی", centerX: -17, centerZ: -12, radius: 11 },
      { id: "arch-east-cloister", nameFa: "رواق سرپوشیدهٔ شرقی", centerX: 17, centerZ: -12, radius: 11 },
      { id: "arch-north-towers", nameFa: "برج‌های دیدبانی شمالی", centerX: 0, centerZ: -30, radius: 14 },
    ],
    boxes: [
      // ستون‌های اصلی حیاط و پلکان صعود جنوبی
      { x: -4.6, z: 2.2, w: 1.25, d: 1.25, h: 3.8, walkable: false, kind: "pillar" },
      { x: 4.6, z: 2.2, w: 1.25, d: 1.25, h: 3.8, walkable: false, kind: "pillar" },
      { x: -4.6, z: 6.2, w: 1.25, d: 1.25, h: 3.8, walkable: false, kind: "pillar" },
      { x: 4.6, z: 6.2, w: 1.25, d: 1.25, h: 3.8, walkable: false, kind: "pillar" },
      { x: 0, z: 3.2, w: 2.1, d: 1.5, h: 1.2, walkable: true, tint: "accent" },
      { x: -7.8, z: 7.4, w: 2.0, d: 1.4, h: 0.85, walkable: true },
      { x: 7.8, z: 7.4, w: 2.0, d: 1.4, h: 0.85, walkable: true },
      { x: -7.8, z: 5.8, w: 2.2, d: 1.5, h: 1.6, walkable: true, tint: "accent" },
      { x: 7.8, z: 5.8, w: 2.2, d: 1.5, h: 1.6, walkable: true, tint: "accent" },
      { x: -7.8, z: 4.2, w: 2.4, d: 2.2, h: 2.35, walkable: true, tint: "accent" },
      { x: 7.8, z: 4.2, w: 2.4, d: 2.2, h: 2.35, walkable: true, tint: "accent" },
      // پل سنگی مرتفع مرکزی (با زیرگذر باز)
      { x: 0, z: -12, w: 14.5, d: 2.6, h: 2.35, bottomY: 1.8, walkable: true, tint: "accent" },
      { x: -4.6, z: -10.5, w: 2.6, d: 2.4, h: 1.35, walkable: true, tint: "accent" },
      { x: 4.6, z: -10.5, w: 2.6, d: 2.4, h: 1.35, walkable: true, tint: "accent" },
      // دو رواق سرپوشیدهٔ جناحی برای Flank
      { x: -17.5, z: -10, w: 3.6, d: 16, h: 2.8, bottomY: 2.35, walkable: true },
      { x: 17.5, z: -10, w: 3.6, d: 16, h: 2.8, bottomY: 2.35, walkable: true },
      { x: -17.5, z: -5.2, w: 2.4, d: 2.2, h: 1.65, walkable: true, tint: "accent" },
      { x: 17.5, z: -5.2, w: 2.4, d: 2.2, h: 1.65, walkable: true, tint: "accent" },
      { x: -17.5, z: -1.8, w: 2.4, d: 2.2, h: 0.85, walkable: true },
      { x: 17.5, z: -1.8, w: 2.4, d: 2.2, h: 0.85, walkable: true },
      // دو برج دیدبانی شمالی (قابل دسترس با تلپورت و پد پرش)
      { x: -12, z: -29, w: 4.4, d: 4.4, h: 2.85, walkable: true, tint: "accent" },
      { x: 12, z: -29, w: 4.4, d: 4.4, h: 2.85, walkable: true, tint: "accent" },
      { x: 0, z: -28, w: 3.6, d: 2.2, h: 1.4, walkable: true },
    ],
    jumpPads: [
      { x: -5.6, z: 4.2, boostVy: 9.4, boostVx: -3.2 },
      { x: 5.6, z: 4.2, boostVy: 9.4, boostVx: 3.2 },
      { x: -12, z: -24.5, boostVy: 10.2, boostVz: -2.4 },
      { x: 12, z: -24.5, boostVy: 10.2, boostVz: -2.4 },
    ],
    destructibleCrates: [
      { id: "arch-c1", x: -2.2, z: 2.2, w: 1.0, d: 1.0, h: 1.15 },
      { id: "arch-c2", x: 2.2, z: 2.2, w: 1.0, d: 1.0, h: 1.15 },
      { id: "arch-c3", x: -16.5, z: -14, w: 1.1, d: 1.1, h: 1.2 },
      { id: "arch-c4", x: 16.5, z: -14, w: 1.1, d: 1.1, h: 1.2 },
    ],
    cryoBarrels: [
      { id: "arch-cryo-1", x: -3.2, z: 5.2 },
      { id: "arch-cryo-2", x: 3.2, z: 5.2 },
      { id: "arch-cryo-3", x: 0, z: -18 },
    ],
    holoCovers: [
      { id: "arch-holo-1", switchX: 0, switchZ: 1.5, x: 0, z: 4.5, w: 2.8, d: 0.4, h: 2.4 },
      { id: "arch-holo-2", switchX: 0, switchZ: -20, x: 0, z: -17, w: 3.2, d: 0.4, h: 2.4 },
    ],
    teleporters: [
      { id: "arch-tp-L", x: -6.2, z: 6.6, targetX: 7.8, targetZ: 4.2, targetY: 2.35 },
      { id: "arch-tp-R", x: 6.2, z: 6.6, targetX: -7.8, targetZ: 4.2, targetY: 2.35 },
      { id: "arch-tp-N1", x: -18, z: -24, targetX: -12, targetZ: -29, targetY: 2.85 },
      { id: "arch-tp-N2", x: 18, z: -24, targetX: 12, targetZ: -29, targetY: 2.85 },
    ],
    spawnZones: [
      { x: -11.5, y: 2.75, z: -5.4 }, { x: -3.6, y: 2.35, z: -4.2 },
      { x: 3.6, y: 2.35, z: -4.2 }, { x: 11.5, y: 2.75, z: -5.4 },
    ],
    sniperVantageZones: [
      { x: -7.8, y: 2.35, z: 4.2 }, { x: 7.8, y: 2.35, z: 4.2 },
      { x: -12, y: 2.85, z: -29 }, { x: 12, y: 2.85, z: -29 },
    ],
  },
};
