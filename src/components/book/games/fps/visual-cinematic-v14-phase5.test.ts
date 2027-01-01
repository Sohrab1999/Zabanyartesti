/**
 * visual-cinematic-v14-phase5.test.ts — تست‌های واحد فاز ۵ (`FPS v14 · Item 9 & 10`):
 * - شیدر `Volumetric God Rays`: `Fresnel Edge Fade`، `Noise Dither`، `AdditiveBlending`، `depthWrite: false` و همگامی با موج‌ها
 * - فانوس‌های ایمنی ریل و پای آبشار با `emissiveIntensity` بالای آستانهٔ Bloom (`1.05`) و `toneMapped: false`
 * - زنجیرهٔ `EffectComposer` رسمی `three/addons/postprocessing/*` شامل `RenderPass`، `GTAOPass`، `UnrealBloomPass` نیم‌رزولوشن و `OutputPass`
 * - بای‌پس کامل در `low`، `Software WebGL` و `Tier 2+`
 * - رعایت سقف سخت‌گیرانهٔ `<= 200` خط برای تمام فایل‌های فاز ۵.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MAPS } from "./maps";
import {
  ALPINE_GOD_RAY_SPOTS,
  computeGodRayViewFactor,
  createGodRayMaterial,
  resolveGodRaysSunDirection,
  resolveGodRaysWaveScale,
} from "./scene/god-rays-shader";
import {
  POST_FX_DEFAULTS,
  resolvePostFxFlags,
} from "./scene/post-fx-config";
import { resolveArenaLanternPlacements } from "./scene/arena-hdr-lanterns";

const PHASE5_FILES = [
  "src/components/book/games/fps/scene/god-rays-shader.ts",
  "src/components/book/games/fps/scene/volumetric-god-rays.tsx",
  "src/components/book/games/fps/scene/arena-hdr-lanterns.tsx",
  "src/components/book/games/fps/scene/post-fx-config.ts",
  "src/components/book/games/fps/scene/post-fx-pipeline.tsx",
  "src/components/book/games/fps/scene/sector-guiding-beacons.tsx",
  "src/components/book/games/fps/scene/fps-viewport-3d.tsx",
  "src/components/book/games/fps/scene/input.tsx",
  "src/components/book/games/fps/visual-cinematic-v14-phase5.test.ts",
];

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("FPS v14 Phase 5 — Volumetric God Rays, Selective Bloom & EffectComposer", () => {
  it("1. builds volumetric god-ray shader with Fresnel fade, noise dither, additive blending & wave scaling", () => {
    const mat = createGodRayMaterial(MAPS.range.sunColor);
    assert.strictEqual(mat.transparent, true);
    assert.strictEqual(mat.depthWrite, false);
    assert.strictEqual(mat.blending, THREE.AdditiveBlending);
    assert.strictEqual(mat.side, THREE.DoubleSide);
    assert.match(mat.fragmentShader, /pow\(abs\(dot\(normalize\(vWorldNormal\), viewDir\)\), 1\.65\)/);
    assert.match(mat.fragmentShader, /ditherHash/);
    assert.ok(ALPINE_GOD_RAY_SPOTS.length >= 4);

    const sunDir = resolveGodRaysSunDirection(MAPS.range);
    assert.ok(Math.abs(sunDir.length() - 1) < 1e-6);
    assert.ok(computeGodRayViewFactor(sunDir, sunDir) > computeGodRayViewFactor(sunDir.clone().negate(), sunDir));
    assert.ok(resolveGodRaysWaveScale(5) > resolveGodRaysWaveScale(2));
    assert.ok(resolveGodRaysWaveScale(8) < resolveGodRaysWaveScale(2));
    mat.dispose();
  });

  it("2. places HDR lanterns along alpine rail corridor and waterfall rocks above the Bloom threshold", () => {
    const rangeLanterns = resolveArenaLanternPlacements(MAPS.range);
    const cyberLanterns = resolveArenaLanternPlacements(MAPS.cyber);
    assert.ok(rangeLanterns.length >= 8);
    assert.ok(cyberLanterns.length >= 4);

    for (const l of [...rangeLanterns, ...cyberLanterns]) {
      assert.ok(l.intensity >= 1.2 && l.intensity <= 2.2, `Lantern intensity (${l.intensity}) must sit in HDR selective bloom range [1.2..2.2]`);
      assert.ok(l.intensity > POST_FX_DEFAULTS.bloomThreshold);
    }

    const lanternCode = readRepoFile("src/components/book/games/fps/scene/arena-hdr-lanterns.tsx");
    assert.match(lanternCode, /toneMapped:\s*false/);
  });

  it("3. configures selective half-res EffectComposer pipeline with official three/addons/* imports and clean bypass", () => {
    assert.ok(POST_FX_DEFAULTS.bloomThreshold >= 1.0);
    assert.strictEqual(POST_FX_DEFAULTS.bloomResolutionScale, 0.5);

    const t0 = resolvePostFxFlags("high", false, 0);
    const t1 = resolvePostFxFlags("high", false, 1);
    const t2 = resolvePostFxFlags("high", false, 2);
    const low = resolvePostFxFlags("low", false, 0);
    const sw = resolvePostFxFlags("high", true, 0);

    assert.deepStrictEqual(t0, { useComposer: true, bloomEnabled: true, aoEnabled: true });
    assert.deepStrictEqual(t1, { useComposer: true, bloomEnabled: true, aoEnabled: false });
    assert.deepStrictEqual(t2, { useComposer: false, bloomEnabled: false, aoEnabled: false });
    assert.deepStrictEqual(low, { useComposer: false, bloomEnabled: false, aoEnabled: false });
    assert.deepStrictEqual(sw, { useComposer: false, bloomEnabled: false, aoEnabled: false });

    const cfgCode = readRepoFile("src/components/book/games/fps/scene/post-fx-config.ts");
    assert.match(cfgCode, /from "three\/addons\/postprocessing\/EffectComposer\.js"/);
    assert.match(cfgCode, /from "three\/addons\/postprocessing\/RenderPass\.js"/);
    assert.match(cfgCode, /from "three\/addons\/postprocessing\/UnrealBloomPass\.js"/);
    assert.match(cfgCode, /from "three\/addons\/postprocessing\/OutputPass\.js"/);
    assert.match(cfgCode, /THREE\.HalfFloatType/);

    // تأیید ترتیب دقیق پاس‌ها: RenderPass -> GTAOPass -> UnrealBloomPass -> OutputPass
    const rIdx = cfgCode.indexOf("composer.addPass(renderPass)");
    const gIdx = cfgCode.indexOf("composer.addPass(gtaoPass)");
    const bIdx = cfgCode.indexOf("composer.addPass(bloomPass)");
    const oIdx = cfgCode.indexOf("composer.addPass(outputPass)");
    assert.ok(rIdx > 0 && rIdx < gIdx && gIdx < bIdx && bIdx < oIdx);
  });

  it("4. wires all Phase 5 components into scene and enforces strict <= 200-line ceiling", () => {
    assert.match(readRepoFile("src/components/book/games/fps/scene/fps-viewport-3d.tsx"), /<PostFxPipeline\b/);
    assert.match(readRepoFile("src/components/book/games/fps/scene/input.tsx"), /<VolumetricGodRays\b/);
    assert.match(readRepoFile("src/components/book/games/fps/scene/sector-guiding-beacons.tsx"), /<ArenaHdrLanterns\b/);

    for (const rel of PHASE5_FILES) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
