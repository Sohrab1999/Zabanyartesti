/**
 * flappy-physics-v1.test.ts — سوئیت تست‌های واحد خودکار فاز ۵ نقشهٔ راه جامع ارتقای «فلپی گزینش (`flappy-quiz`)».
 * مبتنی بر اسکیل‌های `platformer`، `physics-tuning`، `camera-systems` و `tdd-workflow`.
 * اجرا با: `npx tsx --test src/components/book/games/flappy-quiz/flappy-physics-v1.test.ts`
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addCameraTrauma,
  createInitialFlappyCamera,
  expSmoothFactor,
  getSkyBiomePalette,
  updateFlappyCamera,
} from "./camera-parallax";
import {
  computeEffectiveGravity,
  deriveFlapKinematics,
  deriveKinematicsFromCfg,
  lerpBirdState,
  predictFlightTrajectory,
  resolveGateWithCornerCorrection,
  stepBirdHalfVerlet,
  stepFixedPhysicsAccumulator,
} from "./flight-physics";
import {
  CORNER_CORRECTION_PX,
  EASY_CFG,
  FIXED_DT,
  H,
  MAX_PHYSICS_STEPS,
  NORMAL_CFG,
  type FixedStepAccumulator,
  type FlappyGap,
} from "./types";

describe("Flappy Quiz v1 — Flight Physics, Corner Correction & Camera Systems", () => {
  it("1. Kinematics Derivation & Apex Hang: derives exact rise/fall gravity and reduces gravity near apex", () => {
    const kin = deriveFlapKinematics(66, 0.30, 1.55);
    assert.ok(Math.abs(kin.riseGravity - (2 * 66) / (0.30 * 0.30)) < 1e-6);
    assert.ok(Math.abs(kin.flapVelocity - -(2 * 66) / 0.30) < 1e-6);
    assert.ok(Math.abs(kin.fallGravity - kin.riseGravity * 1.55) < 1e-6);

    // بررسی شتاب گرانش در ۳ ناحیه: صعود، اوج (Apex Hang) و سقوط (عادی و گلاید)
    const gRise = computeEffectiveGravity(-220, kin, false);
    const gApex = computeEffectiveGravity(15, kin, false);
    const gFall = computeEffectiveGravity(200, kin, false);
    const gGlide = computeEffectiveGravity(200, kin, true);

    assert.equal(gRise, kin.riseGravity);
    assert.ok(gApex < gRise * 0.55, "Apex Hang should reduce gravity near |vy| < apexThresholdVy");
    assert.ok(gFall > gRise * 1.5, "Fall gravity should be asymmetric (1.55x rise gravity)");
    assert.ok(gGlide < gFall, "Hold-to-Glide should soften fall gravity");

    // بررسی رسیدن به ارتفاع اوج با Half-Step Verlet (بدون Apex Hang برای بررسی فرمول خالص)
    const pureKin = deriveFlapKinematics(66, 0.30, 1.55, 0, 1, 1);
    let bird = { y: 240, vy: pureKin.flapVelocity };
    const steps = Math.round(0.30 / FIXED_DT);
    for (let i = 0; i < steps; i++) {
      bird = stepBirdHalfVerlet(bird, FIXED_DT, pureKin, false);
    }
    const reachedHeight = 240 - bird.y;
    assert.ok(Math.abs(reachedHeight - 66) < 0.5, `Expected ~66px jump height, got ${reachedHeight}`);
    assert.ok(Math.abs(bird.vy) < 1e-3, `Expected vy ~ 0 at apex, got ${bird.vy}`);

    const easyKin = deriveKinematicsFromCfg(EASY_CFG);
    const normKin = deriveKinematicsFromCfg(NORMAL_CFG);
    assert.ok(easyKin.riseGravity < normKin.riseGravity);
  });

  it("2. Frame-Rate Independence & Fixed-Timestep Accumulator: matches 30 FPS vs 120 FPS and clamps Spiral of Death", () => {
    const kin = deriveKinematicsFromCfg(NORMAL_CFG);
    let state30: FixedStepAccumulator = {
      accumulator: 0,
      prevBird: { y: H / 2, vy: kin.flapVelocity },
      currBird: { y: H / 2, vy: kin.flapVelocity },
    };
    let state120: FixedStepAccumulator = {
      accumulator: 0,
      prevBird: { y: H / 2, vy: kin.flapVelocity },
      currBird: { y: H / 2, vy: kin.flapVelocity },
    };

    // شبیه‌سازی ۰.۵ ثانیه پرواز در ۳۰ هرتز (۱۵ فریم) در برابر ۱۲۰ هرتز (۶۰ فریم)
    for (let i = 0; i < 15; i++) {
      state30 = stepFixedPhysicsAccumulator(state30, 1 / 30, kin, false).nextState;
    }
    for (let i = 0; i < 60; i++) {
      state120 = stepFixedPhysicsAccumulator(state120, 1 / 120, kin, false).nextState;
    }

    assert.ok(
      Math.abs(state30.currBird.y - state120.currBird.y) < 1e-6,
      `30Hz (${state30.currBird.y}) and 120Hz (${state120.currBird.y}) must match identically`,
    );

    // بررسی گارد Spiral of Death در برابر پرش ناگهانی dt بزرگ (مثلاً 0.5s)
    const spikeRes = stepFixedPhysicsAccumulator(state30, 0.5, kin, false);
    assert.equal(spikeRes.stepsRun, MAX_PHYSICS_STEPS);

    // بررسی درون‌یابی خطی و پیش‌بینی قوس پرواز
    const mid = lerpBirdState({ y: 100, vy: -100 }, { y: 200, vy: 100 }, 0.5);
    assert.equal(mid.y, 150);
    assert.equal(mid.vy, 0);

    const arc = predictFlightTrajectory({ y: 220, vy: -180 }, kin, 160, 140, true, 5);
    assert.equal(arc.length, 5);
    assert.ok(arc[0]!.x > 140 && arc[4]!.x > arc[0]!.x);
  });

  it("3. Corner Correction / Edge Nudge: nudges grazing hits within ±10px of correct gap and rejects wrong hits", () => {
    const gaps: FlappyGap[] = [
      { y0: 60, y1: 150, text: "wrong-top", correct: false },
      { y0: 210, y1: 300, text: "correct-mid", correct: true },
      { y0: 350, y1: 430, text: "wrong-bot", correct: false },
    ];

    // ۱. عبور مستقیم از وسط دهانهٔ درست
    const direct = resolveGateWithCornerCorrection(255, gaps, CORNER_CORRECTION_PX);
    assert.equal(direct.ok, true);
    assert.equal(direct.nudged, false);
    assert.equal(direct.matchedGap?.text, "correct-mid");

    // ۲. برخورد لبه‌ای با لبهٔ بالایی دهانهٔ درست (فاصلهٔ ۷ پیکسل بیرون دهانه ≤ ۱۰ پیکسل)
    const topGraze = resolveGateWithCornerCorrection(203, gaps, CORNER_CORRECTION_PX);
    assert.equal(topGraze.ok, true);
    assert.equal(topGraze.nudged, true);
    assert.ok(topGraze.nudgedY > 210 && topGraze.nudgedY < 255);

    // ۳. برخورد لبه‌ای با لبهٔ پایینی دهانهٔ درست (فاصلهٔ ۸ پیکسل پایین‌تر از دهانه ≤ ۱۰ پیکسل)
    const botGraze = resolveGateWithCornerCorrection(308, gaps, CORNER_CORRECTION_PX);
    assert.equal(botGraze.ok, true);
    assert.equal(botGraze.nudged, true);
    assert.ok(botGraze.nudgedY < 300 && botGraze.nudgedY > 255);

    // ۴. برخورد با دهانهٔ غلط یا بدنهٔ دیوار با فاصلهٔ بیش از ۱۰ پیکسل
    const wrongGapHit = resolveGateWithCornerCorrection(105, gaps, CORNER_CORRECTION_PX);
    assert.equal(wrongGapHit.ok, false);
    assert.equal(wrongGapHit.nudged, false);

    const wallBodyHit = resolveGateWithCornerCorrection(185, gaps, CORNER_CORRECTION_PX);
    assert.equal(wallBodyHit.ok, false);
    assert.equal(wallBodyHit.nudged, false);
  });

  it("4. Camera Look-Ahead & Sky Biome Palettes: smooths lookAheadX exponentially and transitions sky biomes", () => {
    assert.equal(expSmoothFactor(6.5, 0), 0);
    const a60 = expSmoothFactor(6.5, 1 / 60);
    assert.ok(a60 > 0 && a60 < 1);

    assert.equal(getSkyBiomePalette(0).id, "dawn");
    assert.equal(getSkyBiomePalette(3).id, "amber");
    assert.equal(getSkyBiomePalette(6).id, "aurora");

    let cam = createInitialFlappyCamera();
    for (let i = 0; i < 20; i++) {
      cam = updateFlappyCamera(cam, 1 / 60, 140, 180, 260, 150, 6);
    }
    assert.ok(cam.lookAheadX > 10, `Expected positive lookAheadX at high speed/combo, got ${cam.lookAheadX}`);
    assert.ok(cam.camOffsetY > 0, "Bird above deadzone should shift camera offset smoothly");
    assert.ok(cam.trail.length > 0, "Combo >= 2 should spawn wing trail particles");

    const shaken = addCameraTrauma(cam, 0.6);
    assert.ok(shaken.trauma >= 0.6);
  });
});
