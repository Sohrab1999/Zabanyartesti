/**
 * performance-v13-phase1.test.ts — تست‌های راستی‌آزمایی فاز ۱ نقشه راه `FPS v13`:
 * 1) ایزوله‌سازی `FpsViewport3D`، `ArenaScene` و `FpsDynamicHudLayer` با `React.memo`
 * 2) ثبت سبک متریک‌های `__FPS_PERF_METRICS__` بدون خروجی UI
 * 3) میرایی نرم سرعت هنگام `b.locked` و آستانهٔ `0.12` برای `camera.updateProjectionMatrix`
 * 4) جداسازی کامل `<Canvas>` و استیت‌های ۱۵۰ms حرکت از `fps/index.tsx`
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { FpsViewport3D } from "./scene/fps-viewport-3d";
import { ArenaScene } from "./scene/input";
import { FpsDynamicHudLayer } from "./hud/fps-dynamic-hud-layer";
import { createInitialSceneBridge } from "./hooks/fps-bridge-init";
import { stepPlayer } from "./physics";
import {
  createPerfMetricsTracker,
  recordFrameSample,
  recordRenderIncrement,
} from "./scene/perf-metrics";

const REACT_MEMO_TYPE = Symbol.for("react.memo");

describe("FPS v13 Phase 1 — Canvas & Dynamic HUD Isolation", () => {
  it("wraps FpsViewport3D, ArenaScene, and FpsDynamicHudLayer in React.memo", () => {
    for (const comp of [FpsViewport3D, ArenaScene, FpsDynamicHudLayer]) {
      assert.strictEqual((comp as unknown as { $$typeof: symbol }).$$typeof, REACT_MEMO_TYPE);
    }
  });

  it("keeps <Canvas> and 150ms movement HUD states completely out of fps/index.tsx", () => {
    const fpsDir = path.join(process.cwd(), "src/components/book/games/fps");
    const indexSrc = fs.readFileSync(path.join(fpsDir, "index.tsx"), "utf8");
    const sessionStateSrc = fs.readFileSync(path.join(fpsDir, "hooks/use-fps-session-state.ts"), "utf8");
    const viewportSrc = fs.readFileSync(path.join(fpsDir, "scene/fps-viewport-3d.tsx"), "utf8");

    const indexCodeOnly = indexSrc.replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(indexCodeOnly, /<Canvas[\s>]/);
    assert.doesNotMatch(indexCodeOnly, /@react-three\/fiber/);
    assert.match(indexCodeOnly, /<FpsViewport3D\b/);
    assert.match(indexCodeOnly, /<FpsDynamicHudLayer\b/);

    for (const highFreqKey of ["radarState", "spreadRatioHud", "dashReadyRatioHud", "aimedHud", "slidingHud", "teleportFlashHud"]) {
      assert.doesNotMatch(indexSrc, new RegExp(`\\b${highFreqKey}\\b`));
      assert.doesNotMatch(sessionStateSrc, new RegExp(`\\b${highFreqKey}\\b`));
    }

    assert.match(viewportSrc, /shadows=\{quality === "high" \? "percentage" : false\}/);
    assert.match(viewportSrc, /gl\.compile\(scene,\s*camera\)/);
  });
});

describe("FPS v13 Phase 1 — Lightweight __FPS_PERF_METRICS__ Tracker", () => {
  it("aggregates FPS, frameMs, WebGL render stats, and render counters without DOM/UI coupling", () => {
    const tracker = createPerfMetricsTracker();
    recordRenderIncrement(tracker, "canvas");
    recordRenderIncrement(tracker, "dynamicHud");
    recordRenderIncrement(tracker, "dynamicHud");

    assert.strictEqual(tracker.snapshot.canvasRenders, 1);
    assert.strictEqual(tracker.snapshot.dynamicHudRenders, 2);

    let published = false;
    for (let i = 0; i < 31; i++) {
      published = recordFrameSample(
        tracker,
        1 / 60,
        { calls: 24, triangles: 14800, geometries: 19, textures: 5 },
        1000 + i * 16,
      );
      if (published) break;
    }

    assert.strictEqual(published, true);
    assert.strictEqual(tracker.snapshot.calls, 24);
    assert.strictEqual(tracker.snapshot.triangles, 14800);
    assert.ok(tracker.snapshot.fps >= 58 && tracker.snapshot.fps <= 62);
    assert.ok(tracker.snapshot.frameMs >= 16 && tracker.snapshot.frameMs <= 17.5);
  });
});

describe("FPS v13 Phase 1 — Smooth Locked Damping & FOV Projection Guard", () => {
  it("smoothly damps velocity instead of snapping to zero on frame 1 when locked, then settles to 0", () => {
    const bridge = createInitialSceneBridge();
    bridge.locked = true;
    bridge.vel.x = 6.0;
    bridge.vel.z = -4.0;
    const cam = new THREE.PerspectiveCamera(75, 16 / 9, 0.1, 150);

    stepPlayer(bridge, cam, 75, 0, 1 / 60, 16);
    assert.ok(bridge.vel.x > 0 && bridge.vel.x < 6.0, `Expected smooth damping, got ${bridge.vel.x}`);
    assert.ok(bridge.vel.z < 0 && bridge.vel.z > -4.0, `Expected smooth damping, got ${bridge.vel.z}`);

    for (let i = 0; i < 40; i++) {
      stepPlayer(bridge, cam, 75, 0, 1 / 60, 32 + i * 16);
    }
    assert.strictEqual(bridge.vel.x, 0);
    assert.strictEqual(bridge.vel.z, 0);
  });

  it("skips camera.updateProjectionMatrix for micro FOV deltas <= 0.12 and updates for large deltas", () => {
    const bridge = createInitialSceneBridge();
    const cam = new THREE.PerspectiveCamera(75.08, 16 / 9, 0.1, 150);
    let projCalls = 0;
    const origUpdate = cam.updateProjectionMatrix.bind(cam);
    cam.updateProjectionMatrix = () => {
      projCalls += 1;
      origUpdate();
    };

    stepPlayer(bridge, cam, 75, 0, 1 / 60, 16);
    assert.strictEqual(projCalls, 0);

    cam.fov = 60;
    stepPlayer(bridge, cam, 75, 0, 1 / 60, 32);
    assert.strictEqual(projCalls, 1);
  });
});
