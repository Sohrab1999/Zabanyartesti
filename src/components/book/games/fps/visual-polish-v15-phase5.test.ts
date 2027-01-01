import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import * as THREE from "three";
import { MAPS } from "./maps";
import { PREF_KEYS, readPrefs, writePref, type PrefStorage } from "./prefs";
import { updateSceneHeightFogScale } from "./scene/height-fog-shader";
import { updateSceneLanternGlow } from "./scene/arena-hdr-lanterns";
import {
  createWaveAtmosphereRuntime,
  resolveWaveAtmosphereTarget,
  stepWaveAtmosphereRuntime,
} from "./scene/wave-atmosphere-sync";

const FPS_DIR = path.resolve(process.cwd(), "src/components/book/games/fps");

function createMemoryStorage(): PrefStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
  };
}

test("v15 Phase 5: wave atmosphere transitions smoothly across day, sunset, and night", () => {
  const spec = MAPS.range;
  const day = resolveWaveAtmosphereTarget(spec, 1);
  const sunset = resolveWaveAtmosphereTarget(spec, 5);
  const night = resolveWaveAtmosphereTarget(spec, 8);

  assert.equal(day.mood, "day");
  assert.equal(sunset.mood, "sunset");
  assert.equal(night.mood, "night");

  assert.ok(sunset.heightFogMult > day.heightFogMult, "sunset fog must thicken over day");
  assert.ok(night.heightFogMult > sunset.heightFogMult, "night fog must thicken over sunset");
  assert.ok(sunset.lanternBoost > day.lanternBoost && night.lanternBoost > sunset.lanternBoost);
  assert.ok(sunset.godRaysMult > day.godRaysMult && night.godRaysMult < day.godRaysMult);

  const rt = createWaveAtmosphereRuntime(spec, 1);
  stepWaveAtmosphereRuntime(rt, night, 0.25, 2.0);
  assert.ok(rt.heightFogMult > day.heightFogMult && rt.heightFogMult < night.heightFogMult);
  for (let i = 0; i < 60; i++) stepWaveAtmosphereRuntime(rt, night, 0.1, 2.0);
  assert.ok(Math.abs(rt.heightFogMult - night.heightFogMult) < 0.01);
  assert.ok(Math.abs(rt.lanternBoost - night.lanternBoost) < 0.01);
});

test("v15 Phase 5: updates height fog uniform and HDR lantern intensity without shader recompile", () => {
  const scene = new THREE.Scene();
  const fogUniform = { value: 0.01 };
  const groundMat = new THREE.MeshStandardMaterial();
  groundMat.userData.hfBaseDensity = 0.01;
  groundMat.userData.hfDensityUniform = fogUniform;
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), groundMat));

  const lanternMat = new THREE.MeshStandardMaterial({ emissiveIntensity: 1.75 });
  lanternMat.userData.lanternBaseIntensity = 1.75;
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), lanternMat));

  updateSceneHeightFogScale(scene, 1.55);
  updateSceneLanternGlow(scene, 1.48);

  assert.ok(Math.abs(fogUniform.value - 0.0155) < 1e-6);
  assert.ok(Math.abs(lanternMat.emissiveIntensity - 1.75 * 1.48) < 1e-6);

  groundMat.dispose();
  lanternMat.dispose();
});

test("v15 Phase 5: preserves legacy QUALITY_KEY and persists Auto/Balanced/Ultra + Bloom/GodRays", () => {
  const store = createMemoryStorage();
  writePref(PREF_KEYS.quality, "low", store);
  writePref(PREF_KEYS.graphicsProfile, "balanced", store);
  writePref(PREF_KEYS.bloomEnabled, "0", store);
  writePref(PREF_KEYS.godRaysEnabled, "1", store);

  const loaded = readPrefs([1, 2, 3], store);
  assert.equal(loaded.quality, "low");
  assert.equal(loaded.graphicsProfile, "balanced");
  assert.equal(loaded.bloomEnabled, false);
  assert.equal(loaded.godRaysEnabled, true);

  // مقدار نامعتبر باید با پیش‌فرض امن جایگزین شود
  store.setItem(PREF_KEYS.graphicsProfile, "invalid");
  const fallback = readPrefs([1, 2, 3], store);
  assert.equal(fallback.graphicsProfile, "auto");
});

test("v15 Phase 5: graphics toggles wire through HUD/scene and all Phase 5 files stay <= 200 lines", () => {
  const raysSrc = fs.readFileSync(path.join(FPS_DIR, "scene/volumetric-god-rays.tsx"), "utf8");
  const fxSrc = fs.readFileSync(path.join(FPS_DIR, "scene/post-fx-pipeline.tsx"), "utf8");
  const footerSrc = fs.readFileSync(path.join(FPS_DIR, "setup-controls-footer.tsx"), "utf8");
  assert.match(raysSrc, /userGodRaysEnabled/);
  assert.match(fxSrc, /userBloomEnabled/);
  assert.match(fxSrc, /userGraphicsProfile/);
  assert.match(footerSrc, /<SetupGraphicsOptions\b/);

  for (const rel of [
    "scene/wave-atmosphere-sync.ts",
    "scene/height-fog-shader.ts",
    "scene/world-env.tsx",
    "scene/arena-hdr-lanterns.tsx",
    "scene/volumetric-god-rays.tsx",
    "scene/post-fx-pipeline.tsx",
    "types-bridge.ts",
    "prefs-storage.ts",
    "prefs.ts",
    "use-fps-prefs.ts",
    "setup-graphics-options.tsx",
    "setup-controls-footer.tsx",
    "setup-panel.tsx",
    "hooks/use-fps-hud-sync.ts",
    "index.tsx",
    "visual-polish-v15-phase5.test.ts",
  ]) {
    const lines = fs.readFileSync(path.join(FPS_DIR, rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
  }
});
