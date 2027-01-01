/**
 * performance-v13-phase2.test.ts — تست‌های واحد و معماری فاز ۲ نقشه راه `FPS v13`:
 * 1) تجمیع کامل واگن‌ها و نرده‌های نقشهٔ قطار در ۶ `InstancedMesh` و حذف `castShadow` دوردست
 * 2) فرماندار چندمرحله‌ای بودجهٔ GPU زیر ۵۰ FPS (`dpr` → `shadowMap` → `decorDensity`)
 * 3) کالیبراسیون پویا دوربین سایه حول بازیکن و سایهٔ تماسی سبک (`Contact Blob Shadow`)
 * 4) خوشه‌بندی مکانی (`Sector Clusters`) و LOD + Frustum Culling + سقف ۲۰۰ خط
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { TRAIN_BATCH_COUNTS, populateTrainCarAndRailInstances } from "./scene/train-arena-instancing";
import {
  BROADLEAF_SPOTS,
  FLOWER_SPOTS,
  PINE_SPOTS,
  applyTrainDecorDensity,
  populateTrainFoliageInstances,
} from "./scene/train-foliage-instancing";
import {
  V13_HIGH_MAX_DPR,
  V13_LOW_MAX_DPR,
  createGpuBudgetState,
  resolveV13TargetDpr,
  stepGpuBudgetGovernor,
} from "./scene/gpu-budget-governor";
import {
  SHADOW_SNAP_STEP,
  SHARED_CONTACT_SHADOW_GEO,
  evaluateSectorLodVisibility,
  getContactShadowMaterial,
  partitionItemsIntoSectors,
  updateDynamicSunShadowFrustum,
} from "./scene/shadow-lod-logic";

describe("FPS v13 Phase 2 — Alpine Train InstancedMesh Consolidation", () => {
  it("packs all 6 flanking cars, 18 hatches, 36 windows, and 20 handrails into 6 InstancedMeshes with accurate counts", () => {
    const unitGeo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial();
    const refs = {
      carBody: new THREE.InstancedMesh(unitGeo, mat, TRAIN_BATCH_COUNTS.carBodies),
      carStripe: new THREE.InstancedMesh(unitGeo, mat, TRAIN_BATCH_COUNTS.carStripes),
      carHatch: new THREE.InstancedMesh(unitGeo, mat, TRAIN_BATCH_COUNTS.carHatches),
      carWindow: new THREE.InstancedMesh(unitGeo, mat, TRAIN_BATCH_COUNTS.carWindows),
      handrailBar: new THREE.InstancedMesh(unitGeo, mat, TRAIN_BATCH_COUNTS.handrailBars),
      handrailPost: new THREE.InstancedMesh(unitGeo, mat, TRAIN_BATCH_COUNTS.handrailPosts),
      steelRail: new THREE.InstancedMesh(unitGeo, mat, TRAIN_BATCH_COUNTS.steelRails),
      sleeper: new THREE.InstancedMesh(unitGeo, mat, TRAIN_BATCH_COUNTS.sleepers),
    };

    const totalPacked = populateTrainCarAndRailInstances(refs);
    assert.strictEqual(refs.carBody.count, TRAIN_BATCH_COUNTS.carBodies);
    assert.strictEqual(refs.carStripe.count, TRAIN_BATCH_COUNTS.carStripes);
    assert.strictEqual(refs.carHatch.count, TRAIN_BATCH_COUNTS.carHatches);
    assert.strictEqual(refs.carWindow.count, TRAIN_BATCH_COUNTS.carWindows);
    assert.strictEqual(refs.handrailBar.count, TRAIN_BATCH_COUNTS.handrailBars);
    assert.strictEqual(refs.handrailPost.count, TRAIN_BATCH_COUNTS.handrailPosts);
    assert.strictEqual(refs.steelRail.count, TRAIN_BATCH_COUNTS.steelRails);
    assert.strictEqual(refs.sleeper.count, TRAIN_BATCH_COUNTS.sleepers);
    const expectedTotal =
      TRAIN_BATCH_COUNTS.carBodies +
      TRAIN_BATCH_COUNTS.carHatches +
      TRAIN_BATCH_COUNTS.carWindows +
      TRAIN_BATCH_COUNTS.handrailBars +
      TRAIN_BATCH_COUNTS.handrailPosts;
    assert.strictEqual(totalPacked, expectedTotal);
    assert.ok(refs.carBody.boundingSphere && refs.carBody.boundingSphere.radius > 10);

    const foliageRefs = {
      pineTrunk: new THREE.InstancedMesh(unitGeo, mat, PINE_SPOTS.length),
      pineLow: new THREE.InstancedMesh(unitGeo, mat, PINE_SPOTS.length),
      pineTop: new THREE.InstancedMesh(unitGeo, mat, PINE_SPOTS.length),
      broadTrunk: new THREE.InstancedMesh(unitGeo, mat, BROADLEAF_SPOTS.length),
      broadCrown: new THREE.InstancedMesh(unitGeo, mat, BROADLEAF_SPOTS.length),
      flower: new THREE.InstancedMesh(unitGeo, mat, FLOWER_SPOTS.length),
    };
    populateTrainFoliageInstances(foliageRefs, PINE_SPOTS.length, BROADLEAF_SPOTS.length, FLOWER_SPOTS.length);
    applyTrainDecorDensity(foliageRefs, PINE_SPOTS.length, BROADLEAF_SPOTS.length, FLOWER_SPOTS.length, 0.5);
    assert.strictEqual(foliageRefs.pineTrunk.count, Math.round(PINE_SPOTS.length * 0.5));
    assert.strictEqual(foliageRefs.flower.count, Math.round(FLOWER_SPOTS.length * 0.5));
  });

  it("removes castShadow from train-arena-decor.tsx, targets.tsx, and drone-meshes.tsx (replaced by contact shadows)", () => {
    const sceneDir = path.join(process.cwd(), "src/components/book/games/fps/scene");
    for (const file of ["train-arena-decor.tsx", "targets.tsx", "drone-meshes.tsx"]) {
      const code = fs.readFileSync(path.join(sceneDir, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      assert.doesNotMatch(code, /\bcastShadow\b/, `${file} should not cast dynamic shadows`);
    }
    const trainCode = fs.readFileSync(path.join(sceneDir, "train-arena-decor.tsx"), "utf8");
    assert.doesNotMatch(trainCode, /function FlankingTrainCar/);
    assert.doesNotMatch(trainCode, /function OrangeHandrail/);
  });
});

describe("FPS v13 Phase 2 — Staged GPU Budget Governor (< 50 FPS)", () => {
  it("enforces v13 DPR caps (1.0 low / 1.5 high) and steps dpr -> shadowMap -> decorDensity below 50 FPS", () => {
    assert.strictEqual(resolveV13TargetDpr("low", 2), V13_LOW_MAX_DPR);
    assert.strictEqual(resolveV13TargetDpr("high", 3), V13_HIGH_MAX_DPR);

    const state = createGpuBudgetState("high", 2);
    assert.deepEqual(state.current, {
      tier: 0, dpr: 1.5, shadowsEnabled: true, decorDensity: 1.0, postFxEnabled: true, aoEnabled: true,
    });

    const transitions: Array<{
      tier: number; dpr: number; shadowsEnabled: boolean; decorDensity: number; postFxEnabled: boolean; aoEnabled: boolean;
    }> = [];
    // Simulate sustained ~42 FPS (0.024s/frame) across 3 degradation stages
    for (let i = 0; i < 220; i++) {
      const out = stepGpuBudgetGovernor(state, 0.024, "high", 2);
      if (out) transitions.push({ ...out });
    }
    assert.deepEqual(transitions, [
      { tier: 1, dpr: 1.0, shadowsEnabled: true, decorDensity: 1.0, postFxEnabled: true, aoEnabled: false },
      { tier: 2, dpr: 1.0, shadowsEnabled: false, decorDensity: 1.0, postFxEnabled: false, aoEnabled: false },
      { tier: 3, dpr: 1.0, shadowsEnabled: false, decorDensity: 0.5, postFxEnabled: false, aoEnabled: false },
    ]);

    // Sustained 60 FPS recovers smoothly step-by-step back to tier 0
    for (let i = 0; i < 520; i++) {
      stepGpuBudgetGovernor(state, 1 / 60, "high", 2);
    }
    assert.deepEqual(state.current, {
      tier: 0, dpr: 1.5, shadowsEnabled: true, decorDensity: 1.0, postFxEnabled: true, aoEnabled: true,
    });
  });
});

describe("FPS v13 Phase 2 — Dynamic Shadow Frustum, Contact Blob Shadow & Sector LOD/Frustum Culling", () => {
  it("snaps directional shadow frustum around player movement without jittering on micro steps", () => {
    const sun = new THREE.DirectionalLight("#ffffff", 1);
    const snapState = { snappedX: 0, snappedZ: 0, initialized: false };

    assert.strictEqual(updateDynamicSunShadowFrustum(sun, 0.2, 7.1, snapState), true);
    const firstTargetX = sun.target.position.x;
    assert.strictEqual(updateDynamicSunShadowFrustum(sun, 0.35, 7.2, snapState), false);
    assert.strictEqual(sun.target.position.x, firstTargetX);

    assert.strictEqual(updateDynamicSunShadowFrustum(sun, SHADOW_SNAP_STEP * 3, 7.2, snapState), true);
    assert.ok(sun.target.position.x > firstTargetX);

    assert.ok(SHARED_CONTACT_SHADOW_GEO instanceof THREE.CircleGeometry);
    const mat = getContactShadowMaterial();
    assert.strictEqual(mat.transparent, true);
    assert.strictEqual(mat.depthWrite, false);
  });

  it("partitions structures into spatial sectors and evaluates Frustum + Distance LOD visibility", () => {
    const boxes = [
      { x: -24, z: -20, w: 3, h: 2, d: 3 },
      { x: 0, z: -8, w: 2, h: 2, d: 2 },
      { x: 0, z: -50, w: 3, h: 2, d: 3 },
      { x: 0, z: 30, w: 3, h: 2, d: 3 },
    ];
    const clusters = partitionItemsIntoSectors(boxes, 18);
    assert.ok(clusters.length >= 3);

    const cam = new THREE.PerspectiveCamera(65, 16 / 9, 0.1, 150);
    cam.position.set(0, 2, 10);
    cam.lookAt(0, 2, -20);
    cam.updateProjectionMatrix();

    assert.strictEqual(evaluateSectorLodVisibility(cam, [0, 1, -8], 4), "high");
    assert.strictEqual(evaluateSectorLodVisibility(cam, [0, 1, -50], 4), "low");
    assert.strictEqual(evaluateSectorLodVisibility(cam, [0, 1, 30], 4), "culled");
  });

  it("enforces the strict <= 200-line ceiling on every Phase 2 created and modified file", () => {
    const files = [
      "src/components/book/games/fps/types-bridge.ts",
      "src/components/book/games/fps/scene/train-arena-instancing.ts",
      "src/components/book/games/fps/scene/train-foliage-instancing.ts",
      "src/components/book/games/fps/scene/train-arena-decor.tsx",
      "src/components/book/games/fps/scene/gpu-budget-governor.ts",
      "src/components/book/games/fps/scene/adaptive-fps-governor.tsx",
      "src/components/book/games/fps/scene/shadow-lod-logic.ts",
      "src/components/book/games/fps/scene/world-gateways.tsx",
      "src/components/book/games/fps/scene/world-sector-clusters.tsx",
      "src/components/book/games/fps/scene/world-static-props.tsx",
      "src/components/book/games/fps/scene/world-env.tsx",
      "src/components/book/games/fps/scene/world-horizon.tsx",
      "src/components/book/games/fps/scene/world.tsx",
      "src/components/book/games/fps/scene/targets.tsx",
      "src/components/book/games/fps/scene/drone-meshes.tsx",
      "src/components/book/games/fps/scene/fps-viewport-3d.tsx",
      "src/components/book/games/fps/performance-v13-phase2.test.ts",
    ];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
