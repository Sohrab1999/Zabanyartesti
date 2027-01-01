/**
 * visual-cinematic-v14.test.ts — تست‌های واحد و معماری `FPS v14` (فاز ۰: زیرساخت گرافیکی، `three/addons/*` و Color Pipeline)
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MAPS } from "./maps";
import { VALID_MAPS } from "./prefs-storage";
import { GL_HIGH, GL_LOW } from "./scene/fps-viewport-3d";
import {
  OUTDOOR_SKY_MAP_IDS,
  buildBiomeEnvironmentScene,
  resolveBiomeExposure,
  resolveSkyIblConfig,
} from "./scene/sky-ibl-logic";
import { computeBudgetForTier, createGpuBudgetState } from "./scene/gpu-budget-governor";

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("FPS v14 Phase 0 — Sky IBL, Color Pipeline, three/addons/* & GPU Governor Flags", () => {
  it("1. enforces explicit ACESFilmicToneMapping and SRGBColorSpace on GL_LOW and GL_HIGH", () => {
    assert.strictEqual(GL_LOW.toneMapping, THREE.ACESFilmicToneMapping);
    assert.strictEqual(GL_LOW.outputColorSpace, THREE.SRGBColorSpace);
    assert.strictEqual(GL_HIGH.toneMapping, THREE.ACESFilmicToneMapping);
    assert.strictEqual(GL_HIGH.outputColorSpace, THREE.SRGBColorSpace);
    assert.ok(GL_HIGH.toneMappingExposure >= 0.9 && GL_HIGH.toneMappingExposure <= 1.25);
  });

  it("2. builds Sky-based IBL (showSunDisc=0) for outdoor maps and tinted ColorEnvironment+RoomEnvironment for indoor/cyber maps", () => {
    for (const id of VALID_MAPS) {
      const spec = MAPS[id];
      const exposure = resolveBiomeExposure(id);
      assert.ok(exposure >= 0.9 && exposure <= 1.25, `${id} exposure (${exposure}) must stay calibrated`);

      const cfg = resolveSkyIblConfig(spec);
      const { envScene, cleanup } = buildBiomeEnvironmentScene(spec);
      if (OUTDOOR_SKY_MAP_IDS.has(id)) {
        assert.strictEqual(cfg.mode, "sky", `${id} must use Sky IBL mode`);
        const skyObj = envScene.getObjectByName("v14-sky-ibl") as THREE.Mesh & {
          isSky?: boolean;
          material: THREE.ShaderMaterial;
        };
        assert.ok(skyObj?.isSky, `${id} IBL scene must include official Sky addon`);
        assert.strictEqual(skyObj.material.uniforms["showSunDisc"]?.value, 0, `${id} must hide sun disc during PMREM bake`);
        assert.ok(envScene.getObjectByName("v14-ground-bounce"), `${id} must include ground bounce hemisphere`);
      } else {
        assert.strictEqual(cfg.mode, "biome-studio", `${id} must use biome-studio IBL mode`);
        assert.strictEqual(envScene.name, "v14-biome-studio-ibl");
        assert.ok(envScene.children.length >= 3, `${id} biome studio must combine room and biome strips`);
      }
      cleanup();
    }
  });

  it("3. gates postFxEnabled and aoEnabled properly across Quality, GpuBudgetTier and Software WebGL", () => {
    assert.deepEqual(computeBudgetForTier(0, "high", 2, undefined, false), {
      tier: 0, dpr: 1.5, shadowsEnabled: true, decorDensity: 1.0, postFxEnabled: true, aoEnabled: true,
    });
    assert.deepEqual(computeBudgetForTier(1, "high", 2, undefined, false), {
      tier: 1, dpr: 1.0, shadowsEnabled: true, decorDensity: 1.0, postFxEnabled: true, aoEnabled: false,
    });
    assert.deepEqual(computeBudgetForTier(2, "high", 2, undefined, false), {
      tier: 2, dpr: 1.0, shadowsEnabled: false, decorDensity: 1.0, postFxEnabled: false, aoEnabled: false,
    });
    // Low quality and Software WebGL always bypass shadows, postFx, and AO
    const lowTier0 = createGpuBudgetState("low", 2, false).current;
    assert.strictEqual(lowTier0.postFxEnabled, false);
    assert.strictEqual(lowTier0.aoEnabled, false);
    const swTier0 = createGpuBudgetState("high", 2, true).current;
    assert.strictEqual(swTier0.shadowsEnabled, false);
    assert.strictEqual(swTier0.postFxEnabled, false);
    assert.strictEqual(swTier0.aoEnabled, false);
  });

  it("4. migrates FPS scene imports off legacy three/examples/jsm/* onto modern three/addons/* and keeps files <= 200 lines", () => {
    const sceneDir = path.join(process.cwd(), "src/components/book/games/fps/scene");
    for (const name of fs.readdirSync(sceneDir)) {
      if (!name.endsWith(".ts") && !name.endsWith(".tsx")) continue;
      const content = fs.readFileSync(path.join(sceneDir, name), "utf8");
      assert.doesNotMatch(content, /three\/examples\/jsm\//, `${name} must use three/addons/* instead of legacy three/examples/jsm/*`);
    }

    const phase0Files = [
      "src/components/book/games/fps/scene/sky-ibl-logic.ts",
      "src/components/book/games/fps/scene/sky-ibl-environment.tsx",
      "src/components/book/games/fps/scene/world-env.tsx",
      "src/components/book/games/fps/scene/fps-viewport-3d.tsx",
      "src/components/book/games/fps/scene/input.tsx",
      "src/components/book/games/fps/scene/gpu-budget-governor.ts",
      "src/components/book/games/fps/scene/adaptive-fps-governor.tsx",
      "src/components/book/games/fps/types-bridge.ts",
      "src/components/book/games/fps/visual-cinematic-v14.test.ts",
    ];
    for (const rel of phase0Files) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }

    const inputCode = readRepoFile("src/components/book/games/fps/scene/input.tsx");
    assert.match(inputCode, /<StudioEnvironment spec=\{spec\} \/>/);
  });
});
