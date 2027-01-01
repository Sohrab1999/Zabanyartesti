/**
 * procedural-env-v13-phase5.test.ts — تست‌های واحد و معماری فاز ۵ نقشه راه `FPS v13`:
 * 1) تولیدگر رویه‌ای با بذر قطعی (`Seeded Deterministic Props`) برای هر ۸ نقشه در محیط `-90..90m`
 *    با صفر تداخل با محدودهٔ قابل‌بازی هر Mega-Arena و کنترل زندهٔ `perfDecorDensity`
 * 2) افق و زمین گسترش‌یافته (`Ground 240×240` با تکرار بافت تنظیم‌شده `44/52`، `SkyDome 142m`، کوهستان `82..135m`)
 * 3) حس حرکت زنده در قطار آلپ (اسکرول UV بالاست/ریل، جابه‌جایی چرخه‌ای تراورس‌ها و رانش ابرها بدون `castShadow`)
 * 4) سقف سخت‌گیرانهٔ `<= 200` خط برای تمام فایل‌های ایجاد و ویرایش‌شدهٔ فاز ۵
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { LAYOUTS } from "./layouts";
import { BASE_Z } from "./physics";
import type { MapId } from "./types";
import {
  MOUNTAIN_RING_INNER_RADIUS,
  MOUNTAIN_RING_OUTER_RADIUS,
} from "./scene/horizon-geometry";
import {
  GROUND_PLANE_SIZE,
  GROUND_REPEAT_MEADOW,
  GROUND_REPEAT_TILE,
  SKY_DOME_RADIUS,
} from "./scene/world-env";
import {
  PERIMETER_SAFE_MARGIN,
  PERIMETER_WORLD_EXTENT,
  applyPerimeterDensity,
  buildProceduralPerimeterPlan,
} from "./scene/procedural-perimeter";
import {
  TRAIN_SLEEPER_PITCH_M,
  buildTrainBallastTexture,
  buildTrainRailStreakTexture,
  computeCyclicSleeperOffset,
  stepCloudUvDrift,
  stepTrainUvScroll,
} from "./scene/train-motion-logic";

const ALL_MAPS: MapId[] = ["range", "arch", "snow", "dust", "cyber", "orbital", "citadel", "nexus"];

describe("FPS v13 Phase 5 — Seeded Procedural Perimeter, 135m Horizon & Living Train Motion", () => {
  it("1. generates deterministic seeded props across -90..90m for all 8 maps with zero arena intrusion", () => {
    const seeds = new Set<number>();
    for (const id of ALL_MAPS) {
      const layout = LAYOUTS[id];
      const runA = buildProceduralPerimeterPlan(id, layout, "high");
      const runB = buildProceduralPerimeterPlan(id, layout, "high");
      const lowRun = buildProceduralPerimeterPlan(id, layout, "low");

      assert.deepEqual(runA, runB, `${id}: seeded perimeter plan must be 100% deterministic`);
      seeds.add(runA.seed);

      const allHigh = [
        ...runA.trees, ...runA.rocks, ...runA.tufts,
        ...runA.poles, ...runA.pipes, ...runA.flowers,
      ];
      const allLow = [
        ...lowRun.trees, ...lowRun.rocks, ...lowRun.tufts,
        ...lowRun.poles, ...lowRun.pipes, ...lowRun.flowers,
      ];
      assert.ok(allHigh.length >= 60, `${id} should populate rich perimeter props (got ${allHigh.length})`);
      assert.ok(allLow.length < allHigh.length, `${id} low quality should thin perimeter count cleanly`);

      const b = layout.bounds!;
      const minX = b.minX - PERIMETER_SAFE_MARGIN;
      const maxX = b.maxX + PERIMETER_SAFE_MARGIN;
      const minZ = BASE_Z + b.minZ - PERIMETER_SAFE_MARGIN;
      const maxZ = BASE_Z + b.maxZ + PERIMETER_SAFE_MARGIN;

      for (const p of allHigh) {
        assert.ok(Math.abs(p.x) <= PERIMETER_WORLD_EXTENT && Math.abs(p.z) <= PERIMETER_WORLD_EXTENT);
        const insidePlayable = p.x >= minX && p.x <= maxX && p.z >= minZ && p.z <= maxZ;
        assert.equal(insidePlayable, false, `${id} prop (${p.x.toFixed(1)},${p.z.toFixed(1)}) intruded playable bounds`);
      }
    }
    assert.equal(seeds.size, ALL_MAPS.length, "each map must derive a unique deterministic seed");

    // Verify perfDecorDensity dynamically trims InstancedMesh counts without React re-renders
    const rangePlan = buildProceduralPerimeterPlan("range", LAYOUTS.range, "high");
    const box = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial();
    const refs = {
      treeTrunk: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.trees.length)),
      treeLow: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.trees.length)),
      treeTop: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.trees.length)),
      rock: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.rocks.length)),
      tuft: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.tufts.length)),
      poleMast: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.poles.length)),
      poleLamp: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.poles.length)),
      pipeBody: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.pipes.length)),
      pipeCollar: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.pipes.length * 2)),
      flower: new THREE.InstancedMesh(box, mat, Math.max(1, rangePlan.flowers.length)),
    };
    applyPerimeterDensity(refs, rangePlan, 0.5);
    assert.equal(refs.treeTrunk.count, Math.round(rangePlan.trees.length * 0.5));
    assert.equal(refs.pipeCollar.count, Math.round(rangePlan.pipes.length * 0.5) * 2);
  });

  it("2. enforces expanded 240x240 Ground with calibrated repeat, 142m SkyDome, and 82..135m Mountain Ring", () => {
    assert.equal(GROUND_PLANE_SIZE, 240);
    assert.ok(SKY_DOME_RADIUS >= 135, `SkyDome radius (${SKY_DOME_RADIUS}) must be >= 135m`);
    assert.equal(MOUNTAIN_RING_INNER_RADIUS, 82);
    assert.equal(MOUNTAIN_RING_OUTER_RADIUS, 135);
    assert.ok(GROUND_REPEAT_MEADOW >= 44 && GROUND_REPEAT_TILE >= 52);
  });

  it("3. drives lightweight Alpine Train UV scroll, cyclic 2m sleeper conveyor, and SkyDome cloud drift", () => {
    const ballast = buildTrainBallastTexture();
    const rail = buildTrainRailStreakTexture();
    assert.strictEqual(ballast, buildTrainBallastTexture(), "ballast texture should be cached");
    assert.strictEqual(rail, buildTrainRailStreakTexture(), "rail texture should be cached");
    assert.equal(ballast.wrapT, THREE.RepeatWrapping);
    assert.equal(ballast.colorSpace, THREE.SRGBColorSpace);

    const prevBallastY = ballast.offset.y;
    const prevRailY = rail.offset.y;
    const nextV = stepTrainUvScroll(ballast, rail, 0.05);
    assert.ok(nextV >= 0 && nextV < 1);
    assert.notEqual(ballast.offset.y, prevBallastY);
    assert.notEqual(rail.offset.y, prevRailY);

    const offA = computeCyclicSleeperOffset(0.1);
    const offB = computeCyclicSleeperOffset(0.1 + TRAIN_SLEEPER_PITCH_M / 14.0);
    assert.ok(offA >= 0 && offA < TRAIN_SLEEPER_PITCH_M);
    assert.ok(Math.abs(offA - offB) < 1e-6, "cyclic sleeper offset must wrap cleanly every 2.0m pitch");

    const skyTex = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    const driftRange = stepCloudUvDrift(skyTex, 0.1, true);
    const skyTex2 = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    const driftCalm = stepCloudUvDrift(skyTex2, 0.1, false);
    assert.ok(driftRange > driftCalm && driftCalm > 0);

    const perimeterCode = fs
      .readFileSync(path.join(process.cwd(), "src/components/book/games/fps/scene/procedural-perimeter-props.tsx"), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(perimeterCode, /\bcastShadow\b/, "procedural perimeter props must not cast dynamic shadows");
  });

  it("4. enforces the strict <= 200-line ceiling on every Phase 5 created and modified file", () => {
    const phase5Files = [
      "src/components/book/games/fps/scene/procedural-perimeter-themes.ts",
      "src/components/book/games/fps/scene/procedural-perimeter.ts",
      "src/components/book/games/fps/scene/procedural-perimeter-props.tsx",
      "src/components/book/games/fps/scene/train-motion-logic.ts",
      "src/components/book/games/fps/scene/horizon-geometry.ts",
      "src/components/book/games/fps/scene/world-horizon.tsx",
      "src/components/book/games/fps/scene/world-env.tsx",
      "src/components/book/games/fps/scene/train-arena-decor.tsx",
      "src/components/book/games/fps/scene/input.tsx",
      "src/components/book/games/fps/procedural-env-v13-phase5.test.ts",
    ];
    for (const rel of phase5Files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
