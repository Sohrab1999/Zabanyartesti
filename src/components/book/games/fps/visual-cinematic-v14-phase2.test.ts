/**
 * visual-cinematic-v14-phase2.test.ts — تست‌های واحد و ممیزی بودجهٔ `FPS v14` (فاز ۲: Instanced Foliage شاخه‌دار و باد)
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MAPS } from "./maps";
import { buildFoliageTextures } from "./scene/foliage-textures";
import {
  buildBranchingBroadleafTree,
  buildBranchingPineTree,
  buildGrassTuftGeometry,
} from "./scene/foliage-geometry-builder";
import { createWindFoliageMaterial, patchWindSwayShader } from "./scene/wind-sway-shader";
import { resolveBiomeHeightFog } from "./scene/height-fog-shader";
import {
  BROADLEAF_SPOTS,
  FLOWER_SPOTS,
  GRASS_SPOTS,
  PINE_SPOTS,
  applyTrainDecorDensity,
  computeFoliageTint,
  populateTrainFoliageInstances,
} from "./scene/train-foliage-instancing";

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

function hasCutoutAlpha(tex: THREE.DataTexture): boolean {
  const bytes = tex.image.data as Uint8Array;
  let zeroCount = 0;
  let solidCount = 0;
  for (let i = 3; i < bytes.length; i += 4) {
    if (bytes[i] === 0) zeroCount++;
    else if (bytes[i] === 255) solidCount++;
  }
  return zeroCount > 50 && solidCount > 50;
}

describe("FPS v14 Phase 2 — Branching Instanced Foliage, Grass Tufts & Wind Sway Shader", () => {
  it("1. generates cached SRGB alpha-cutout textures for pine needles, broadleaf clusters, and grass blades", () => {
    const bundle = buildFoliageTextures();
    assert.strictEqual(bundle, buildFoliageTextures());
    for (const tex of [bundle.pineNeedleMap, bundle.broadleafMap, bundle.grassBladeMap]) {
      assert.strictEqual(tex.colorSpace, THREE.SRGBColorSpace);
      assert.ok(hasCutoutAlpha(tex), "foliage atlas must contain both transparent and opaque pixels for alphaTest");
    }
  });

  it("2. merges real branching pine, multi-level broadleaf, and curved grass tuft geometries cleanly", () => {
    const pine = buildBranchingPineTree();
    const broad = buildBranchingBroadleafTree();
    const grass = buildGrassTuftGeometry();

    assert.ok(pine.woodGeo.getAttribute("position").count > 200, "pine wood includes trunk + tiered branches");
    assert.ok(pine.foliageGeo.getAttribute("position").count > 100, "pine canopy includes layered needle cards");
    assert.ok(broad.woodGeo.getAttribute("position").count > 250, "broadleaf wood includes multi-level forks");
    assert.ok(broad.foliageGeo.getAttribute("position").count > 100, "broadleaf canopy includes leaf cards");
    assert.ok(grass.grassGeo.getAttribute("position").count >= 3 * 3 * 2 * 3, "grass tuft has 3 subdivided curved planes");
  });

  it("3. injects height-weighted out-of-phase wind sway shader and alphaTest=0.45 without transparent sorting", () => {
    const handle = createWindFoliageMaterial({
      map: buildFoliageTextures().pineNeedleMap,
      alphaTest: 0.45,
      doubleSide: true,
      amplitude: 0.14,
      speed: 1.35,
      maxHeight: 5.9,
      heightFog: resolveBiomeHeightFog(MAPS.range, "high"),
      cacheTag: "pine",
    });
    assert.strictEqual(handle.material.alphaTest, 0.45);
    assert.strictEqual(handle.material.side, THREE.DoubleSide);
    assert.strictEqual(handle.material.transparent, false);

    const mockShader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    patchWindSwayShader(mockShader, handle.uniforms, resolveBiomeHeightFog(MAPS.range, "high"));
    assert.match(mockShader.vertexShader, /pow\( clamp\( position\.y \/ max\( uWindMaxH, 0\.1 \), 0\.0, 1\.0 \), 1\.6 \)/);
    assert.match(mockShader.vertexShader, /instanceMatrix\[3\]\.x/);
    assert.match(mockShader.fragmentShader, /uHeightFogDensity/);
    handle.material.dispose();
  });

  it("4. applies per-instance color tint variation, keeps GRASS_SPOTS outside playable deck, and obeys density scaling", () => {
    const cA = computeFoliageTint("#d8f0d8", 0, 11, new THREE.Color());
    const cB = computeFoliageTint("#d8f0d8", 5, 11, new THREE.Color());
    assert.ok(!cA.equals(cB), "distinct instances must receive subtle color variation");

    for (const [x] of GRASS_SPOTS) {
      assert.ok(Math.abs(x) >= 24.5, `grass tuft at x=${x} must stay outside playable train deck`);
    }

    const unitGeo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial();
    const refs = {
      pineTrunk: new THREE.InstancedMesh(unitGeo, mat, PINE_SPOTS.length),
      pineLow: new THREE.InstancedMesh(unitGeo, mat, PINE_SPOTS.length),
      broadTrunk: new THREE.InstancedMesh(unitGeo, mat, BROADLEAF_SPOTS.length),
      broadCrown: new THREE.InstancedMesh(unitGeo, mat, BROADLEAF_SPOTS.length),
      flower: new THREE.InstancedMesh(unitGeo, mat, FLOWER_SPOTS.length),
      grass: new THREE.InstancedMesh(unitGeo, mat, GRASS_SPOTS.length),
    };
    populateTrainFoliageInstances(refs, PINE_SPOTS.length, BROADLEAF_SPOTS.length, FLOWER_SPOTS.length, GRASS_SPOTS.length);
    assert.ok(refs.pineLow.instanceColor && refs.broadCrown.instanceColor && refs.grass.instanceColor);
    applyTrainDecorDensity(refs, PINE_SPOTS.length, BROADLEAF_SPOTS.length, FLOWER_SPOTS.length, 0.5, GRASS_SPOTS.length);
    assert.strictEqual(refs.grass.count, Math.round(GRASS_SPOTS.length * 0.5));
  });

  it("5. keeps train-arena-decor <= 14 InstancedMeshes, zero castShadow, and all Phase 2 files <= 200 lines", () => {
    const decorCode = readRepoFile("src/components/book/games/fps/scene/train-arena-decor.tsx").replace(/\/\*[\s\S]*?\*\//g, "");
    const instancedCount = (decorCode.match(/<instancedMesh\b/g) ?? []).length;
    assert.ok(instancedCount <= 14, `train-arena-decor InstancedMesh count=${instancedCount} > 14`);
    assert.doesNotMatch(decorCode, /\bcastShadow\b/);

    const phase2Files = [
      "src/components/book/games/fps/scene/foliage-textures.ts",
      "src/components/book/games/fps/scene/foliage-geometry-builder.ts",
      "src/components/book/games/fps/scene/wind-sway-shader.ts",
      "src/components/book/games/fps/scene/train-foliage-instancing.ts",
      "src/components/book/games/fps/scene/train-arena-decor.tsx",
      "src/components/book/games/fps/visual-cinematic-v14-phase2.test.ts",
    ];
    for (const rel of phase2Files) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
