/**
 * layouts-classic-south.ts — نقشه‌های بزرگ چندبخشی (`Mega-Arenas` — `FPS v13 Phase 3`):
 * 3) `snow` (قلعهٔ برفی دوطبقه): `50 × 54 m` (`2,700 m²`) با سنگرهای یخی، زیرگذر گرم‌خانه و برج رادار مرکزی
 * 4) `dust` (بازار و بام‌های کویر CQB): `52 × 52 m` (`2,704 m²`) با میدانچه، ۲ کوچهٔ جناحی و پل چوبی میانی
 * 5) `cyber` (بزرگراه سایبری چندلایه): `54 × 56 m` (`3,024 m²`) با پیاده‌روهای معلق نئونی، جفت تلپورت و برج مرکزی
 */

import type { RawMapLayout } from "./layouts-arenas";

export const CLASSIC_SOUTH_LAYOUTS: Record<"snow" | "dust" | "cyber", RawMapLayout> = {
  snow: {
    id: "snow",
    bounds: { minX: -25, maxX: 25, minZ: -48, maxZ: 6 },
    sectors: [
      { id: "snow-bunkers", nameFa: "سنگرهای یخی جبهه", centerX: 0, centerZ: 3, radius: 13 },
      { id: "snow-tunnel", nameFa: "زیرگذر گرم‌خانه", centerX: 0, centerZ: -12, radius: 11 },
      { id: "snow-radar", nameFa: "برج رادار مرکزی", centerX: 0, centerZ: -25, radius: 12 },
      { id: "snow-ridges", nameFa: "سکوهای قله‌های برفی", centerX: 0, centerZ: -35, radius: 14 },
    ],
    boxes: [
      { x: -2.6, z: 2.6, w: 1.2, d: 1.2, h: 2.9, walkable: false, kind: "pillar", tint: "accent" },
      { x: 2.6, z: 2.6, w: 1.2, d: 1.2, h: 2.9, walkable: false, kind: "pillar", tint: "accent" },
      { x: -4.2, z: 5.4, w: 1.6, d: 1.3, h: 1.15, walkable: true },
      { x: 4.2, z: 5.4, w: 1.6, d: 1.3, h: 1.15, walkable: true },
      { x: -6.0, z: 4.5, w: 1.8, d: 1.5, h: 1.8, walkable: true, tint: "accent" },
      { x: 6.0, z: 4.5, w: 1.8, d: 1.5, h: 1.8, walkable: true, tint: "accent" },
      { x: -7.6, z: 3.4, w: 2.5, d: 2.0, h: 2.4, walkable: true, tint: "accent" },
      { x: 7.6, z: 3.4, w: 2.5, d: 2.0, h: 2.4, walkable: true, tint: "accent" },
      // تونل/زیرپل گرم‌خانه (پل عریض با زیرگذر باز)
      { x: 0, z: -12, w: 16, d: 4.4, h: 2.35, bottomY: 1.85, walkable: true, tint: "accent" },
      { x: -4.4, z: -9.4, w: 2.6, d: 2.4, h: 1.35, walkable: true, tint: "accent" },
      { x: 4.4, z: -9.4, w: 2.6, d: 2.4, h: 1.35, walkable: true, tint: "accent" },
      // برج رادار مرکزی + سکوهای اسکی جناحی
      { x: 0, z: -25, w: 5.6, d: 5.6, h: 2.85, walkable: true, tint: "accent" },
      { x: 0, z: -20.5, w: 3.0, d: 2.4, h: 1.65, walkable: true, tint: "accent" },
      { x: 0, z: -17.5, w: 3.0, d: 2.2, h: 0.85, walkable: true },
      { x: -18, z: -22, w: 4.5, d: 6.5, h: 2.2, walkable: true, tint: "accent" },
      { x: 18, z: -22, w: 4.5, d: 6.5, h: 2.2, walkable: true, tint: "accent" },
      { x: -18, z: -16.5, w: 3.0, d: 2.4, h: 1.15, walkable: true },
      { x: 18, z: -16.5, w: 3.0, d: 2.4, h: 1.15, walkable: true },
    ],
    jumpPads: [
      { x: 0, z: 5.2, boostVy: 9.5 },
      { x: -5.8, z: 5.8, boostVy: 9.6, boostVx: -2.6, boostVz: -2.8 },
      { x: 5.8, z: 5.8, boostVy: 9.6, boostVx: 2.6, boostVz: -2.8 },
      { x: -14.5, z: -25, boostVy: 10.2, boostVx: 3.0, boostVz: -1.6 },
      { x: 14.5, z: -25, boostVy: 10.2, boostVx: -3.0, boostVz: -1.6 },
    ],
    destructibleCrates: [
      { id: "snow-c1", x: 0, z: 3.2, w: 1.05, d: 1.05, h: 1.15 }, { id: "snow-c2", x: -1.8, z: 6.2, w: 0.95, d: 0.95, h: 1.1 },
      { id: "snow-c3", x: 1.8, z: 6.2, w: 0.95, d: 0.95, h: 1.1 }, { id: "snow-c4", x: -11, z: -24, w: 1.1, d: 1.1, h: 1.2 },
      { id: "snow-c5", x: 11, z: -24, w: 1.1, d: 1.1, h: 1.2 },
    ],
    cryoBarrels: [
      { id: "snow-cryo-1", x: -4.5, z: 2.2 }, { id: "snow-cryo-2", x: 4.5, z: 2.2 },
      { id: "snow-cryo-3", x: -8.5, z: -18 }, { id: "snow-cryo-4", x: 8.5, z: -18 },
    ],
    holoCovers: [
      { id: "snow-holo-1", switchX: -2.6, switchZ: 1.4, x: -2.6, z: 4.2, w: 2.2, d: 0.35, h: 2.2 },
      { id: "snow-holo-2", switchX: 2.6, switchZ: 1.4, x: 2.6, z: 4.2, w: 2.2, d: 0.35, h: 2.2 },
    ],
    spawnZones: [
      { x: -11.5, y: 2.8, z: -5.4 }, { x: -3.4, y: 2.25, z: -4.4 },
      { x: 3.4, y: 2.65, z: -4.4 }, { x: 11.5, y: 2.8, z: -5.4 },
    ],
    sniperVantageZones: [
      { x: -7.6, y: 2.4, z: 3.4 }, { x: 7.6, y: 2.4, z: 3.4 }, { x: 0, y: 2.85, z: -25 },
    ],
  },
  dust: {
    id: "dust",
    bounds: { minX: -26, maxX: 26, minZ: -46, maxZ: 6 },
    sectors: [
      { id: "dust-plaza", nameFa: "میدانچهٔ مرکزی بازار", centerX: 0, centerZ: -2, radius: 13 },
      { id: "dust-west-alley", nameFa: "کوچهٔ جناحی غربی", centerX: -18, centerZ: -12, radius: 11 },
      { id: "dust-east-alley", nameFa: "کوچهٔ جناحی شرقی", centerX: 18, centerZ: -12, radius: 11 },
      { id: "dust-rooftops", nameFa: "بام‌ها و پل چوبی میانی", centerX: 0, centerZ: -26, radius: 14 },
    ],
    boxes: [
      // حفظ ایندکس 0 (h: 1.25) و ساختار (-7.8, 4.6, h: 2.45) برای سازگاری کامل با تست‌های v8
      { x: -3.5, z: 2.6, w: 1.45, d: 1.45, h: 1.25, walkable: true },
      { x: 3.5, z: 2.6, w: 1.45, d: 1.45, h: 1.25, walkable: true },
      { x: 0, z: 4.8, w: 1.5, d: 1.5, h: 1.35, walkable: true, tint: "accent" },
      { x: -2.2, z: 6.5, w: 1.35, d: 1.1, h: 1.05, walkable: true },
      { x: 2.2, z: 6.5, w: 1.35, d: 1.1, h: 1.05, walkable: true },
      { x: -5.8, z: 3.6, w: 1.8, d: 1.6, h: 1.85, walkable: true, tint: "accent" },
      { x: 5.8, z: 3.6, w: 1.8, d: 1.6, h: 1.85, walkable: true, tint: "accent" },
      { x: -7.8, z: 4.6, w: 2.6, d: 2.2, h: 2.45, walkable: true, tint: "accent" },
      { x: 7.8, z: 4.6, w: 2.6, d: 2.2, h: 2.45, walkable: true, tint: "accent" },
      { x: -4.8, z: 5.8, w: 1.25, d: 1.25, h: 3.1, walkable: false, kind: "pillar" },
      { x: 4.8, z: 5.8, w: 1.25, d: 1.25, h: 3.1, walkable: false, kind: "pillar" },
      // کوچه‌های جناحی CQB + پلکان دسترسی به پشت‌بام‌ها + پل چوبی میانی
      { x: -18, z: -12, w: 4.8, d: 12, h: 2.45, walkable: true, tint: "accent" },
      { x: 18, z: -12, w: 4.8, d: 12, h: 2.45, walkable: true, tint: "accent" },
      { x: -18, z: -6.8, w: 3.2, d: 2.6, h: 1.35, walkable: true, tint: "accent" },
      { x: 18, z: -6.8, w: 3.2, d: 2.6, h: 1.35, walkable: true, tint: "accent" },
      { x: 0, z: -14, w: 14.4, d: 2.4, h: 2.25, bottomY: 1.8, walkable: true, tint: "accent" },
      { x: -4.2, z: -11.4, w: 2.4, d: 2.2, h: 1.2, walkable: true },
      { x: 4.2, z: -11.4, w: 2.4, d: 2.2, h: 1.2, walkable: true },
      { x: -11, z: -28, w: 4.6, d: 4.6, h: 2.6, walkable: true, tint: "accent" },
      { x: 11, z: -28, w: 4.6, d: 4.6, h: 2.6, walkable: true, tint: "accent" },
      { x: -11, z: -23.5, w: 2.6, d: 2.2, h: 1.45, walkable: true },
      { x: 11, z: -23.5, w: 2.6, d: 2.2, h: 1.45, walkable: true },
    ],
    jumpPads: [
      { x: -5.2, z: 4.5, boostVy: 9.6, boostVx: -3.2 }, { x: 5.2, z: 4.5, boostVy: 9.6, boostVx: 3.2 },
      { x: 0, z: -22, boostVy: 9.8, boostVz: -2.4 },
    ],
    destructibleCrates: [
      { id: "dust-c1", x: -1.75, z: 3.4, w: 1.0, d: 1.0, h: 1.15 }, { id: "dust-c2", x: 1.75, z: 3.4, w: 1.0, d: 1.0, h: 1.15 },
      { id: "dust-c3", x: -13.5, z: -10, w: 1.1, d: 1.1, h: 1.2 }, { id: "dust-c4", x: 13.5, z: -10, w: 1.1, d: 1.1, h: 1.2 },
      { id: "dust-c5", x: 0, z: -26, w: 1.15, d: 1.15, h: 1.2 },
    ],
    cryoBarrels: [
      { id: "dust-cryo-1", x: -4.8, z: 1.8 }, { id: "dust-cryo-2", x: 4.8, z: 1.8 },
      { id: "dust-cryo-3", x: -13.5, z: -20 }, { id: "dust-cryo-4", x: 13.5, z: -20 },
    ],
    holoCovers: [{ id: "dust-holo-1", switchX: 0, switchZ: 2.0, x: 0, z: 3.1, w: 2.5, d: 0.35, h: 2.2 }],
    spawnZones: [
      { x: -11.5, y: 2.85, z: -2.6 }, { x: -3.2, y: 2.2, z: -1.8 },
      { x: 3.2, y: 2.55, z: -1.8 }, { x: 11.5, y: 2.85, z: -2.6 },
    ],
    sniperVantageZones: [
      { x: -7.8, y: 2.45, z: 4.6 }, { x: 7.8, y: 2.45, z: 4.6 },
      { x: -18, y: 2.45, z: -12 }, { x: 18, y: 2.45, z: -12 },
    ],
  },
  cyber: {
    id: "cyber",
    bounds: { minX: -27, maxX: 27, minZ: -50, maxZ: 6 },
    sectors: [
      { id: "cyber-deck", nameFa: "سکوی پایینی هولو-کاور", centerX: 0, centerZ: 2, radius: 13 },
      { id: "cyber-skywalks", nameFa: "پیاده‌روهای معلق نئونی", centerX: 0, centerZ: -15, radius: 15 },
      { id: "cyber-tower", nameFa: "برج مرکزی پرشتاب", centerX: 0, centerZ: -31, radius: 13 },
    ],
    boxes: [
      { x: -4.6, z: 2.2, w: 1.15, d: 1.15, h: 3.2, walkable: false, kind: "pillar", tint: "accent" },
      { x: 4.6, z: 2.2, w: 1.15, d: 1.15, h: 3.2, walkable: false, kind: "pillar", tint: "accent" },
      { x: -2.1, z: 4.4, w: 1.35, d: 1.35, h: 1.25, walkable: true, tint: "accent" },
      { x: 2.1, z: 4.4, w: 1.35, d: 1.35, h: 1.25, walkable: true, tint: "accent" },
      { x: 0, z: 6.4, w: 1.9, d: 1.2, h: 1.35, walkable: true },
      { x: -6.6, z: 5.0, w: 1.9, d: 1.5, h: 1.9, walkable: true, tint: "accent" },
      { x: 6.6, z: 5.0, w: 1.9, d: 1.5, h: 1.9, walkable: true, tint: "accent" },
      { x: -8.4, z: 3.8, w: 2.8, d: 2.2, h: 2.6, walkable: true, tint: "accent" },
      { x: 8.4, z: 3.8, w: 2.8, d: 2.2, h: 2.6, walkable: true, tint: "accent" },
      // پیاده‌روهای معلق نئونی جناحین + پل ارتباطی میانی
      { x: -16.5, z: -14, w: 3.2, d: 18, h: 2.4, bottomY: 1.9, walkable: true, tint: "accent" },
      { x: 16.5, z: -14, w: 3.2, d: 18, h: 2.4, bottomY: 1.9, walkable: true, tint: "accent" },
      { x: -16.5, z: -3.2, w: 2.6, d: 2.4, h: 1.35, walkable: true, tint: "accent" },
      { x: 16.5, z: -3.2, w: 2.6, d: 2.4, h: 1.35, walkable: true, tint: "accent" },
      // برج مرکزی سایبری (با پد پرش پرشتاب و پل معلق)
      { x: 0, z: -26, w: 6.4, d: 6.4, h: 3.0, walkable: true, tint: "accent" },
      { x: 0, z: -21, w: 3.4, d: 2.4, h: 1.8, walkable: true, tint: "accent" },
      { x: 0, z: -17.5, w: 3.4, d: 2.2, h: 0.9, walkable: true },
    ],
    jumpPads: [
      { x: 0, z: 2.6, boostVy: 9.8 }, { x: -4.8, z: 5.8, boostVy: 9.8, boostVx: -3.4, boostVz: -2.0 },
      { x: 4.8, z: 5.8, boostVy: 9.8, boostVx: 3.4, boostVz: -2.0 }, { x: 0, z: -29.8, boostVy: 10.6, boostVz: 3.0 },
      { x: -12.8, z: -16, boostVy: 10.0, boostVx: -2.4 }, { x: 12.8, z: -16, boostVy: 10.0, boostVx: 2.4 },
    ],
    destructibleCrates: [
      { id: "cyber-c1", x: 0, z: 4.1, w: 1.0, d: 1.0, h: 1.15 }, { id: "cyber-c2", x: -3.6, z: 4.6, w: 0.95, d: 0.95, h: 1.1 },
      { id: "cyber-c3", x: 3.6, z: 4.6, w: 0.95, d: 0.95, h: 1.1 }, { id: "cyber-c4", x: -9.5, z: -16, w: 1.05, d: 1.05, h: 1.15 },
      { id: "cyber-c5", x: 9.5, z: -16, w: 1.05, d: 1.05, h: 1.15 },
    ],
    cryoBarrels: [
      { id: "cyber-cryo-1", x: -2.2, z: 1.8 }, { id: "cyber-cryo-2", x: 2.2, z: 1.8 },
      { id: "cyber-cryo-3", x: 0, z: -12 },
    ],
    holoCovers: [
      { id: "cyber-holo-1", switchX: 0, switchZ: 1.5, x: 0, z: 5.1, w: 2.8, d: 0.35, h: 2.3 },
      { id: "cyber-holo-2", switchX: -10, switchZ: -10, x: -10, z: -14, w: 3.0, d: 0.35, h: 2.4 },
      { id: "cyber-holo-3", switchX: 10, switchZ: -10, x: 10, z: -14, w: 3.0, d: 0.35, h: 2.4 },
    ],
    teleporters: [
      { id: "cyber-tp-L", x: -6.4, z: 3.4, targetX: 8.4, targetZ: 3.8, targetY: 2.6 },
      { id: "cyber-tp-R", x: 6.4, z: 3.4, targetX: -8.4, targetZ: 3.8, targetY: 2.6 },
      { id: "cyber-tp-N1", x: -20, z: -30, targetX: 16.5, targetZ: -14, targetY: 2.4 },
      { id: "cyber-tp-N2", x: 20, z: -30, targetX: -16.5, targetZ: -14, targetY: 2.4 },
    ],
    spawnZones: [
      { x: -12.5, y: 2.9, z: -4.2 }, { x: -2.3, y: 2.15, z: -0.8 },
      { x: 2.3, y: 2.6, z: -0.8 }, { x: 12.5, y: 2.9, z: -4.2 },
    ],
    sniperVantageZones: [
      { x: -8.4, y: 2.6, z: 3.8 }, { x: 8.4, y: 2.6, z: 3.8 }, { x: 0, y: 3.0, z: -26 },
    ],
  },
};
