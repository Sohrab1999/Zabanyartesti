import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  OPTIC_PROFILES,
  ZOOM_STEPS,
  computeScopedTargetFov,
  cycleScopeZoomIndex,
  getActiveZoomMagnification,
  getOpticProfile,
  stepScopeBreath,
} from "./optics";
import {
  executeFireShot,
  stepContinuousTriggerFire,
  updateAimedTarget,
} from "./scene/input-fire";
import { SHARED_HIT_MAT, SHARED_HIT_SPHERE_GEO } from "./scene/target-shared-pool";
import { TARGET_R } from "./constants";
import { projectToRadar } from "./hud-radar";
import { makeDummyBridge } from "./fps-logic.test";

describe("Phase 4 & 5: Multi-Mode Optical ADS, Variable Zoom, Breath Stabilization, Continuous Fire & 360 Radar", () => {
  it("1. OPTIC_PROFILES defines distinct reticle styles and cycles 3-step zoom (1.5x, 2.5x, 4.5x)", () => {
    assert.equal(OPTIC_PROFILES.rifle.reticle, "reflex");
    assert.equal(OPTIC_PROFILES.smg.reticle, "holo");
    assert.equal(OPTIC_PROFILES.shotgun.reticle, "choke");
    assert.equal(OPTIC_PROFILES.sniper.reticle, "sniper-mil");
    assert.deepEqual(ZOOM_STEPS, [1.5, 2.5, 4.5]);

    const b = makeDummyBridge();
    b.weaponId = "rifle";
    b.scopeZoomIdx = getOpticProfile("rifle").defaultZoomIdx; // 1 -> 2.5x
    assert.equal(getActiveZoomMagnification(b), 2.5);

    b.scopeZoomIdx = cycleScopeZoomIndex(b.scopeZoomIdx, 1, b.weaponId); // 2 -> 4.5x
    assert.equal(getActiveZoomMagnification(b), 4.5);

    b.scopeZoomIdx = cycleScopeZoomIndex(b.scopeZoomIdx, 1, b.weaponId); // wraps to 0 -> 1.5x
    assert.equal(getActiveZoomMagnification(b), 1.5);

    const fov15 = computeScopedTargetFov(75, 1.5, 0);
    const fov45 = computeScopedTargetFov(75, 4.5, -14);
    assert.ok(fov45 < fov15, "4.5x zoom produces narrower FOV than 1.5x zoom");
    assert.ok(fov45 >= 14, "FOV stays within safe optical minimum");
  });

  it("2. stepScopeBreath stabilizes scope sway by 92% when holding Shift and drains/recharges stamina", () => {
    const b = makeDummyBridge();
    b.weaponId = "sniper";
    b.scoping = true;
    b.scopeStamina = 1.0;
    b.keys.shift = false;

    const unstabilized = stepScopeBreath(b, 0.1, 0.25);
    assert.equal(unstabilized.stabilized, false);
    assert.ok(Math.abs(unstabilized.swayYaw) > 0.0005);

    b.keys.shift = true;
    const stabilized = stepScopeBreath(b, 0.5, 0.25);
    assert.equal(stabilized.stabilized, true);
    assert.ok((b.scopeStamina ?? 1) < 0.85, "Holding breath drains scopeStamina");
    assert.ok(
      Math.abs(stabilized.swayYaw) < Math.abs(unstabilized.swayYaw) * 0.1,
      "Holding breath reduces sway by ~92%",
    );

    b.scoping = false;
    const prevStamina = b.scopeStamina ?? 0;
    stepScopeBreath(b, 0.5, 0.5);
    assert.equal(b.holdingBreath, false);
    assert.ok((b.scopeStamina ?? 0) > prevStamina, "Exiting scope recharges stamina");
  });

  it("3. executeFireShot reduces recoil in ADS, preserves scoping state, and stepContinuousTriggerFire fires when triggerHeld", () => {
    const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100);
    cam.position.set(0, 1.7, 7);
    cam.lookAt(0, 1.7, 0);
    cam.updateMatrixWorld(true);
    const raycaster = new THREE.Raycaster();

    const hipBridge = makeDummyBridge();
    hipBridge.weaponId = "rifle";
    hipBridge.scoping = false;
    executeFireShot(
      hipBridge, cam, raycaster, new THREE.Vector2(0, 0),
      [], null, () => {}, () => {}, () => true,
    );

    const adsBridge = makeDummyBridge();
    adsBridge.weaponId = "rifle";
    adsBridge.scoping = true;
    adsBridge.holdingBreath = true;
    executeFireShot(
      adsBridge, cam, raycaster, new THREE.Vector2(0, 0),
      [], null, () => {}, () => {}, () => true,
    );

    assert.equal(adsBridge.scoping, true, "Shooting in ADS never exits scoping");
    assert.ok(adsBridge.recoil < hipBridge.recoil * 0.5, "ADS + Hold Breath reduces recoil kick");
    assert.ok(adsBridge.pitch < hipBridge.pitch * 0.5, "ADS + Hold Breath reduces vertical pitch kick");

    let shotsFired = 0;
    adsBridge.triggerHeld = true;
    assert.equal(stepContinuousTriggerFire(adsBridge, () => { shotsFired++; }), true);
    assert.equal(stepContinuousTriggerFire(adsBridge, () => { shotsFired++; }), true);
    assert.equal(shotsFired, 2);

    adsBridge.triggerHeld = false;
    assert.equal(stepContinuousTriggerFire(adsBridge, () => { shotsFired++; }), false);
    assert.equal(shotsFired, 2);
  });

  it("4. updateAimedTarget computes aimedDistanceMeters for optical rangefinder telemetry", () => {
    const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100);
    cam.position.set(0, 1.7, 7);
    cam.lookAt(0, 1.7, 0);
    cam.updateMatrixWorld(true);
    const raycaster = new THREE.Raycaster();
    const b = makeDummyBridge();

    const targetMesh = new THREE.Mesh(SHARED_HIT_SPHERE_GEO, SHARED_HIT_MAT);
    targetMesh.position.set(0, 1.7, -5.4);
    targetMesh.userData = { id: "target-dist", hitRadius: TARGET_R * 1.25 };
    targetMesh.updateMatrixWorld(true);

    updateAimedTarget(b, false, raycaster, new THREE.Vector2(0, 0), cam, [targetMesh]);
    assert.equal(b.aimedId, "target-dist");
    assert.equal(b.aimedDistanceMeters, 12.4);

    updateAimedTarget(b, false, raycaster, new THREE.Vector2(0, 0), cam, []);
    assert.equal(b.aimedId, null);
    assert.equal(b.aimedDistanceMeters, null);
  });

  it("5. projectToRadar rotates world points around player yaw across full 360 degrees", () => {
    // Target directly north (in front when yaw = 0)
    const frontAtYaw0 = projectToRadar(0, -6, 0, 0, 0, 12, 28);
    assert.ok(Math.abs(frontAtYaw0.cx - 36) < 0.01);
    assert.ok(frontAtYaw0.cy < 36, "Point ahead is projected to upper radar half");

    // When player rotates 180 degrees (yaw = PI), the same world point is now behind (lower radar half)
    const behindAtYawPi = projectToRadar(0, -6, 0, 0, Math.PI, 12, 28);
    assert.ok(Math.abs(behindAtYawPi.cx - 36) < 0.01);
    assert.ok(behindAtYawPi.cy > 36, "After 180° rotation, point is projected to lower radar half");
  });
});
