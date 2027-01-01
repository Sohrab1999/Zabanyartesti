/**
 * flight-physics.ts — موتور خالص فیزیک پرواز «فلپی گزینش» (فاز ۱ نقشهٔ راه).
 * پیاده‌سازی فرمول‌های سینماتیک پرش (`g = 2h/t²`, `v0 = -2h/t`)، مکث در اوج (`Apex Hang Time`)،
 * انتگرال‌گیری نیم‌گام (`Half-Step Velocity Verlet`)، انبارهٔ گام ثابت با درون‌یابی رندر
 * (`Fixed-Timestep Accumulator + Render Interpolation`) و اصلاح لبهٔ دروازه (`Corner Correction`).
 */

import {
  APEX_THRESHOLD_VY, BIRD_R, CORNER_CORRECTION_PX, FIXED_DT, MAX_PHYSICS_STEPS,
  type BirdState, type Cfg, type FixedStepAccumulator, type FlappyGap,
  type FlightKinematicsConfig, type GateResolutionResult,
} from "./types";

/** استخراج پارامترهای فیزیک پرش از ارتفاع اوج (پیکسل) و زمان رسیدن به اوج (ثانیه) */
export function deriveFlapKinematics(
  jumpHeightPx: number,
  timeToApexSec: number,
  fallMultiplier: number = 1.55,
  apexThresholdVy: number = APEX_THRESHOLD_VY,
  apexGravityMult: number = 0.48,
  glideFallMult: number = 0.72,
  maxFallSpeed: number = 620,
): FlightKinematicsConfig {
  const safeT = Math.max(0.08, timeToApexSec);
  const safeH = Math.max(12, jumpHeightPx);
  const riseGravity = (2 * safeH) / (safeT * safeT);
  const flapVelocity = -(2 * safeH) / safeT;
  const fallGravity = riseGravity * Math.max(1, fallMultiplier);

  return {
    jumpHeightPx: safeH, timeToApexSec: safeT, riseGravity, fallGravity, flapVelocity,
    fallMultiplier, apexThresholdVy, apexGravityMult, glideFallMult, maxFallSpeed,
  };
}

/** ساخت پیکربندی سینماتیک از روی `NORMAL_CFG` یا `EASY_CFG` */
export function deriveKinematicsFromCfg(cfg: Cfg): FlightKinematicsConfig {
  return deriveFlapKinematics(cfg.jumpHeightPx, cfg.timeToApexSec, cfg.fallMultiplier);
}

/** محاسبهٔ شتاب گرانش لحظه‌ای با اعمال مکث اوج (`Apex Hang`)، سقوط نامتقارن و گلاید */
export function computeEffectiveGravity(
  vy: number,
  kin: FlightKinematicsConfig,
  isGliding: boolean = false,
): number {
  if (Math.abs(vy) < kin.apexThresholdVy) return kin.riseGravity * kin.apexGravityMult;
  if (vy > 0) return kin.fallGravity * (isGliding ? kin.glideFallMult : 1);
  return kin.riseGravity;
}

/** انتگرال‌گیری نیم‌گام (`Half-Step Velocity Verlet`) برای رسیدن دقیق به ارتفاع اوج طراحی‌شده */
export function stepBirdHalfVerlet(
  bird: BirdState,
  dt: number,
  kin: FlightKinematicsConfig,
  isGliding: boolean = false,
): BirdState {
  const g1 = computeEffectiveGravity(bird.vy, kin, isGliding);
  const midVy = Math.min(bird.vy + 0.5 * g1 * dt, kin.maxFallSpeed);
  const nextY = bird.y + midVy * dt;
  const g2 = computeEffectiveGravity(midVy, kin, isGliding);
  const nextVy = Math.min(midVy + 0.5 * g2 * dt, kin.maxFallSpeed);
  return { y: nextY, vy: nextVy };
}

/** درون‌یابی خطی بین وضعیت قبلی و فعلی فیزیک برای حذف لرزش در نرخ‌های فریم نامنظم */
export function lerpBirdState(prev: BirdState, curr: BirdState, alpha: number): BirdState {
  const a = Math.max(0, Math.min(1, alpha));
  return { y: prev.y + (curr.y - prev.y) * a, vy: prev.vy + (curr.vy - prev.vy) * a };
}

/** اجرای حلقهٔ انبارهٔ گام ثابت (`Fixed-Timestep Accumulator`) با سقف ضد مارپیچ مرگ (`MAX_PHYSICS_STEPS`) */
export function stepFixedPhysicsAccumulator(
  state: FixedStepAccumulator,
  renderDt: number,
  kin: FlightKinematicsConfig,
  isGliding: boolean = false,
  onSubstep?: (dt: number, currBird: BirdState) => BirdState | void,
): { nextState: FixedStepAccumulator; interpolatedBird: BirdState; stepsRun: number } {
  const clampedDt = Math.min(Math.max(0, renderDt), FIXED_DT * MAX_PHYSICS_STEPS);
  let accumulator = state.accumulator + clampedDt;
  let prevBird = state.prevBird, currBird = state.currBird, stepsRun = 0;

  while (accumulator >= FIXED_DT && stepsRun < MAX_PHYSICS_STEPS) {
    prevBird = { ...currBird };
    currBird = stepBirdHalfVerlet(currBird, FIXED_DT, kin, isGliding);
    if (onSubstep) {
      const overridden = onSubstep(FIXED_DT, currBird);
      if (overridden) currBird = overridden;
    }
    accumulator -= FIXED_DT;
    stepsRun += 1;
  }

  const alpha = accumulator / FIXED_DT;
  return {
    nextState: { accumulator, prevBird, currBird },
    interpolatedBird: lerpBirdState(prevBird, currBird, alpha),
    stepsRun,
  };
}

/** پیش‌بینی قوس حرکتی پرنده در چند گام آینده برای رسم نقطه‌چین راهنمای هدف‌گیری */
export function predictFlightTrajectory(
  bird: BirdState,
  kin: FlightKinematicsConfig,
  speedX: number,
  birdX: number,
  isGliding: boolean = false,
  pointsCount: number = 5,
  stepSec: number = 0.055,
): Array<{ x: number; y: number }> {
  const points: Array<{ x: number; y: number }> = [];
  let simBird = { ...bird };
  for (let i = 1; i <= pointsCount; i++) {
    simBird = stepBirdHalfVerlet(simBird, stepSec, kin, isGliding);
    points.push({ x: birdX + speedX * stepSec * i, y: simBird.y });
  }
  return points;
}

/** ارزیابی عبور پرنده از دروازه همراه با اصلاح لبه (`Corner Correction / Nudge`) */
export function resolveGateWithCornerCorrection(
  birdY: number,
  gaps: readonly FlappyGap[],
  cornerTolerancePx: number = CORNER_CORRECTION_PX,
): GateResolutionResult {
  const directGap = gaps.find((g) => birdY >= g.y0 && birdY <= g.y1) ?? null;
  if (directGap !== null) {
    return { ok: directGap.correct, matchedGap: directGap, nudged: false, nudgedY: birdY };
  }

  const correctGap = gaps.find((g) => g.correct) ?? null;
  if (correctGap !== null && cornerTolerancePx > 0) {
    const topClipDist = correctGap.y0 - birdY;
    const bottomClipDist = birdY - correctGap.y1;
    const safePad = Math.min(BIRD_R + 2, (correctGap.y1 - correctGap.y0) * 0.35);

    if (topClipDist > 0 && topClipDist <= cornerTolerancePx) {
      return { ok: true, matchedGap: correctGap, nudged: true, nudgedY: correctGap.y0 + safePad };
    }
    if (bottomClipDist > 0 && bottomClipDist <= cornerTolerancePx) {
      return { ok: true, matchedGap: correctGap, nudged: true, nudgedY: correctGap.y1 - safePad };
    }
  }

  return { ok: false, matchedGap: null, nudged: false, nudgedY: birdY };
}
