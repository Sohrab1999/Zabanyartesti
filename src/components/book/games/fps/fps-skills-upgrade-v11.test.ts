import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyWeaponShotBallistics,
  computeRangeFalloffMultiplier,
  computeShotSpreadRad,
  generateShotgunPelletOffsets,
  sampleConeSpread,
  stepWeaponBloomAndRecoil,
} from "./ballistics";
import {
  evaluateDroneTacticalUtility,
  pickNearestCoverWaypoint,
  steerArrive2D,
  stepAimThreatEvasion,
} from "./enemy-tactics";
import { createEnemyState, stepEnemy } from "./enemy";
import { WEAPONS } from "./weapons";
import {
  computeAimAssistSlowdown,
  evaluateActiveReloadAttempt,
} from "./active-reload";
import { computePerkModifiers, computePerkSynergies } from "./perks";
import { createInitialSceneBridge } from "./hooks/fps-bridge-init";

describe("FPS Skills Upgrade v11 — Comprehensive Unit Test Suite", () => {
  it("1. Ballistics & Recoil Recovery: First-shot accuracy, disk cone bloom, recoil recovery & 6-pellet shotgun", () => {
    const firstSpread = computeShotSpreadRad({
      weapon: WEAPONS.rifle,
      moveSpeed: 0,
      crouchOrSlide: false,
      scoping: false,
      holdingBreath: false,
      adsSpreadMult: 0.45,
      synergyMoveSpreadMult: 1.0,
      burstShotIndex: 0,
      bloomAccum: 0,
    });
    assert.equal(firstSpread, 0, "First shot in a burst must have 100% accuracy (0 spread)");

    for (let i = 0; i < 40; i++) {
      const sample = sampleConeSpread(0.05);
      const radius = Math.hypot(sample.dx, sample.dy);
      assert.ok(radius <= 0.050001, "Cone spread sample must lie inside the circular radius");
    }

    const pellets = generateShotgunPelletOffsets(0.04, 6);
    assert.equal(pellets.length, 6, "Shotgun must fire 6 symmetrical pellets (1 center + 5 choke ring)");
    assert.equal(pellets[0]!.dx, 0);
    assert.equal(pellets[0]!.dy, 0);

    const b = createInitialSceneBridge();
    b.weaponId = "smg";
    const shotOut = applyWeaponShotBallistics(b, WEAPONS.smg, 1.0, 1.0);
    assert.equal(shotOut.burstIndex, 0, "First shot starts burst index 0");
    assert.ok((b.recoilOffsetPitch ?? 0) > 0, "Shot adds positive vertical recoil offset");
    assert.ok((b.bloomAccum ?? 0) > 0, "Shot accumulates dynamic bloom");

    const beforePitch = b.recoilOffsetPitch ?? 0;
    const beforeBloom = b.bloomAccum ?? 0;
    stepWeaponBloomAndRecoil(b, 0.04, 1.04);
    assert.ok((b.recoilOffsetPitch ?? 0) < beforePitch, "stepWeaponBloomAndRecoil recovers pitch offset toward 0");
    assert.ok((b.bloomAccum ?? 0) < beforeBloom, "stepWeaponBloomAndRecoil decays bloom over dt");

    assert.equal(computeRangeFalloffMultiplier("shotgun", 6), 1.15);
    assert.ok(computeRangeFalloffMultiplier("shotgun", 22) < 1.0, "Shotgun loses effectiveness beyond optimal range");
  });

  it("2. Tactical Drone AI & Aim Evasion: Evasive juke on reticle lock & Arrive cover steering", () => {
    const jukeState = { aimExposureSec: 0.32, jukeCooldownSec: 0, jukeVx: 0, jukeCount: 0 };
    const ev = stepAimThreatEvasion(jukeState, 0.8, true, 0.05);
    assert.ok(ev.triggeredJuke, "Holding reticle on drone >= 0.35s triggers evasive juke");
    assert.ok(Math.abs(ev.jukeVx) > 3.0, "Evasive juke imparts strong lateral velocity");
    assert.ok(jukeState.jukeCooldownSec >= 2.9, "Evasive juke sets 3.0s cooldown");

    const arriveFar = steerArrive2D({ x: 0, z: 0 }, { x: 0, z: 0 }, { x: 5, z: 0 }, 4.0, 12.0, 1.8);
    const arriveNear = steerArrive2D({ x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0.5, z: 0 }, 4.0, 12.0, 1.8);
    assert.ok(
      Math.hypot(arriveNear.x, arriveNear.z) < Math.hypot(arriveFar.x, arriveFar.z),
      "Arrive slows down inside slowRadius",
    );

    const cover = pickNearestCoverWaypoint(
      { x: 1.0, z: -1.5 },
      { x: 0, z: 7 },
      [{ x: 1.2, z: -1.0 }],
    );
    assert.ok(cover !== null, "Selects cover waypoint behind pillar away from player");
    assert.ok(cover.z < -1.0, "Cover waypoint is on the side opposite to player (z=7)");

    const util = evaluateDroneTacticalUtility({
      phase: "charge",
      wave: 4,
      aimExposureSec: 0,
      jukeCooldownSec: 0,
      hasLoS: true,
      playerHearts: 3,
    });
    assert.equal(util.dominantIntent, "pressure");
    assert.ok(util.chargeSpeedMult > 1.05);

    const drone = createEnemyState(3, 1.0, { x: 0, y: 2.15, z: -1.8 });
    drone.phase = "cooldown";
    stepEnemy(drone, { x: 0, y: 1.7, z: 7 }, 0.05, {
      isAimedAtDrone: true,
      hasLoS: true,
      coverPillars: [{ x: 2.0, z: -1.2 }],
    });
    assert.ok(drone.pos.x !== 0, "Drone steers toward cover pillar during cooldown");
  });

  it("3. Active Reload & Aim Assist: Sweet Spot [0.42 .. 0.65] detection & touch/gamepad slowdown", () => {
    const early = evaluateActiveReloadAttempt({
      reloading: true,
      alreadyChecked: false,
      nowMs: 1200,
      reloadStartedAtMs: 1000,
      reloadDurationMs: 1000,
    });
    assert.equal(early.outcome, "early-or-late");
    assert.equal(early.instantComplete, false);

    const sweet = evaluateActiveReloadAttempt({
      reloading: true,
      alreadyChecked: false,
      nowMs: 1520,
      reloadStartedAtMs: 1000,
      reloadDurationMs: 1000,
    });
    assert.equal(sweet.outcome, "sweet-spot");
    assert.equal(sweet.instantComplete, true);
    assert.equal(sweet.overchargedGranted, true);

    assert.equal(computeAimAssistSlowdown({ aimedId: "opt-0", isTouchOrGamepad: true }), 0.65);
    assert.equal(computeAimAssistSlowdown({ aimedId: null, isTouchOrGamepad: true }), 1.0);
    assert.equal(computeAimAssistSlowdown({ aimedId: "opt-0", isTouchOrGamepad: false }), 1.0);
  });

  it("4. Roguelite Perk Synergies: Cryo Shatter, Overdrive Feed & Aegis Bastion activation", () => {
    const synAll = computePerkSynergies([
      "cryo-barrel",
      "eagle-lens",
      "extended-mag",
      "fast-hands",
      "nano-armor",
      "jet-boots",
    ]);
    assert.deepEqual(synAll, ["cryo-shatter", "overdrive-feed", "aegis-bastion"]);

    const mods = computePerkModifiers(["cryo-barrel", "eagle-lens", "extended-mag", "fast-hands"]);
    assert.equal(mods.autoFreezeWrongCount, 1, "Cryo Shatter auto-freezes 1 wrong option");
    assert.equal(mods.ammoRefundOnCorrect, 2, "Overdrive Feed refunds 2 ammo on correct hit");
    assert.equal(mods.slamNeutralizesCage, false);
  });
});
