/**
 * Unit Tests — راستی‌آزمایی بهینه‌سازی‌های فاز ۳ (`V6-OPT-3.1`، `V6-OPT-3.2` و `V6-OPT-3.3`):
 * ۱. تشخیص تحلیلی هدف زیر رتیکل بدون پیمایش مثلث‌ها (`updateAimedTarget`)
 * ۲. فیلتر مش‌های نامرئی در لحظهٔ شلیک (`filterVisibleRegistryMeshes` / `executeFireShot`) و حفظ دقت هدشات (`dy > 0.22`)
 * ۳. پیش‌محاسبهٔ `hw` و `hd` در `layouts.ts` و حذف تخصیص شیء موقت در `pushOutOfBox` و `resolveHorizontal`
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  executeFireShot,
  filterVisibleRegistryMeshes,
  isMeshHierarchyVisible,
  updateAimedTarget,
} from "./scene/input-fire";
import { SHARED_HIT_MAT, SHARED_HIT_SPHERE_GEO } from "./scene/target-shared-pool";
import { TARGET_R } from "./constants";
import { LAYOUTS, getMapLayout } from "./layouts";
import { pushOutOfBox, resolveHorizontal } from "./physics";
import type { SceneBridge } from "./types";

function createTestCamera(): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100);
  cam.position.set(0, 1.7, 7);
  cam.lookAt(0, 1.7, 0);
  cam.updateMatrixWorld(true);
  return cam;
}

function createMinimalBridge(): SceneBridge {
  return {
    yaw: 0, pitch: 0, recoil: 0, muzzle: 0,
    targets: [], golden: null, wave: 1, screenHints: [],
    aimedId: null, locked: false,
    pos: { x: 0, z: 0 },
    keys: { w: false, a: false, s: false, d: false, shift: false, c: false },
    vel: { x: 0, z: 0 },
    jumpY: 0, jumpVy: 0, crouchAmt: 0, landKick: 0,
    slideTimer: 0, slideDir: { x: 0, z: 0 },
    dashTimer: 0, dashCdUntil: 0, dashDir: { x: 1, z: 0 },
    coyoteTimer: 0, jumpBufferTimer: 0, airJumpsLeft: 1, isGrounded: true,
    leanTarget: 0, leanAmt: 0, teleportCdUntil: 0, teleportFlash: 0, walkPhase: 0,
    mapId: "range", weaponId: "sniper", skinId: "standard", tracer: null,
    laneK: 1, joyVec: { x: 0, y: 0 }, scoping: true, chainStep: 0, spellStep: 0,
    quality: "high",
    targetSpeedMult: 1,
    enemySpeedMult: 1,
    enemyPhase: "off",
    cageEta: 0,
    cageHit: false,
    cageWhiff: false,
    enemyHasLoS: true,
    enemyPos: { x: 0, z: -2.2 },
    cagePos: { x: 0, z: 0 },
    reloadAnim: 0,
    bossActive: false,
    bossKind: "sentinel",
    bossShields: 0,
    bossShieldHitRipple: 0,
    comboCount: 0,
    activePickup: null,
    pickupTriggered: false,
    chronoUntil: 0,
    aegisActive: false,
    bossShockwaveHit: false,
    bossShockwaveRadius: 0,
    crateStates: {},
    crateHitFlash: {},
    jammerActive: false,
    jammerPos: { x: 0, y: 3.25, z: -0.6 },
    cryoUntil: 0,
    cryoBarrelCooldowns: {},
    holoCoverActiveUntil: {},
    jumpMult: 1,
    dashCooldownMs: 4000,
    dodgeSpeedMult: 1,
    gamepadConnected: false,
    gyroEnabled: false,
  };
}

describe("V6-OPT-3 — Raycasting & Physics Collision Optimizations", () => {
  it("1. V6-OPT-3.1: updateAimedTarget finds closest target analytically without triangle traversal", () => {
    const cam = createTestCamera();
    const raycaster = new THREE.Raycaster();
    const center = new THREE.Vector2(0, 0);
    const b = createMinimalBridge();

    const farTarget = new THREE.Mesh(SHARED_HIT_SPHERE_GEO, SHARED_HIT_MAT);
    farTarget.position.set(0, 1.7, -1.0);
    farTarget.userData = { id: "target-far", hitRadius: TARGET_R * 1.25 };
    farTarget.updateMatrixWorld(true);

    const nearTarget = new THREE.Mesh(SHARED_HIT_SPHERE_GEO, SHARED_HIT_MAT);
    nearTarget.position.set(0.15, 1.7, 2.5);
    nearTarget.userData = { id: "target-near", hitRadius: TARGET_R * 1.25 };
    nearTarget.updateMatrixWorld(true);

    const offAxisTarget = new THREE.Mesh(SHARED_HIT_SPHERE_GEO, SHARED_HIT_MAT);
    offAxisTarget.position.set(4.2, 1.7, 0);
    offAxisTarget.userData = { id: "target-side", hitRadius: TARGET_R * 1.25 };
    offAxisTarget.updateMatrixWorld(true);

    const meshes = [farTarget, nearTarget, offAxisTarget];
    updateAimedTarget(b, false, raycaster, center, cam, meshes);
    assert.equal(b.aimedId, "target-near");

    const parentGroup = new THREE.Group();
    parentGroup.visible = false;
    parentGroup.add(nearTarget);
    updateAimedTarget(b, false, raycaster, center, cam, meshes);
    assert.equal(b.aimedId, "target-far");
  });

  it("2. V6-OPT-3.2: filterVisibleRegistryMeshes & executeFireShot skip invisible meshes while preserving headshot (dy > 0.22)", () => {
    const cam = createTestCamera();
    const raycaster = new THREE.Raycaster();
    const b = createMinimalBridge();

    const brokenCrate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), SHARED_HIT_MAT);
    brokenCrate.position.set(0, 1.7, 4.0);
    brokenCrate.visible = false;
    brokenCrate.userData = { id: "crate:range-c1", hitRadius: 0.85 };
    brokenCrate.updateMatrixWorld(true);

    const activeTarget = new THREE.Mesh(SHARED_HIT_SPHERE_GEO, SHARED_HIT_MAT);
    activeTarget.position.set(0, 1.35, 1.0);
    activeTarget.userData = { id: "q-correct", hitRadius: TARGET_R * 1.25 };
    activeTarget.updateMatrixWorld(true);

    const registry = [brokenCrate, activeTarget];
    assert.equal(isMeshHierarchyVisible(brokenCrate), false);
    assert.equal(filterVisibleRegistryMeshes(registry).length, 1);

    let recordedId: string | null = null;
    let recordedHeadshot = false;
    executeFireShot(
      b,
      cam,
      raycaster,
      new THREE.Vector2(0, 0),
      registry,
      null,
      (id, isHeadshot) => {
        recordedId = id;
        recordedHeadshot = Boolean(isHeadshot);
      },
      () => {},
      () => true,
    );

    assert.equal(recordedId, "q-correct");
    assert.equal(recordedHeadshot, true);
  });

  it("3. V6-OPT-3.3: layouts.ts precomputes hw & hd on all boxes/crates/holoCovers and physics reuses scratch objects", () => {
    for (const id of Object.keys(LAYOUTS) as Array<keyof typeof LAYOUTS>) {
      const layout = getMapLayout(id);
      for (const bx of layout.boxes) {
        assert.equal(bx.hw, bx.w * 0.5);
        assert.equal(bx.hd, bx.d * 0.5);
      }
      for (const dc of layout.destructibleCrates ?? []) {
        assert.equal(dc.hw, dc.w * 0.5);
        assert.equal(dc.hd, dc.d * 0.5);
      }
      for (const hc of layout.holoCovers ?? []) {
        assert.equal(hc.hw, hc.w * 0.5);
        assert.equal(hc.hd, hc.d * 0.5);
      }
    }

    const r1 = pushOutOfBox(0.5, 0, 0, 0, 1, 1, 0.48);
    const r2 = pushOutOfBox(5, 5, 0, 0, 1, 1, 0.48);
    assert.equal(r1, r2);

    const h1 = resolveHorizontal(0, 3.6, "range", 0);
    const h2 = resolveHorizontal(0, 2.0, "range", 0);
    assert.equal(h1, h2);
  });
});
