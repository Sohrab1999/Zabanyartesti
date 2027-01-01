/**
 * layouts-nexus.ts — نقشهٔ عظیم چندمنطقه‌ای «نکسوس مرکزی» (`nexus` — `68 × 68 m` = `4,624 m²`)
 * شامل هستهٔ انرژی مرکزی، ۴ جناح متقارن با رمپ‌های پلکانی، پل‌های معلق متقاطع و ۴ تله‌پورتر تاکتیکی (`FPS v13 Phase 3`).
 */

import type { RawMapLayout } from "./layouts-arenas";

export const NEXUS_RAW_LAYOUT: RawMapLayout = {
  id: "nexus",
  bounds: { minX: -34, maxX: 34, minZ: -62, maxZ: 6 },
  sectors: [
    { id: "nexus-core", nameFa: "هستهٔ انرژی مرکزی", centerX: 0, centerZ: -16, radius: 14 },
    { id: "nexus-south", nameFa: "جناح جنوبی و پلکان اصلی", centerX: 0, centerZ: 4, radius: 13 },
    { id: "nexus-west", nameFa: "جناح غربی", centerX: -22, centerZ: -16, radius: 13 },
    { id: "nexus-east", nameFa: "جناح شرقی", centerX: 22, centerZ: -16, radius: 13 },
    { id: "nexus-north", nameFa: "جناح شمالی و برج دیدبانی", centerX: 0, centerZ: -40, radius: 14 },
  ],
  boxes: [
    // پلکان جنوبی و پل‌های متقاطع مرکزی (حفظ دقیق مختصات v8/v10 در محور z=1.4)
    { x: 0, z: 9.2, w: 3.2, d: 1.8, h: 0.45, walkable: true },
    { x: 0, z: 7.4, w: 3.2, d: 1.8, h: 0.9, walkable: true },
    { x: 0, z: 5.6, w: 3.6, d: 2.0, h: 1.35, walkable: true, tint: "accent" },
    { x: 0, z: 3.6, w: 4.2, d: 2.2, h: 1.8, walkable: true },
    { x: 0, z: 1.4, w: 5.2, d: 2.6, h: 2.25, walkable: true, tint: "accent" },
    { x: -5.4, z: 1.4, w: 5.6, d: 1.5, h: 2.35, bottomY: 1.75, walkable: true, tint: "accent" },
    { x: 5.4, z: 1.4, w: 5.6, d: 1.5, h: 2.35, bottomY: 1.75, walkable: true, tint: "accent" },
    { x: -9.8, z: 1.4, w: 3.6, d: 3.2, h: 2.8, walkable: true, tint: "accent" },
    { x: 9.8, z: 1.4, w: 3.6, d: 3.2, h: 2.8, walkable: true, tint: "accent" },
    { x: -6.2, z: 5.8, w: 1.3, d: 1.3, h: 3.6, walkable: false, kind: "pillar", tint: "accent" },
    { x: 6.2, z: 5.8, w: 1.3, d: 1.3, h: 3.6, walkable: false, kind: "pillar", tint: "accent" },
    { x: -11.5, z: 6.8, w: 2.4, d: 2.0, h: 1.3, walkable: true },
    { x: 11.5, z: 6.8, w: 2.4, d: 2.0, h: 1.3, walkable: true },
    // هستهٔ انرژی مرکزی + ۴ جناح متقارن + پل‌های معلق شمالی/غربی/شرقی
    { x: 0, z: -18, w: 7.4, d: 7.4, h: 3.2, walkable: true, tint: "accent" },
    { x: 0, z: -13.2, w: 3.6, d: 2.6, h: 2.05, walkable: true, tint: "accent" },
    { x: 0, z: -9.8, w: 3.6, d: 2.4, h: 1.0, walkable: true },
    { x: -11.5, z: -18, w: 14, d: 2.4, h: 2.6, bottomY: 2.0, walkable: true, tint: "accent" },
    { x: 11.5, z: -18, w: 14, d: 2.4, h: 2.6, bottomY: 2.0, walkable: true, tint: "accent" },
    { x: -22, z: -18, w: 5.8, d: 6.8, h: 2.8, walkable: true, tint: "accent" },
    { x: 22, z: -18, w: 5.8, d: 6.8, h: 2.8, walkable: true, tint: "accent" },
    { x: -22, z: -12.8, w: 3.0, d: 2.4, h: 1.65, walkable: true },
    { x: 22, z: -12.8, w: 3.0, d: 2.4, h: 1.65, walkable: true },
    { x: -22, z: -9.8, w: 3.0, d: 2.2, h: 0.85, walkable: true },
    { x: 22, z: -9.8, w: 3.0, d: 2.2, h: 0.85, walkable: true },
    { x: 0, z: -39, w: 9.2, d: 5.4, h: 3.0, walkable: true, tint: "accent" },
    { x: 0, z: -33.5, w: 3.8, d: 2.6, h: 1.85, walkable: true, tint: "accent" },
    { x: 0, z: -30.2, w: 3.8, d: 2.2, h: 0.9, walkable: true },
  ],
  jumpPads: [
    { x: -9.8, z: 5.4, boostVy: 10.6, boostVz: -2.8 },
    { x: 9.8, z: 5.4, boostVy: 10.6, boostVz: -2.8 },
    { x: -4.2, z: 8.2, boostVy: 9.8, boostVx: 2.0, boostVz: -2.6 },
    { x: 4.2, z: 8.2, boostVy: 9.8, boostVx: -2.0, boostVz: -2.6 },
    { x: -11.5, z: -22.5, boostVy: 10.8, boostVz: 2.4 },
    { x: 11.5, z: -22.5, boostVy: 10.8, boostVz: 2.4 },
  ],
  destructibleCrates: [
    { id: "nexus-c1", x: -3.4, z: 5.2, w: 1.0, d: 1.0, h: 1.15 },
    { id: "nexus-c2", x: 3.4, z: 5.2, w: 1.0, d: 1.0, h: 1.15 },
    { id: "nexus-c3", x: -7.8, z: 3.8, w: 1.0, d: 1.0, h: 1.15 },
    { id: "nexus-c4", x: 7.8, z: 3.8, w: 1.0, d: 1.0, h: 1.15 },
    { id: "nexus-c5", x: -16, z: -10, w: 1.15, d: 1.15, h: 1.2 },
    { id: "nexus-c6", x: 16, z: -10, w: 1.15, d: 1.15, h: 1.2 },
  ],
  cryoBarrels: [
    { id: "nexus-cryo-1", x: -5.2, z: 3.2 },
    { id: "nexus-cryo-2", x: 5.2, z: 3.2 },
    { id: "nexus-cryo-3", x: -3.8, z: -0.4 },
    { id: "nexus-cryo-4", x: 14, z: -24 },
  ],
  holoCovers: [
    { id: "nexus-holo-1", switchX: 0, switchZ: 6.6, x: 0, z: 2.6, w: 3.2, d: 0.38, h: 2.5 },
    { id: "nexus-holo-2", switchX: 0, switchZ: -25, x: 0, z: -23, w: 3.8, d: 0.38, h: 2.5 },
  ],
  teleporters: [
    { id: "nexus-tp-L", x: -13.4, z: 9.2, targetX: 9.8, targetZ: 1.4, targetY: 2.8 },
    { id: "nexus-tp-R", x: 13.4, z: 9.2, targetX: -9.8, targetZ: 1.4, targetY: 2.8 },
    { id: "nexus-tp-NW", x: -26, z: -32, targetX: 22, targetZ: -18, targetY: 2.8 },
    { id: "nexus-tp-NE", x: 26, z: -32, targetX: -22, targetZ: -18, targetY: 2.8 },
  ],
  spawnZones: [
    { x: -14.5, y: 3.6, z: -7.8 }, { x: -4.2, y: 3.2, z: -6.2 },
    { x: 4.2, y: 3.3, z: -6.2 }, { x: 14.5, y: 3.6, z: -7.8 },
  ],
  sniperVantageZones: [
    { x: -9.8, y: 2.8, z: 1.4 }, { x: 9.8, y: 2.8, z: 1.4 },
    { x: 0, y: 3.2, z: -18 }, { x: 0, y: 3.0, z: -39 },
  ],
};
