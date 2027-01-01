import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { resolveBiomeAtmospherePreset } from "./scene/biome-atmosphere-fx";
import { BIRD_COUNT, BIRD_FLAP_VERTEX, LEAF_COUNT, shouldRenderWildlife } from "./scene/ambient-wildlife";
import type { MapId } from "./types";

const FPS_DIR = path.resolve(process.cwd(), "src/components/book/games/fps");

test("v15 Phase 3: all non-range biomes have distinct atmosphere presets and sci-fi HDR neon", () => {
  const snow = resolveBiomeAtmospherePreset("snow", "high", false, 0);
  const dust = resolveBiomeAtmospherePreset("dust", "high", false, 0);
  const cyber = resolveBiomeAtmospherePreset("cyber", "high", false, 0);
  const nexus = resolveBiomeAtmospherePreset("nexus", "high", false, 0);
  const orbital = resolveBiomeAtmospherePreset("orbital", "high", false, 0);
  const arch = resolveBiomeAtmospherePreset("arch", "high", false, 0);
  const citadel = resolveBiomeAtmospherePreset("citadel", "high", false, 0);
  const range = resolveBiomeAtmospherePreset("range", "high", false, 0);

  assert.equal(range.kind, "none");
  assert.equal(snow.kind, "snow");
  assert.equal(dust.kind, "dust");
  assert.equal(arch.kind, "courtyard");
  assert.equal(citadel.kind, "courtyard");

  for (const fx of [cyber, nexus, orbital]) {
    assert.equal(fx.kind, "sci-fi");
    assert.ok(fx.neonStrips !== null, "sci-fi biome must include HDR neon strips");
    assert.ok(fx.neonStrips.emissiveIntensity > 1.05, "neon strips must exceed bloom threshold 1.05");
  }
  assert.notEqual(cyber.neonStrips?.color, nexus.neonStrips?.color);
  assert.notEqual(snow.mistColor, dust.mistColor);
});

test("v15 Phase 3: biome FX and wildlife cleanly degrade/disable on low, Software WebGL and Tier 3", () => {
  const maps: MapId[] = ["range", "arch", "snow", "dust", "cyber", "nexus", "orbital", "citadel"];
  for (const mapId of maps) {
    assert.equal(resolveBiomeAtmospherePreset(mapId, "low", false, 0).kind, "none");
    assert.equal(resolveBiomeAtmospherePreset(mapId, "high", true, 0).kind, "none");
    assert.equal(resolveBiomeAtmospherePreset(mapId, "high", false, 3).kind, "none");

    const wlLow = shouldRenderWildlife(mapId, "low", false, 0);
    const wlSw = shouldRenderWildlife(mapId, "high", true, 0);
    const wlTier3 = shouldRenderWildlife(mapId, "high", false, 3);
    assert.deepEqual(wlLow, { showBirds: false, showLeaves: false });
    assert.deepEqual(wlSw, { showBirds: false, showLeaves: false });
    assert.deepEqual(wlTier3, { showBirds: false, showLeaves: false });
  }

  // کاهش تراکم ذرات در Tier 1 و 2 و حذف نوارهای نئون اضافی در Tier 2
  const snow0 = resolveBiomeAtmospherePreset("snow", "high", false, 0);
  const snow1 = resolveBiomeAtmospherePreset("snow", "high", false, 1);
  const snow2 = resolveBiomeAtmospherePreset("snow", "high", false, 2);
  assert.ok(snow0.maxCount > snow1.maxCount && snow1.maxCount > snow2.maxCount);
  assert.equal(resolveBiomeAtmospherePreset("cyber", "high", false, 2).neonStrips, null);
});

test("v15 Phase 3: wildlife vertex shader flapping, draw-call budget and input.tsx wiring", () => {
  assert.deepEqual(shouldRenderWildlife("range", "high", false, 0), { showBirds: true, showLeaves: true });
  assert.deepEqual(shouldRenderWildlife("arch", "high", false, 0), { showBirds: true, showLeaves: false });
  assert.deepEqual(shouldRenderWildlife("range", "high", false, 2), { showBirds: true, showLeaves: false });
  assert.equal(shouldRenderWildlife("dust", "high", false, 0).showBirds, false);

  assert.match(BIRD_FLAP_VERTEX, /uTime/);
  assert.match(BIRD_FLAP_VERTEX, /aPhase/);
  assert.match(BIRD_FLAP_VERTEX, /instanceMatrix/);
  assert.ok(BIRD_COUNT > 0 && LEAF_COUNT > 0);

  const inputSrc = fs.readFileSync(path.join(FPS_DIR, "scene/input.tsx"), "utf8");
  assert.match(inputSrc, /<BiomeAtmosphereFx\b/);
  assert.match(inputSrc, /<AmbientWildlife\b/);

  const fxSrc = fs.readFileSync(path.join(FPS_DIR, "scene/biome-atmosphere-fx.tsx"), "utf8");
  assert.match(fxSrc, /toneMapped:\s*false/);
});

test("v15 Phase 3: all created/modified files stay <= 200 lines", () => {
  for (const rel of [
    "scene/biome-atmosphere-fx.tsx",
    "scene/ambient-wildlife.tsx",
    "scene/input.tsx",
    "visual-polish-v15-phase3.test.ts",
  ]) {
    const lines = fs.readFileSync(path.join(FPS_DIR, rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
  }
});
