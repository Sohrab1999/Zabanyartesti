/**
 * visual-cinematic-v14-phase3.test.ts — تست‌های واحد و ممیزی معماری `FPS v14` (فاز ۳: PCSS Soft Shadows و AO دولایه)
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MAPS } from "./maps";
import {
  DEFAULT_SHADOW_MAP_SIZE,
  PCSS_SHADOW_MAP_SIZE,
  buildPcssShadowChunk,
  installPcssShadowPatch,
  isPcssShadowPatchActive,
  resolveShadowConfig,
  restoreDefaultShadowChunk,
} from "./scene/pcss-shadow-patch";
import {
  bakeGroundContactVertexAo,
  bakeMountainCreviceVertexAo,
  createAoShadedUnitBoxGeometry,
} from "./scene/vertex-ao-utils";
import { SUBTLE_GTAO_DEFAULTS, resolveGtaoPassSettings } from "./scene/ao-pass-config";
import { buildMountainRingGeometry, buildNaturalBoulderGeometry } from "./scene/horizon-geometry";
import { resolveHorizonPalette } from "./scene/world-static-logic";

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("FPS v14 Phase 3 — PCSS Soft Shadows & Dual-Layer Ambient Occlusion", () => {
  it("1. patches THREE.ShaderChunk.shadowmap_pars_fragment with WebGL2 sampler2DShadow-safe 2-stage PCSS and restores cleanly", () => {
    const highCfg = resolveShadowConfig("high", false);
    assert.strictEqual(highCfg.mapSize, PCSS_SHADOW_MAP_SIZE);
    assert.strictEqual(highCfg.pcssActive, true);
    assert.strictEqual(resolveShadowConfig("low", false).mapSize, DEFAULT_SHADOW_MAP_SIZE);
    assert.strictEqual(resolveShadowConfig("low", false).pcssActive, false);
    assert.strictEqual(resolveShadowConfig("high", true).enabled, false);
    assert.strictEqual(resolveShadowConfig("high", true).pcssActive, false);

    const orig = THREE.ShaderChunk.shadowmap_pars_fragment;
    const patched = buildPcssShadowChunk(orig);
    assert.notStrictEqual(patched, orig);
    assert.match(patched, /vogelDiskSample\( i, 8, phi \)/);
    assert.match(patched, /vogelDiskSample\( i, 16, phi \+ 0\.618 \)/);
    assert.match(patched, /sampler2DShadow/);
    const pcfBlock = patched.slice(
      patched.indexOf("float getShadow( sampler2DShadow shadowMap"),
      patched.indexOf("#elif defined( SHADOWMAP_TYPE_VSM )"),
    );
    assert.ok(pcfBlock.length > 200);
    assert.doesNotMatch(pcfBlock, /texture2D\( shadowMap,/);

    assert.strictEqual(installPcssShadowPatch(true), true);
    assert.strictEqual(isPcssShadowPatchActive(), true);
    restoreDefaultShadowChunk();
    assert.strictEqual(isPcssShadowPatchActive(), false);
  });

  it("2. bakes idempotent contact & crevice Vertex AO darkening bases while keeping peaks bright", () => {
    const boulder = buildNaturalBoulderGeometry().clone();
    bakeGroundContactVertexAo(boulder);
    const col = boulder.getAttribute("color") as THREE.BufferAttribute;
    const pos = boulder.getAttribute("position") as THREE.BufferAttribute;
    let lowestY = Infinity;
    let highestY = -Infinity;
    let lowAo = 1;
    let highAo = 0;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const ao = col.getX(i);
      if (y < lowestY) { lowestY = y; lowAo = ao; }
      if (y > highestY) { highestY = y; highAo = ao; }
    }
    assert.ok(lowAo < highAo, `boulder base AO (${lowAo}) must be darker than peak (${highAo})`);

    // Idempotence guard prevents double-darkening
    bakeGroundContactVertexAo(boulder);
    assert.strictEqual(col.getX(0), boulder.getAttribute("color").getX(0));

    const mtn = buildMountainRingGeometry(MAPS.range, resolveHorizonPalette(MAPS.range)).clone();
    bakeMountainCreviceVertexAo(mtn);
    assert.strictEqual(mtn.userData.v14AoBaked, true);

    const box = createAoShadedUnitBoxGeometry(0.78);
    assert.ok(box.getAttribute("color").count === box.getAttribute("position").count);
    boulder.dispose();
    mtn.dispose();
    box.dispose();
  });

  it("3. configures subtle half-resolution GTAOPass defaults ready for Phase 5 EffectComposer", () => {
    assert.strictEqual(SUBTLE_GTAO_DEFAULTS.resolutionScale, 0.5);
    assert.ok(SUBTLE_GTAO_DEFAULTS.blendIntensity >= 0.32 && SUBTLE_GTAO_DEFAULTS.blendIntensity <= 0.42);
    const on = resolveGtaoPassSettings(true, 1280, 720);
    assert.deepEqual(on, { enabled: true, width: 640, height: 360, blendIntensity: 0.36 });
    const off = resolveGtaoPassSettings(false, 1280, 720);
    assert.strictEqual(off.enabled, false);
  });

  it("4. wires PCSS and Vertex AO into scene components and enforces strict <= 200-line ceiling", () => {
    const envCode = readRepoFile("src/components/book/games/fps/scene/world-env.tsx");
    assert.match(envCode, /installPcssShadowPatch/);
    const horizonCode = readRepoFile("src/components/book/games/fps/scene/world-horizon.tsx");
    assert.match(horizonCode, /bakeMountainCreviceVertexAo/);
    assert.match(horizonCode, /bakeGroundContactVertexAo/);

    const phase3Files = [
      "src/components/book/games/fps/scene/pcss-shadow-patch.ts",
      "src/components/book/games/fps/scene/vertex-ao-utils.ts",
      "src/components/book/games/fps/scene/ao-pass-config.ts",
      "src/components/book/games/fps/scene/triplanar-rock-shader.ts",
      "src/components/book/games/fps/scene/world-env.tsx",
      "src/components/book/games/fps/scene/world-horizon.tsx",
      "src/components/book/games/fps/scene/input.tsx",
      "src/components/book/games/fps/visual-cinematic-v14-phase3.test.ts",
    ];
    for (const rel of phase3Files) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
