/**
 * visual-cinematic-v14-phase4.test.ts — تست‌های واحد فاز ۴ (`FPS v14 · Item 6 & 7`):
 * - Flow Vector `DataTexture` (`NoColorSpace`, `RepeatWrapping`) و بافت‌های بی‌درز کف/موج
 * - شیدر `Dual-Phase Flow Advection` و موج مثلثی پیوسته بدون کشیدگی UV
 * - بافت پف شعاعی مه (`SRGBColorSpace`) و شیدر `Soft Depth Fade` با سقوط نرم به `Alpha Edge Fade`
 * - تبعیت کامل از `Quality` / `isSoftwareGl` / `GpuBudgetTier`
 * - رعایت بودجهٔ `train-arena-decor.tsx` و سقف سخت‌گیرانهٔ `<= 200` خط برای تمام فایل‌های فاز ۴.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MAPS } from "./maps";
import {
  buildWaterfallTextures,
  evaluateDualPhaseWeights,
  resolveWaterfallRenderOptions,
} from "./scene/waterfall-flow-map";
import {
  createPlungePoolMaterial,
  createWaterfallSheetMaterial,
} from "./scene/waterfall-shaders";
import {
  SOFT_PARTICLE_FRAGMENT,
  buildMistPuffTexture,
  createMistParticleMaterial,
} from "./scene/soft-particles-textures";

const PHASE4_FILES = [
  "src/components/book/games/fps/scene/waterfall-flow-map.ts",
  "src/components/book/games/fps/scene/waterfall-shaders.ts",
  "src/components/book/games/fps/scene/soft-particles-textures.ts",
  "src/components/book/games/fps/scene/soft-particles.tsx",
  "src/components/book/games/fps/scene/waterfall-landmark.tsx",
  "src/components/book/games/fps/scene/train-arena-decor.tsx",
  "src/components/book/games/fps/visual-cinematic-v14-phase4.test.ts",
];

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("FPS v14 Phase 4 — Flow-Map Waterfall & Soft Mist Particles", () => {
  it("1. builds cached procedural Flow Map & Foam DataTextures with exact color space and wrapping", () => {
    const a = buildWaterfallTextures();
    const b = buildWaterfallTextures();
    assert.strictEqual(a, b, "Waterfall texture bundle must be cached");

    assert.strictEqual(a.flowMap.colorSpace, THREE.NoColorSpace);
    assert.strictEqual(a.foamRippleMap.colorSpace, THREE.NoColorSpace);
    assert.strictEqual(a.poolRippleMap.colorSpace, THREE.NoColorSpace);
    assert.strictEqual(a.flowMap.wrapS, THREE.RepeatWrapping);
    assert.strictEqual(a.flowMap.wrapT, THREE.RepeatWrapping);
    assert.strictEqual(a.foamRippleMap.wrapS, THREE.RepeatWrapping);

    // اطمینان از اینکه بردار غالب جریان رو به پایین است (G < 128)
    const data = a.flowMap.image.data as Uint8Array;
    let avgVy = 0;
    const pixels = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      avgVy += (data[i + 1]! / 255) * 2 - 1;
    }
    avgVy /= pixels;
    assert.ok(avgVy < -0.5, `Expected dominant downward flow vector (avgVy=${avgVy.toFixed(2)})`);
  });

  it("2. enforces continuous Dual-Phase Flow Advection math and GLSL shader contracts", () => {
    for (let i = 0; i <= 20; i++) {
      const w = evaluateDualPhaseWeights(i * 0.17);
      assert.ok(w.blend >= 0 && w.blend <= 1);
      assert.ok(Math.abs(w.weightSum - 1) < 1e-9);
      const diff = Math.abs(w.phase0 - w.phase1);
      assert.ok(Math.abs(diff - 0.5) < 1e-9, `Dual-phase shift must stay 0.5 (got ${diff})`);
    }

    const rangeSpec = MAPS.range;
    const textures = buildWaterfallTextures();
    const highOpts = resolveWaterfallRenderOptions("high", false, 0);
    const sheetMat = createWaterfallSheetMaterial(textures, highOpts, rangeSpec);
    const poolMat = createPlungePoolMaterial(textures, highOpts, rangeSpec);

    assert.match(sheetMat.fragmentShader, /abs\(p0 \* 2\.0 - 1\.0\)/);
    assert.match(sheetMat.fragmentShader, /crestFoam/);
    assert.match(sheetMat.fragmentShader, /impactFoam/);
    assert.match(poolMat.fragmentShader, /skyRefl/);
    assert.strictEqual(sheetMat.depthWrite, false);
    assert.strictEqual(poolMat.depthWrite, false);
    sheetMat.dispose();
    poolMat.dispose();
  });

  it("3. degrades waterfall & mist cleanly under low quality, Software WebGL, and GPU Tier 2+", () => {
    const t0 = resolveWaterfallRenderOptions("high", false, 0);
    const t1 = resolveWaterfallRenderOptions("high", false, 1);
    const t2 = resolveWaterfallRenderOptions("high", false, 2);
    const low = resolveWaterfallRenderOptions("low", false, 0);
    const sw = resolveWaterfallRenderOptions("high", true, 0);

    assert.strictEqual(t0.dualPhase, true);
    assert.strictEqual(t0.softDepthFade, true);
    assert.ok(t0.mistCount > t1.mistCount && t1.mistCount > t2.mistCount);
    assert.strictEqual(t2.dualPhase, false);
    assert.strictEqual(t2.softDepthFade, false);
    assert.strictEqual(low.dualPhase, false);
    assert.strictEqual(low.softDepthFade, false);
    assert.strictEqual(sw.dualPhase, false);
    assert.strictEqual(sw.softDepthFade, false);
  });

  it("4. builds radial mist puff texture with zero corner alpha and Soft Depth Fade fallback shader", () => {
    const puff = buildMistPuffTexture();
    assert.strictEqual(puff.colorSpace, THREE.SRGBColorSpace);
    const bytes = puff.image.data as Uint8Array;
    assert.strictEqual(bytes[3], 0, "Top-left puff corner alpha must be 0 to avoid square edges");
    assert.strictEqual(bytes[bytes.length - 1], 0, "Bottom-right puff corner alpha must be 0");

    const mat = createMistParticleMaterial({ mistColor: "#dce8f5" });
    assert.strictEqual(mat.transparent, true);
    assert.strictEqual(mat.depthWrite, false);
    assert.strictEqual(mat.uniforms.uHasDepthTex.value, 0.0);
    assert.match(SOFT_PARTICLE_FRAGMENT, /smoothstep\(0\.0, uSoftness, sceneDepth - vFragDepth\)/);
    assert.match(SOFT_PARTICLE_FRAGMENT, /smoothstep\(0\.0, uSoftness, vWorldY - uFloorY\)/);
    mat.dispose();
  });

  it("5. wires WaterfallLandmark without exceeding train-arena budgets or 200-line ceiling", () => {
    const trainCode = readRepoFile("src/components/book/games/fps/scene/train-arena-decor.tsx");
    assert.match(trainCode, /<WaterfallLandmark\b/);

    for (const rel of PHASE4_FILES) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
