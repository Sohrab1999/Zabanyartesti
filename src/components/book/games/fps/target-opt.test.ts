/**
 * target-opt.test.ts — تست‌های واحد فازهای `V6-OPT-1.1`، `V6-OPT-1.2` و `V6-OPT-1.3`
 * بررسی توابع بدون تخصیص حافظه (Zero-Allocation) در حلقه‌های فریم، شلیک و انفجار ذرات.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  lerpTargetScaleScalar,
  ScreenHintEntry,
  upsertScreenHint,
} from "./scene/target-frame-logic";
import { _rigOffset, computeWeaponRigOffset } from "./scene/viewmodel-logic";
import {
  _aimNdc,
  _hitWorldPos,
  _missPos,
  _muzzleWorld,
  _tapNdc,
  _targetWorldPos,
  executeFireShot,
} from "./scene/input-fire";
import {
  initBurstPool,
  spawnBurstParticles,
  stepBurstInstances,
} from "./scene/world-burst-logic";
import { SceneBridge } from "./types";

describe("V6-OPT-1.1 — Zero-Allocation Target Frame Helpers", () => {
  it("lerpTargetScaleScalar matches THREE.Vector3.lerp exactly for uniform scale", () => {
    const current = 0.65;
    const target = 1.12;
    const dt = 0.016;

    const vec = new THREE.Vector3(current, current, current);
    vec.lerp(new THREE.Vector3(target, target, target), Math.min(1, dt * 12));

    const scalar = lerpTargetScaleScalar(current, target, dt);
    assert.ok(Math.abs(scalar - vec.x) < 1e-12);

    const group = new THREE.Group();
    group.scale.setScalar(current);
    const s = lerpTargetScaleScalar(group.scale.x, target, dt);
    group.scale.setScalar(s);
    assert.ok(Math.abs(group.scale.x - vec.x) < 1e-12);
    assert.strictEqual(group.scale.x, group.scale.y);
    assert.strictEqual(group.scale.y, group.scale.z);
  });

  it("upsertScreenHint reuses the same hintEntry reference across multiple frames without allocating new objects", () => {
    const fakeBridge = {
      screenHints: [] as ScreenHintEntry[],
    } as unknown as SceneBridge;

    const persistentHint: ScreenHintEntry = {
      id: "t-0",
      x: 0,
      y: 0,
      side: null,
      isGolden: false,
      wx: -4,
      wz: 0,
    };

    upsertScreenHint(fakeBridge, persistentHint, 0.35, -0.2, null, false, -3.8, -0.5);
    assert.strictEqual(fakeBridge.screenHints.length, 1);
    assert.strictEqual(fakeBridge.screenHints[0], persistentHint);
    assert.strictEqual(fakeBridge.screenHints[0].x, 0.35);

    upsertScreenHint(fakeBridge, persistentHint, -0.92, 0.4, "left", true, -5.1, -0.7);
    assert.strictEqual(fakeBridge.screenHints.length, 1);
    assert.strictEqual(fakeBridge.screenHints[0], persistentHint);
    assert.strictEqual(fakeBridge.screenHints[0].x, -0.92);
    assert.strictEqual(fakeBridge.screenHints[0].side, "left");
    assert.strictEqual(fakeBridge.screenHints[0].isGolden, true);
  });
});

describe("V6-OPT-1.2 — Zero-Allocation Vectors in WeaponRig and ShooterControl", () => {
  it("computeWeaponRigOffset reuses module-level _rigOffset and matches applyQuaternion math", () => {
    const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, -0.42, 0.05));
    const expected = new THREE.Vector3(0.27, -0.24, -0.45).applyQuaternion(quat);

    const res1 = computeWeaponRigOffset(0.27, -0.24, -0.45, quat);
    assert.strictEqual(res1, _rigOffset);
    assert.ok(res1.distanceTo(expected) < 1e-12);

    const res2 = computeWeaponRigOffset(0.0, -0.17, -0.36, quat);
    assert.strictEqual(res2, _rigOffset);
    assert.strictEqual(res1, res2);
  });

  it("executeFireShot reuses module-level scratch vectors on hit and miss", () => {
    const cam = new THREE.PerspectiveCamera(68, 1.6, 0.1, 100);
    cam.position.set(0, 1.5, 7);
    cam.lookAt(0, 1.5, 0);
    cam.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    const targetMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 8, 8),
      new THREE.MeshBasicMaterial(),
    );
    targetMesh.position.set(0, 1.5, 0);
    targetMesh.userData.id = "t-0";
    targetMesh.updateMatrixWorld(true);

    const bridge = {
      locked: false,
      weaponId: "rifle",
      vel: { x: 0, z: 0 },
      jumpY: 0,
      slideTimer: 0,
      scoping: true,
      recoil: 0,
      muzzle: 0,
      pitch: 0,
      yaw: 0,
      comboCount: 2,
      tracer: null,
    } as unknown as SceneBridge;

    let hitId: string | null = null;
    let emptyCount = 0;
    const ndcCenter = _tapNdc.set(0, 0);

    executeFireShot(
      bridge,
      cam,
      raycaster,
      ndcCenter,
      [targetMesh],
      null,
      (id) => {
        hitId = id;
      },
      () => {
        emptyCount += 1;
      },
      () => true,
    );
    assert.strictEqual(hitId, "t-0");
    assert.strictEqual(emptyCount, 0);
    assert.ok(bridge.tracer !== null);
    assert.strictEqual(_aimNdc.x, 0);
    assert.strictEqual(_targetWorldPos.y, 1.5);
    assert.ok(_hitWorldPos.z > 0.5 && _hitWorldPos.z < 1.5);

    executeFireShot(
      bridge,
      cam,
      raycaster,
      ndcCenter,
      [],
      null,
      (id) => {
        hitId = id;
      },
      () => {
        emptyCount += 1;
      },
      () => true,
    );
    assert.strictEqual(emptyCount, 1);
    assert.ok(Math.abs(_missPos.z - (cam.position.z - 12)) < 1e-4);
    assert.ok(_muzzleWorld.z < cam.position.z);
  });
});

describe("V6-OPT-1.3 — Zero-Allocation HitBurst Particle Loop & Idle Sleep", () => {
  it("stepBurstInstances iterates up to count without pool.slice and returns false when all particles expire", () => {
    const pool = initBurstPool(48);
    const count = 20;
    const im = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.17, 0.17, 0.17),
      new THREE.MeshBasicMaterial(),
      count,
    );
    const dummy = new THREE.Object3D();

    spawnBurstParticles(pool, count, 12, new THREE.Vector3(0, 1.2, 0), 1.0, 0x38bdf8);
    assert.ok(pool[0]!.life > 0);
    assert.strictEqual(pool[15]!.life, 0);

    const aliveStep1 = stepBurstInstances(im, pool, count, 0.05, dummy);
    assert.strictEqual(aliveStep1, true);

    // Advance past maxLife so all particles expire and get hidden at y = -999
    const aliveFinal = stepBurstInstances(im, pool, count, 2.0, dummy);
    assert.strictEqual(aliveFinal, false);

    const m0 = new THREE.Matrix4();
    im.getMatrixAt(0, m0);
    const pos0 = new THREE.Vector3().setFromMatrixPosition(m0);
    assert.strictEqual(pos0.y, -999);
  });
});
