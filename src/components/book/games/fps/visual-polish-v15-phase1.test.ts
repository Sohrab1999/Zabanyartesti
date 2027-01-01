/**
 * visual-polish-v15-phase1.test.ts — تست‌های واحد فاز ۱ (`FPS v15`):
 * - تفکیک رنگ و شدت HDR فانوس‌های ریل (`#f59e0b`, `1.75`) و پای آبشار (`#fde68a`, `1.98`) با `InstancedMesh`
 * - تأمین `DepthTexture` نیم‌رزولوشن ایزوله در `Tier 0` و عدم فعال‌سازی در `Tier 1+ / low / Software WebGL`
 * - کالیبراسیون پویای `shadow-camera-far` و `frustumHalf` برای تمرکز وضوح `2048×2048`
 * - رعایت سقف سخت‌گیرانهٔ `<= 200` خط برای تمام فایل‌های فاز ۱.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { MAPS } from "./maps";
import {
  RAIL_LANTERN_HDR,
  WATERFALL_LANTERN_HDR,
  resolveArenaLanternPlacements,
} from "./scene/arena-hdr-lanterns";
import {
  SOFT_DEPTH_SCALE,
  isSoftDepthCaptureAllowed,
} from "./scene/soft-depth-capture";
import {
  SHADOW_FRUSTUM_HALF,
  resolveShadowCameraTuning,
  updateDynamicSunShadowFrustum,
} from "./scene/shadow-lod-logic";

const PHASE1_FILES = [
  "src/components/book/games/fps/scene/arena-hdr-lanterns.tsx",
  "src/components/book/games/fps/scene/soft-depth-capture.ts",
  "src/components/book/games/fps/scene/waterfall-landmark.tsx",
  "src/components/book/games/fps/scene/shadow-lod-logic.ts",
  "src/components/book/games/fps/scene/world-env.tsx",
  "src/components/book/games/fps/visual-polish-v15-phase1.test.ts",
];

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("FPS v15 Phase 1 — Dual-Group HDR Lanterns, Isolated DepthTexture & PCSS Tuning", () => {
  it("1. separates rail and waterfall HDR lantern palettes and batches via InstancedMesh", () => {
    const placements = resolveArenaLanternPlacements(MAPS.range);
    const rail = placements.filter((p) => p.group === "rail");
    const wf = placements.filter((p) => p.group === "waterfall");

    assert.strictEqual(rail.length, 6);
    assert.strictEqual(wf.length, 2);
    assert.strictEqual(rail[0]!.color, RAIL_LANTERN_HDR.color);
    assert.strictEqual(rail[0]!.intensity, 1.75);
    assert.strictEqual(wf[0]!.color, WATERFALL_LANTERN_HDR.color);
    assert.strictEqual(wf[0]!.intensity, 1.98);
    assert.notStrictEqual(rail[0]!.color, wf[0]!.color);

    const code = readRepoFile("src/components/book/games/fps/scene/arena-hdr-lanterns.tsx");
    assert.match(code, /<instancedMesh\b/);
    assert.match(code, /toneMapped:\s*false/);
  });

  it("2. gates isolated half-res SoftDepthCapture strictly to Tier 0 high real GPU", () => {
    assert.strictEqual(SOFT_DEPTH_SCALE, 0.5);
    assert.strictEqual(isSoftDepthCaptureAllowed("high", false, 0), true);
    assert.strictEqual(isSoftDepthCaptureAllowed("high", false, 1), false);
    assert.strictEqual(isSoftDepthCaptureAllowed("high", false, 2), false);
    assert.strictEqual(isSoftDepthCaptureAllowed("low", false, 0), false);
    assert.strictEqual(isSoftDepthCaptureAllowed("high", true, 0), false);

    const capCode = readRepoFile("src/components/book/games/fps/scene/soft-depth-capture.ts");
    assert.match(capCode, /colorWrite:\s*false/);
    assert.match(capCode, /new THREE\.DepthTexture/);
  });

  it("3. tightens PCSS shadow frustum and far plane on Tier 0 high GPU", () => {
    const t0 = resolveShadowCameraTuning("high", false, 0);
    const t1 = resolveShadowCameraTuning("high", false, 1);
    const low = resolveShadowCameraTuning("low", false, 0);

    assert.ok(t0.frustumHalf < SHADOW_FRUSTUM_HALF);
    assert.ok(t0.cameraFar < 44);
    assert.strictEqual(t1.frustumHalf, SHADOW_FRUSTUM_HALF);
    assert.strictEqual(low.cameraFar, 44);

    const sun = new THREE.DirectionalLight();
    const snap = { snappedX: 0, snappedZ: 0, initialized: false };
    updateDynamicSunShadowFrustum(sun, 3, -6, snap, undefined, t0);
    const cam = sun.shadow.camera as THREE.OrthographicCamera;
    assert.strictEqual(cam.right, t0.frustumHalf);
    assert.strictEqual(cam.far, t0.cameraFar);
  });

  it("4. enforces strict <= 200-line ceiling on every Phase 1 file", () => {
    for (const rel of PHASE1_FILES) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
