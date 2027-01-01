/**
 * visual-cinematic-v14-phase1.test.ts — تست‌های واحد و ممیزی معماری `FPS v14` (فاز ۱: Triplanar + Displacement + Height Fog)
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MAPS } from "./maps";
import { VALID_MAPS } from "./prefs-storage";
import {
  ROCK_MAP_SIZE,
  buildRockPbrMaps,
  sampleSeamlessRockHeight,
} from "./scene/rock-pbr-maps";
import {
  evaluateHeightFogAmount,
  injectHeightFogIntoShader,
  resolveBiomeHeightFog,
} from "./scene/height-fog-shader";
import {
  createTriplanarRockMaterial,
  patchTriplanarRockShader,
  resolveTriplanarRockOptions,
} from "./scene/triplanar-rock-shader";

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

function makeMockShader(): THREE.WebGLProgramParametersWithUniforms {
  return {
    uniforms: {},
    vertexShader: THREE.ShaderLib.standard.vertexShader,
    fragmentShader: THREE.ShaderLib.standard.fragmentShader,
  } as THREE.WebGLProgramParametersWithUniforms;
}

describe("FPS v14 Phase 1 — Seamless Rock Maps, Triplanar Displacement & Height Fog", () => {
  it("1. generates seamless procedural rock height/normal (NoColorSpace) and detail albedo (SRGBColorSpace) maps", () => {
    const bundleA = buildRockPbrMaps();
    const bundleB = buildRockPbrMaps();
    assert.strictEqual(bundleA, bundleB, "rock map bundle must be cached singleton");
    assert.strictEqual(bundleA.heightMap.colorSpace, THREE.NoColorSpace);
    assert.strictEqual(bundleA.normalMap.colorSpace, THREE.NoColorSpace);
    assert.strictEqual(bundleA.detailAlbedoMap.colorSpace, THREE.SRGBColorSpace);
    assert.strictEqual(bundleA.heightMap.image.width, ROCK_MAP_SIZE);
    assert.strictEqual(bundleA.normalMap.wrapS, THREE.RepeatWrapping);
    assert.strictEqual(bundleA.normalMap.wrapT, THREE.RepeatWrapping);

    // Seamless periodic boundary check (u=0 matches u=1, v=0 matches v=1)
    assert.ok(Math.abs(sampleSeamlessRockHeight(0, 0.37) - sampleSeamlessRockHeight(1, 0.37)) < 1e-6);
    assert.ok(Math.abs(sampleSeamlessRockHeight(0.42, 0) - sampleSeamlessRockHeight(0.42, 1)) < 1e-6);
  });

  it("2. evaluates exponential height fog accurately: valleys are thicker than mountain peaks", () => {
    for (const id of VALID_MAPS) {
      const cfg = resolveBiomeHeightFog(MAPS[id], "high");
      assert.strictEqual(cfg.enabled, true);
      assert.strictEqual(cfg.color, MAPS[id].fogColor);

      const valleyFog = evaluateHeightFogAmount(0.2, 65, cfg);
      const midFog = evaluateHeightFogAmount(10, 65, cfg);
      const peakFog = evaluateHeightFogAmount(26, 65, cfg);
      assert.ok(valleyFog > midFog && midFog > peakFog, `${id} height fog must thin out sharply with altitude`);
      assert.ok(valleyFog > 0.35 && peakFog < 0.25, `${id} valley=${valleyFog.toFixed(2)} peak=${peakFog.toFixed(2)}`);

      const lowCfg = resolveBiomeHeightFog(MAPS[id], "low");
      assert.strictEqual(lowCfg.enabled, false, "low quality skips custom height fog shader patch");
    }

    const shader = makeMockShader();
    injectHeightFogIntoShader(shader, resolveBiomeHeightFog(MAPS.range, "high"));
    assert.ok(shader.uniforms.uHeightFogDensity && shader.uniforms.uHeightFogFalloff && shader.uniforms.uHeightFogBaseY);
    assert.match(shader.vertexShader, /varying vec3 vHeightFogWorldPos;/);
    assert.match(shader.fragmentShader, /exp\( -uHeightFogDensity \* exp\( -uHeightFogFalloff/);
  });

  it("3. patches Triplanar (pow 4 blend), vertex displacement, tangent-axis normals, and height fog cleanly in one hook", () => {
    const highMtn = resolveTriplanarRockOptions("high", false, true, resolveBiomeHeightFog(MAPS.range, "high"));
    assert.ok(highMtn.displacementStrength > 0.5 && highMtn.useDualScale && highMtn.heightFog);

    const lowMtn = resolveTriplanarRockOptions("low", false, true);
    assert.strictEqual(lowMtn.displacementStrength, 0);
    assert.strictEqual(lowMtn.useDualScale, false);

    const swMtn = resolveTriplanarRockOptions("high", true, true);
    assert.strictEqual(swMtn.displacementStrength, 0);
    assert.strictEqual(swMtn.useDualScale, false);

    const shader = makeMockShader();
    patchTriplanarRockShader(shader, buildRockPbrMaps(), highMtn);
    assert.match(shader.vertexShader, /uDispStrength > 0\.001/);
    assert.match(shader.vertexShader, /#ifdef USE_INSTANCING/);
    assert.match(shader.fragmentShader, /pow\( abs\( normalize\( vTriWorldNormal \) \), vec3\( 4\.0 \) \)/);
    assert.match(shader.fragmentShader, /vec3\( 0\.0, nx\.y, nx\.x \) \* nW\.x/);
    assert.match(shader.fragmentShader, /uHeightFogDensity/);

    const mat = createTriplanarRockMaterial({
      vertexColors: true, quality: "high", isSoftwareGl: false, isMountain: true,
      heightFog: resolveBiomeHeightFog(MAPS.range, "high"),
    });
    assert.ok(mat.customProgramCacheKey().startsWith("v14-trirock:m:2:"));
    mat.dispose();
  });

  it("4. wires triplanar rock & height fog into horizon/ground and respects strict <= 200-line ceiling", () => {
    const horizonCode = readRepoFile("src/components/book/games/fps/scene/world-horizon.tsx");
    assert.match(horizonCode, /createTriplanarRockMaterial/);
    assert.match(horizonCode, /resolveBiomeHeightFog/);

    const envCode = readRepoFile("src/components/book/games/fps/scene/world-env.tsx");
    assert.match(envCode, /applyHeightFogToMaterial/);

    const phase1Files = [
      "src/components/book/games/fps/scene/rock-pbr-maps.ts",
      "src/components/book/games/fps/scene/height-fog-shader.ts",
      "src/components/book/games/fps/scene/triplanar-rock-glsl.ts",
      "src/components/book/games/fps/scene/triplanar-rock-shader.ts",
      "src/components/book/games/fps/scene/world-horizon.tsx",
      "src/components/book/games/fps/scene/world-env.tsx",
      "src/components/book/games/fps/visual-cinematic-v14-phase1.test.ts",
    ];
    for (const rel of phase1Files) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
