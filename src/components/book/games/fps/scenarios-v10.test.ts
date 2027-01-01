/**
 * scenarios-v10.test.ts — تست‌های واحد خودکار جامع نسل دهم شوتر (`Phase 5 FPS v10`)
 * پوشش کامل:
 * ۱) موتور ۵ سناریوی عملیاتی و منحنی دندانه‌اره‌ای (`Sawtooth Tension Curve`)،
 * ۲) تناظر ۲ نقشه به ازای هر سلاح در `MAP_SIGNATURE_WEAPON` و پاداش‌های `Longshot` / `Close-Breach`،
 * ۳) میرایی حلقهٔ موج ضربهٔ اصابت (`stepImpactShockwave`) و پرتو رد گلوله (`stepBulletTracerMesh`) در `90ms`،
 * ۴) چراغ‌قوهٔ تاکتیکی سر سلاح (`computeTacticalFlashlightState`) و کج شدن پویا دوربین (`computeDynamicCameraRoll`)،
 * ۵) اسنپ‌شات وضعیت HUD سناریوها (`buildScenarioHudSnapshot`).
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { MAPS } from "./maps";
import { VALID_MAPS } from "./prefs-storage";
import { computeDynamicCameraRoll } from "./physics";
import {
  SCENARIO_LIST,
  applyScenarioShotOutcome,
  resolveCaptureZoneAnchor,
  resolveWaveScenario,
} from "./scenarios";
import {
  MAP_SIGNATURE_WEAPON,
  evaluateShotRangeSynergy,
  getWeaponMapSynergyProfile,
} from "./weapon-map-synergy";
import {
  createInitialShockwaveState,
  stepImpactShockwave,
  stepScenarioArenaVfx,
} from "./scene/combat-vfx-logic";
import {
  computeTacticalFlashlightState,
  stepBulletTracerMesh,
} from "./scene/viewmodel-logic";
import { buildScenarioHudSnapshot } from "./ui/scenario-hud";
import type { SceneBridge } from "./types";

describe("FPS v10 Full Suite: Tactical Scenarios, Weapon-Archetype Maps, 3D Combat VFX & Scenario HUD", () => {
  it("1. Phase 1 & 2: 5 Tactical Scenarios follow Sawtooth Pacing and 8 Maps map 2-to-1 with 4 Weapons", () => {
    assert.equal(SCENARIO_LIST.length, 5);
    const w1 = resolveWaveScenario(1, "range");
    const w3 = resolveWaveScenario(3, "range");
    const w4 = resolveWaveScenario(4, "range");
    const w5 = resolveWaveScenario(5, "range");
    assert.ok(w1.intensity < w3.intensity && w4.intensity < w3.intensity && w5.intensity > w4.intensity);

    const counts: Record<string, number> = { shotgun: 0, smg: 0, rifle: 0, sniper: 0 };
    for (const id of VALID_MAPS) {
      const sig = MAP_SIGNATURE_WEAPON[id];
      counts[sig] = (counts[sig] ?? 0) + 1;
      assert.equal(MAPS[id].recommendedWeapon, sig);
    }
    assert.deepEqual(counts, { shotgun: 2, smg: 2, rifle: 2, sniper: 2 });

    const zone = resolveCaptureZoneAnchor("citadel", 1);
    const bZone = {
      activeScenario: "beacon-capture" as const, scenarioProgress: 0.4, scenarioTimer: 0,
      dataCoreIntegrity: 100, captureZonePos: zone, pos: { x: zone.x, z: zone.z - 7.0 }, jumpY: zone.y, laneK: 1,
    };
    const zoneOut = applyScenarioShotOutcome(bZone, true);
    assert.equal(zoneOut.zoneControlled, true);
    assert.equal(zoneOut.scoreMult, 2.0);

    const longshot = evaluateShotRangeSynergy({
      mapId: "orbital", weaponId: "sniper", distanceMeters: 15.5,
      playerX: 0, playerJumpY: 2.8, playerWorldZ: 1.4, isMovingFast: false, inCaptureZone: false,
    });
    assert.equal(longshot.medal, "longshot");
    assert.ok(longshot.scoreMult >= 1.6);

    const closeBreach = evaluateShotRangeSynergy({
      mapId: "citadel", weaponId: "shotgun", distanceMeters: 5.2,
      playerX: 0, playerJumpY: 0, playerWorldZ: 4.0, isMovingFast: true, inCaptureZone: false,
    });
    assert.equal(closeBreach.medal, "close-breach");
    assert.equal(getWeaponMapSynergyProfile("range", "smg").ammoRefundOnMovingHit, 3);
  });

  it("2. Phase 3: stepImpactShockwave and stepBulletTracerMesh decay to 0 within ~90ms", () => {
    const state = createInitialShockwaveState();
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.34, 16), new THREE.MeshBasicMaterial());
    const ringMat = ringMesh.material as THREE.MeshBasicMaterial;
    const camQuat = new THREE.Quaternion();
    const b = {
      tracer: { from: [0, 1.5, 6], to: [2.2, 2.1, -1.5], life: 1.0, color: "#22d3ee" },
      weaponSynergyActive: true,
    } as unknown as SceneBridge;

    stepImpactShockwave(state, b, ringMesh, ringMat, camQuat, 0.016);
    assert.equal(ringMesh.visible, true);
    for (let i = 0; i < 6; i++) stepImpactShockwave(state, b, ringMesh, ringMat, camQuat, 0.016);
    assert.equal(ringMesh.visible, false);

    const trMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1, 6), new THREE.MeshBasicMaterial());
    const trMat = trMesh.material as THREE.MeshBasicMaterial;
    const up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), e = new THREE.Vector3(), d = new THREE.Vector3();
    b.tracer = { from: [0, 1.6, 6], to: [0, 2.2, -2], life: 1.0, color: "#facc15" };
    stepBulletTracerMesh(b, trMesh, trMat, 0.016, up, s, e, d);
    assert.equal(trMesh.visible, true);
    for (let i = 0; i < 6; i++) stepBulletTracerMesh(b, trMesh, trMat, 0.016, up, s, e, d);
    assert.equal(trMesh.visible, false);
  });

  it("3. Phase 3 & 4: stepScenarioArenaVfx, computeTacticalFlashlightState, computeDynamicCameraRoll & buildScenarioHudSnapshot", () => {
    const beaconGroup = new THREE.Group();
    const coreGroup = new THREE.Group();
    const b = {
      activeScenario: "reactor-defusal" as const,
      scenarioProgress: 0.5,
      scenarioTimer: 4.8,
      dataCoreIntegrity: 85,
      captureZonePos: { x: 0, y: 1.2, z: 3.2, radius: 2.4 },
      pos: { x: 0, z: -3.8 },
      jumpY: 1.2,
      laneK: 1,
      locked: false,
      enemyHasLoS: false,
      jammerActive: false,
      lastTacticalMedal: "longshot",
      lastShotDistance: 17.4,
    } as unknown as SceneBridge;

    stepScenarioArenaVfx(b, 0.1, 1.5, beaconGroup, null, null, coreGroup, null, null, null);
    assert.equal(coreGroup.visible, true);
    assert.ok((b.scenarioTimer ?? 5) < 4.8);

    const fl = computeTacticalFlashlightState({
      mapId: "cyber", activeScenario: "blackout-ops", scoping: false, weaponSynergyActive: true,
    });
    assert.equal(fl.enabled, true);
    assert.ok(fl.intensity >= 3.5);

    const roll = computeDynamicCameraRoll(
      { slideTimer: 0.3, dashTimer: 0, dashDir: { x: 0, z: 0 }, leanAmt: 0, scoping: false },
      1, 0.016, 0,
    );
    assert.notEqual(roll, 0);

    const hudSnap = buildScenarioHudSnapshot(b, "nexus", "sniper");
    assert.equal(hudSnap.urgent, true, "Reactor timer <= 6s flags urgent state in HUD");
    assert.equal(hudSnap.synergyActive, true, "Sniper on Nexus activates synergy badge in HUD");
    assert.ok(hudSnap.medalTitleFa?.includes("LONGSHOT"), "Displays LONGSHOT tactical medal in HUD");
  });
});
