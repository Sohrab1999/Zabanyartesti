/**
 * performance-v13.test.ts — تست‌های رگرسیون عملکرد، بودجهٔ Draw Call و بنچمارک نهایی `FPS v13` (فاز ۶)
 * 1) راستی‌آزمایی `React.memo` بودن `FpsViewport3D` و نبود هیچ prop ناپایدار (inline object/array/callback) روی `<Canvas>`
 * 2) راستی‌آزمایی بودجهٔ تعداد مش‌ها و Draw Callها در `train-arena-decor.tsx`، سازه‌های استاتیک و دکور رویه‌ای
 * 3) بنچمارک CPU حلقهٔ ۶۰ فریم (فیزیک + LOD + ناوبری زون + حرکت زندهٔ قطار) روی بزرگ‌ترین نقشه‌ها (`nexus` و `range`)
 * 4) ممیزی سقف سخت‌گیرانهٔ `<= 200` خط برای فایل‌های فاز ۶ و کل ماژول‌های کلیدی v13
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { LAYOUTS } from "./layouts";
import { createInitialSceneBridge } from "./hooks/fps-bridge-init";
import { stepPlayer } from "./physics";
import { resolveActiveSector } from "./sector-navigation";
import { FpsViewport3D } from "./scene/fps-viewport-3d";
import { ArenaScene } from "./scene/input";
import { evaluateSectorLodVisibility, partitionItemsIntoSectors } from "./scene/shadow-lod-logic";
import { TRAIN_BATCH_COUNTS } from "./scene/train-arena-instancing";
import { computeCyclicSleeperOffset, stepTrainUvScroll } from "./scene/train-motion-logic";
import type { MapId } from "./types";

const REACT_MEMO_TYPE = Symbol.for("react.memo");
const ALL_MAPS: MapId[] = ["range", "arch", "snow", "dust", "cyber", "orbital", "citadel", "nexus"];

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

describe("FPS v13 Phase 6 — Performance Regression, Draw-Call Budget & Final 60 FPS Benchmark", () => {
  it("1. verifies FpsViewport3D & ArenaScene are React.memo and <Canvas> has zero unstable inline props", () => {
    assert.strictEqual((FpsViewport3D as { $$typeof?: symbol }).$$typeof, REACT_MEMO_TYPE);
    assert.strictEqual((ArenaScene as { $$typeof?: symbol }).$$typeof, REACT_MEMO_TYPE);

    const viewportCode = stripComments(readRepoFile("src/components/book/games/fps/scene/fps-viewport-3d.tsx"));
    const canvasMatch = viewportCode.match(/<Canvas\b[\s\S]*?>/);
    assert.ok(canvasMatch, "FpsViewport3D must render <Canvas>");
    const canvasTag = canvasMatch[0];

    // No inline object or array literals (camera={{...}}, gl={{...}}, dpr={[...]}) or inline arrow callbacks
    assert.doesNotMatch(canvasTag, /camera=\{\s*\{/, "<Canvas camera> must use a stable module-level constant");
    assert.doesNotMatch(canvasTag, /gl=\{\s*\{/, "<Canvas gl> must use stable module-level constants");
    assert.doesNotMatch(canvasTag, /dpr=\{\s*\[/, "<Canvas dpr> must use stable module-level tuples");
    assert.doesNotMatch(canvasTag, /=>/, "<Canvas> must not bind inline arrow functions");
    assert.match(canvasTag, /camera=\{VIEWPORT_CAMERA\}/);
    assert.match(canvasTag, /dpr=\{quality === "low" \? DPR_LOW : DPR_HIGH\}/);
    assert.match(canvasTag, /gl=\{quality === "high" \? GL_HIGH : GL_LOW\}/);
  });

  it("2. enforces strict mesh & Draw-Call budgets in train-arena-decor.tsx, static sector clusters & procedural perimeter", () => {
    const trainCode = stripComments(readRepoFile("src/components/book/games/fps/scene/train-arena-decor.tsx"));
    const trainInstancedCount = (trainCode.match(/<instancedMesh\b/g) ?? []).length;
    const trainMeshCount = (trainCode.match(/<mesh\b/g) ?? []).length;
    assert.ok(trainInstancedCount <= 14, `train-arena-decor InstancedMesh count (${trainInstancedCount}) exceeded budget <= 14`);
    assert.ok(trainMeshCount <= 3, `train-arena-decor static <mesh> tags (${trainMeshCount}) exceeded budget <= 3`);
    assert.doesNotMatch(trainCode, /\bcastShadow\b/, "train-arena-decor must remain 100% free of castShadow");
    assert.ok(TRAIN_BATCH_COUNTS.carBodies === 10 && TRAIN_BATCH_COUNTS.sleepers === 76);

    const staticPropsCode = stripComments(readRepoFile("src/components/book/games/fps/scene/world-static-props.tsx"));
    assert.match(staticPropsCode, /<SectorClusteredBoxes\b/, "ArenaStaticStructures must delegate boxes to SectorClusteredBoxes");
    assert.doesNotMatch(staticPropsCode, /layout\.boxes\.map/, "ArenaStaticStructures must never render per-box <mesh> loops");

    const perimeterCode = stripComments(readRepoFile("src/components/book/games/fps/scene/procedural-perimeter-props.tsx"));
    const perimeterInstanced = (perimeterCode.match(/<instancedMesh\b/g) ?? []).length;
    assert.ok(perimeterInstanced <= 10, `ProceduralPerimeterProps instanced batch budget exceeded (${perimeterInstanced} > 10)`);
    assert.doesNotMatch(perimeterCode, /\bcastShadow\b/);

    // Every Mega-Arena partitions cleanly into bounded spatial clusters (<= 16 clusters => <= 32 draws max, culled to ~4-8 visible)
    for (const id of ALL_MAPS) {
      const clusters = partitionItemsIntoSectors(LAYOUTS[id].boxes);
      assert.ok(clusters.length >= 2 && clusters.length <= 16, `${id} spatial clusters (${clusters.length}) must stay in [2..16]`);
    }
  });

  it("3. benchmarks 1,000 hot-loop frames (physics + LOD + sector-nav + train motion) well within 60 FPS CPU budget", () => {
    const cam = new THREE.PerspectiveCamera(72, 16 / 9, 0.1, 160);
    const dummyTexA = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    const dummyTexB = new THREE.DataTexture(new Uint8Array(4), 1, 1);

    for (const mapId of ["nexus", "range"] as const) {
      const b = createInitialSceneBridge();
      b.mapId = mapId;
      b.keys.w = true;
      b.keys.shift = true;
      const clusters = partitionItemsIntoSectors(LAYOUTS[mapId].boxes);

      // Warmup JIT
      for (let w = 0; w < 50; w++) {
        stepPlayer(b, cam, 72, 0, 1 / 60, w * 16.6);
      }

      const frames = 1000;
      const t0 = performance.now();
      for (let f = 0; f < frames; f++) {
        stepPlayer(b, cam, 72, 0, 1 / 60, f * 16.67);
        for (let c = 0; c < clusters.length; c++) {
          const cl = clusters[c]!;
          evaluateSectorLodVisibility(cam, cl.center, cl.radius);
        }
        resolveActiveSector(mapId, (f % 5) + 1);
        if (mapId === "range") {
          stepTrainUvScroll(dummyTexA, dummyTexB, 1 / 60);
          computeCyclicSleeperOffset(f / 60);
        }
      }
      const elapsedMs = performance.now() - t0;
      const msPerFrame = elapsedMs / frames;
      assert.ok(
        msPerFrame < 0.6,
        `${mapId} hot-loop simulation averaged ${msPerFrame.toFixed(3)}ms/frame (budget < 0.6ms for 60 FPS headroom)`,
      );
    }
  });

  it("4. enforces the strict <= 200-line ceiling on all Phase 6 modules", () => {
    const phase6Files = [
      "src/components/book/games/fps/level-reachability-audit.ts",
      "src/components/book/games/fps/reachability-v13-phase6.test.ts",
      "src/components/book/games/fps/performance-v13.test.ts",
    ];
    for (const rel of phase6Files) {
      const lines = readRepoFile(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
