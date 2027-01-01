/**
 * mega-arenas-v13-phase3.test.ts — تست‌های واحد و معماری فاز ۳ نقشه راه `FPS v13`:
 * 1) تطابق دقیق ابعاد هر ۸ Mega-Arena با جدول فاز ۳ (مساحت >= 2,400 m²) و بخش‌بندی ۳ تا ۵ زون
 * 2) عمودیت ۲ تا ۳ طبقه (پل شیشه‌ای ۳.۴m در orbital، تراس ۳.۲m در citadel و هستهٔ ۳.۲m در nexus)
 * 3) حاشیهٔ امن حلقهٔ کوهستان ۳۶۰ درجه و صخره‌های افق بدون کوچک‌ترین تداخل با هر ۸ نقشه
 * 4) سقف سخت‌گیرانهٔ <= ۲۰۰ خط برای تمام فایل‌های ایجاد و ویرایش‌شدهٔ فاز ۳
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MAPS } from "./maps";
import { LAYOUTS, getMapLayout, isBoxWalkable } from "./layouts";
import type { MapId } from "./types";
import { BASE_Z } from "./physics";
import { MOUNTAIN_RING_CENTER_Z, MOUNTAIN_RING_INNER_RADIUS } from "./scene/horizon-geometry";
import { ROCK_SPOTS, TUFT_SPOTS } from "./scene/world-horizon";

const EXPECTED_MEGA_ARENA_DIMS: Record<MapId, { width: number; depth: number; minSectors: number; minMaxElev: number }> = {
  range: { width: 36, depth: 72, minSectors: 5, minMaxElev: 2.4 },
  arch: { width: 48, depth: 52, minSectors: 4, minMaxElev: 2.8 },
  snow: { width: 50, depth: 54, minSectors: 4, minMaxElev: 2.8 },
  dust: { width: 52, depth: 52, minSectors: 4, minMaxElev: 2.6 },
  cyber: { width: 54, depth: 56, minSectors: 3, minMaxElev: 3.0 },
  orbital: { width: 56, depth: 60, minSectors: 4, minMaxElev: 3.4 },
  citadel: { width: 64, depth: 64, minSectors: 4, minMaxElev: 3.2 },
  nexus: { width: 68, depth: 68, minSectors: 5, minMaxElev: 3.2 },
};

describe("FPS v13 Phase 3 — 8 Multi-Sector Mega-Arenas & Extended Horizon", () => {
  it("1. matches exact Phase 3 Mega-Arena dimensions, >= 2,400 m² area, named sectors & extended fog across all 8 maps", () => {
    for (const [id, expected] of Object.entries(EXPECTED_MEGA_ARENA_DIMS) as Array<
      [MapId, (typeof EXPECTED_MEGA_ARENA_DIMS)[MapId]]
    >) {
      const layout = getMapLayout(id);
      const spec = MAPS[id];
      assert.ok(layout.bounds, `${id} must define explicit Mega-Arena bounds`);

      const width = layout.bounds.maxX - layout.bounds.minX;
      const depth = layout.bounds.maxZ - layout.bounds.minZ;
      assert.strictEqual(width, expected.width, `${id} width should be ${expected.width}m`);
      assert.strictEqual(depth, expected.depth, `${id} depth should be ${expected.depth}m`);
      assert.ok(width * depth >= 2400, `${id} area (${width * depth}m²) must be >= 2,400m²`);
      assert.ok((layout.sectors?.length ?? 0) >= expected.minSectors, `${id} must have >= ${expected.minSectors} sectors`);
      assert.ok(spec.maxElevation >= expected.minMaxElev, `${id} maxElevation should be >= ${expected.minMaxElev}m`);
      assert.ok(spec.fogNear >= 36 && spec.fogFar >= 120, `${id} fog range must support long Mega-Arena sightlines`);
    }
  });

  it("2. delivers 2-to-3 level verticality, overhead bridges, flanking routes, and signature Mega-Arena landmarks", () => {
    for (const id of Object.keys(EXPECTED_MEGA_ARENA_DIMS) as MapId[]) {
      const layout = LAYOUTS[id];
      const overheadBridges = layout.boxes.filter((bx) => (bx.bottomY ?? 0) > 0 && isBoxWalkable(bx));
      assert.ok(overheadBridges.length >= 1, `${id} must have at least 1 overhead walkable bridge with open underpass`);
      assert.ok((layout.sniperVantageZones?.length ?? 0) >= 3, `${id} must provide >= 3 elevated sniper vantage zones`);
    }

    const orbitalWalkableHeights = LAYOUTS.orbital.boxes.filter(isBoxWalkable).map((b) => b.h);
    assert.ok(Math.max(...orbitalWalkableHeights) >= 3.4, "orbital must include 3.4m glass command bridge");
    assert.ok(orbitalWalkableHeights.includes(2.8), "orbital must preserve 2.8m mid command deck");

    const citadelMaxH = Math.max(...LAYOUTS.citadel.boxes.filter(isBoxWalkable).map((b) => b.h));
    assert.ok(citadelMaxH >= 3.2, "citadel must include 3.2m upper command terrace");

    const nexusMaxH = Math.max(...LAYOUTS.nexus.boxes.filter(isBoxWalkable).map((b) => b.h));
    assert.ok(nexusMaxH >= 3.2, "nexus must include 3.2m central energy core");
    assert.strictEqual(LAYOUTS.nexus.teleporters?.length, 4, "nexus must include 4 tactical teleporters");
  });

  it("3. keeps 360-degree mountain ring, horizon boulders, and tufts strictly outside all 8 Mega-Arena bounds", () => {
    for (const id of Object.keys(EXPECTED_MEGA_ARENA_DIMS) as MapId[]) {
      const b = LAYOUTS[id].bounds!;
      const worldMinZ = BASE_Z + b.minZ;
      const worldMaxZ = BASE_Z + b.maxZ;
      const corners: Array<[number, number]> = [
        [b.minX, worldMinZ],
        [b.maxX, worldMinZ],
        [b.minX, worldMaxZ],
        [b.maxX, worldMaxZ],
      ];
      for (const [cx, cz] of corners) {
        const distFromRingCenter = Math.hypot(cx, cz - MOUNTAIN_RING_CENTER_Z);
        assert.ok(
          distFromRingCenter + 12 < MOUNTAIN_RING_INNER_RADIUS,
          `${id} corner (${cx}, ${cz}) is too close to mountain ring (dist=${distFromRingCenter.toFixed(1)}m)`,
        );
      }
    }

    for (const [rx, rz] of ROCK_SPOTS) {
      assert.ok(Math.abs(rx) >= 38 || rz <= -64 || rz >= 18, `Rock (${rx},${rz}) must stay outside Mega-Arenas`);
    }
    for (const [tx, tz] of TUFT_SPOTS) {
      assert.ok(Math.abs(tx) >= 38 || tz <= -64 || tz >= 18, `Tuft (${tx},${tz}) must stay outside Mega-Arenas`);
    }
  });

  it("4. enforces the strict <= 200-line ceiling on every Phase 3 created and modified file", () => {
    const phase3Files = [
      "src/components/book/games/fps/layouts.ts",
      "src/components/book/games/fps/layouts-classic-north.ts",
      "src/components/book/games/fps/layouts-classic-south.ts",
      "src/components/book/games/fps/layouts-arenas.ts",
      "src/components/book/games/fps/layouts-nexus.ts",
      "src/components/book/games/fps/layouts-data.ts",
      "src/components/book/games/fps/maps.ts",
      "src/components/book/games/fps/scene/world-env.tsx",
      "src/components/book/games/fps/scene/horizon-geometry.ts",
      "src/components/book/games/fps/scene/world-horizon.tsx",
      "src/components/book/games/fps/scene/world-static-props.tsx",
      "src/components/book/games/fps/scene/train-arena-instancing.ts",
      "src/components/book/games/fps/scene/train-foliage-instancing.ts",
      "src/components/book/games/fps/scene/train-arena-decor.tsx",
      "src/components/book/games/fps/arenas-v7.test.ts",
      "src/components/book/games/fps/performance-v13-phase2.test.ts",
      "src/components/book/games/fps/mega-arenas-v13-phase3.test.ts",
    ];
    for (const rel of phase3Files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
