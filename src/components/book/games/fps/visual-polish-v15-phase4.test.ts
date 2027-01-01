import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  WATERFALL_AUDIO_POS,
  computeDistanceAttenuation,
  resolveAmbientProfileForMap,
  stopAmbientSpatial,
  syncAmbientSpatial,
} from "./audio-ambient-spatial";
import { resolveVignetteState } from "./hud/damage-vignette";

const FPS_DIR = path.resolve(process.cwd(), "src/components/book/games/fps");

test("v15 Phase 4: waterfall distance attenuation falls off monotonically from [36, 4, -66]", () => {
  assert.deepEqual(WATERFALL_AUDIO_POS, [36, 4, -66]);
  const near = computeDistanceAttenuation(36, -66, 36, -60);
  const mid = computeDistanceAttenuation(36, -66, 12, -32);
  const far = computeDistanceAttenuation(36, -66, -24, 14);
  const beyond = computeDistanceAttenuation(36, -66, 36, 40);

  assert.equal(near, 1);
  assert.ok(near > mid && mid > far, `expected monotonic falloff: ${near} > ${mid} > ${far}`);
  assert.equal(beyond, 0);
});

test("v15 Phase 4: ambient profiles match range, snow, dust and safely no-op in headless Node", () => {
  const range = resolveAmbientProfileForMap("range");
  const snow = resolveAmbientProfileForMap("snow");
  const dust = resolveAmbientProfileForMap("dust");
  const cyber = resolveAmbientProfileForMap("cyber");

  assert.equal(range.kind, "range");
  assert.ok(range.waterfallGain > 0 && range.railGain > 0);
  assert.equal(snow.kind, "wind");
  assert.equal(dust.kind, "wind");
  assert.ok(snow.filterFreq > dust.filterFreq, "snow wind should sound sharper/higher than desert dust wind");
  assert.equal(cyber.kind, "none");

  assert.doesNotThrow(() => {
    syncAmbientSpatial({ mapId: "range", playing: true, paused: false, muted: false });
    syncAmbientSpatial({ mapId: "range", playing: true, paused: true, muted: false });
    syncAmbientSpatial({ mapId: "range", playing: true, paused: false, muted: true });
    stopAmbientSpatial();
  });
});

test("v15 Phase 4: DamageVignette state, Headshot crosshair distinction, and zero backdrop-filter", () => {
  const full = resolveVignetteState(3, 3, false);
  const hitOnly = resolveVignetteState(3, 3, true);
  const low = resolveVignetteState(1, 3, false);
  const critical = resolveVignetteState(1, 5, true);

  assert.deepEqual(full, { lowHp: false, lowHpOpacity: 0, hitFlashOpacity: 0 });
  assert.equal(hitOnly.lowHp, false);
  assert.ok(hitOnly.hitFlashOpacity > 0.5);
  assert.equal(low.lowHp, true);
  assert.ok(low.lowHpOpacity > 0.4);
  assert.ok(critical.lowHpOpacity > low.lowHpOpacity);

  const vignetteSrc = fs.readFileSync(path.join(FPS_DIR, "hud/damage-vignette.tsx"), "utf8");
  assert.doesNotMatch(vignetteSrc, /backdrop-filter|backdrop-blur/);

  const crosshairSrc = fs.readFileSync(path.join(FPS_DIR, "hud-crosshair.tsx"), "utf8");
  assert.match(crosshairSrc, /CRIT/);
  assert.match(crosshairSrc, /border-yellow-300/);

  const hudLayerSrc = fs.readFileSync(path.join(FPS_DIR, "hud/fps-dynamic-hud-layer.tsx"), "utf8");
  assert.match(hudLayerSrc, /<DamageVignette\b/);

  const audioCoreSrc = fs.readFileSync(path.join(FPS_DIR, "audio-core.ts"), "utf8");
  assert.match(audioCoreSrc, /registerAudioDisposeHook/);
});

test("v15 Phase 4: all created/modified files stay <= 200 lines", () => {
  for (const rel of [
    "audio-ambient-profiles.ts",
    "audio-ambient-nodes.ts",
    "audio-ambient-spatial.ts",
    "audio-core.ts",
    "hooks/use-fps-audio-tts.ts",
    "hud/damage-vignette.tsx",
    "hud-crosshair.tsx",
    "hud/fps-dynamic-hud-layer.tsx",
    "index.tsx",
    "visual-polish-v15-phase4.test.ts",
  ]) {
    const lines = fs.readFileSync(path.join(FPS_DIR, rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
  }
});
