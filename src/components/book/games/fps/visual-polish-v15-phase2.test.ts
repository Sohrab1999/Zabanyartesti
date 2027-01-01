/**
 * visual-polish-v15-phase2.test.ts — تست‌های واحد فاز ۲ (`FPS v15`):
 * - رنگ و شدت HDR سرلوله و `BulletTracer` بالای آستانهٔ `1.05` `UnrealBloomPass` + افت نمایی `PointLight`
 * - وزن حرکت سلاح (`Sprint Bob`، `Slide Tilt`، `Landing Dip`) بدون تخصیص حافظه
 * - استخر چرخشی ثابت ۲۰تایی `ImpactDecals` (`Ring Buffer`، `1 Draw Call`، صفر GC) و بافت دودهٔ `SRGBColorSpace`
 * - رعایت سقف سخت‌گیرانهٔ `<= 200` خط برای تمام فایل‌های فاز ۲.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { POST_FX_DEFAULTS } from "./scene/post-fx-config";
import {
  MUZZLE_HDR_BOOST,
  TRACER_HDR_BOOST,
  applyHdrColorTint,
  computeMuzzlePointLightIntensity,
  computeWeaponMotionOffsets,
} from "./scene/muzzle-flash-hdr";
import {
  IMPACT_DECAL_CAPACITY,
  buildImpactScorchTexture,
  createImpactDecalRingState,
  spawnImpactDecalRingBuffer,
} from "./scene/impact-decals";

const PHASE2_FILES = [
  "src/components/book/games/fps/scene/muzzle-flash-hdr.tsx",
  "src/components/book/games/fps/scene/impact-decals.tsx",
  "src/components/book/games/fps/scene/viewmodel.tsx",
  "src/components/book/games/fps/scene/world-burst.tsx",
  "src/components/book/games/fps/scene/input.tsx",
  "src/components/book/games/fps/visual-polish-v15-phase2.test.ts",
];

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("FPS v15 Phase 2 — HDR Muzzle Flash, Gunfeel Motion & Impact Decal Ring Buffer", () => {
  it("1. boosts muzzle flash & tracer tints above Bloom threshold and decays muzzle PointLight cleanly", () => {
    assert.ok(MUZZLE_HDR_BOOST > POST_FX_DEFAULTS.bloomThreshold);
    assert.ok(TRACER_HDR_BOOST > POST_FX_DEFAULTS.bloomThreshold);

    const c = new THREE.Color();
    applyHdrColorTint(c, "#ff9d2e", MUZZLE_HDR_BOOST);
    assert.ok(c.r > 1.2, `Expected HDR red channel > 1.2 (got ${c.r})`);

    const peak = computeMuzzlePointLightIntensity(1.0);
    const mid = computeMuzzlePointLightIntensity(0.5);
    assert.ok(peak > mid && mid > 0);
    assert.strictEqual(computeMuzzlePointLightIntensity(0.02), 0);
  });

  it("2. computes Sprint Bob, Slide Tilt, and Landing Dip offsets deterministically", () => {
    const walk = computeWeaponMotionOffsets(1.2, 0.9, false, false, 0, 0, 0);
    const sprint = computeWeaponMotionOffsets(1.2, 1.2, false, false, 0, 0, 0);
    const slide = computeWeaponMotionOffsets(1.2, 1.0, false, true, 0.35, 0, 0);
    const ads = computeWeaponMotionOffsets(1.2, 1.2, true, true, 0, 0, 0);

    assert.ok(Math.abs(sprint.bobX) > Math.abs(walk.bobX));
    assert.ok(slide.slideRollZ > 0 && slide.landDipY < 0);
    assert.strictEqual(ads.slideRollZ, 0, "ADS scoping should cancel slide roll for clean sight picture");
  });

  it("3. maintains fixed 20-slot ImpactDecals Ring Buffer and SRGB scorch texture", () => {
    const tex = buildImpactScorchTexture();
    assert.strictEqual(tex.colorSpace, THREE.SRGBColorSpace);

    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial();
    const mesh = new THREE.InstancedMesh(geo, mat, IMPACT_DECAL_CAPACITY);
    const state = createImpactDecalRingState();

    let lastSlot = -1;
    for (let i = 0; i < IMPACT_DECAL_CAPACITY + 5; i++) {
      lastSlot = spawnImpactDecalRingBuffer(mesh, state, [0, 1.7, 5], [i * 0.2, 1.4, -10]);
    }
    assert.strictEqual(state.count, IMPACT_DECAL_CAPACITY);
    assert.strictEqual(mesh.count, IMPACT_DECAL_CAPACITY);
    assert.strictEqual(lastSlot, 4, "Ring buffer must wrap cleanly modulo 20");
    geo.dispose();
    mat.dispose();
  });

  it("4. wires HDR sparks, tracer, decals, and enforces strict <= 200-line ceiling", () => {
    assert.match(readRepoFile("src/components/book/games/fps/scene/world-burst.tsx"), /toneMapped=\{false\}/);
    assert.match(readRepoFile("src/components/book/games/fps/scene/viewmodel.tsx"), /computeMuzzlePointLightIntensity/);
    assert.match(readRepoFile("src/components/book/games/fps/scene/input.tsx"), /<ImpactDecals\b/);

    for (const rel of PHASE2_FILES) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
