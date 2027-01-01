/**
 * enemy-tactics.ts — موتور تصمیم‌گیری مطلوبیت (`Utility-AI`)، فرمان‌دهی `Seek / Arrive` (`Steering Behaviors`),
 * حسگر تهدید رتیکل بازیکن (`Aim-Threat Evasion`) و سنگرگیری پشت ستون‌ها (`Cover Waypoint Selection`) برای پهپاد.
 * مبتنی بر اسکیل‌های `.agents/skills/game-ai` (`Pattern 3`) و `.agents/skills/ai-behavior-trees-utility-ai`.
 */

export const AIM_THREAT_THRESHOLD_S = 0.35;
export const JUKE_COOLDOWN_S = 3.0;
export const JUKE_IMPULSE_VX = 5.8;
export const JUKE_DECAY_RATE = 4.5;

export interface Vec2XZ {
  x: number;
  z: number;
}

export interface CoverPillarSpec {
  x: number;
  z: number;
}

export interface DroneTacticalContext {
  isAimedAtDrone?: boolean;
  hasLoS?: boolean;
  coverPillars?: ReadonlyArray<CoverPillarSpec>;
  playerHearts?: number;
}

export type DroneTacticalIntent = "evade" | "cover" | "pressure";

export interface DroneUtilityEvaluation {
  dominantIntent: DroneTacticalIntent;
  stalkDurationMult: number;
  chargeSpeedMult: number;
  scores: {
    evade: number;
    cover: number;
    pressure: number;
  };
}

/** محدود کردن طول بردار ۲بعدی (`limit_length` از اسکیل `game-ai` Pattern 3) */
export function limitVec2XZ(v: Vec2XZ, maxLen: number): Vec2XZ {
  const len = Math.hypot(v.x, v.z);
  if (len <= 1e-6 || len <= maxLen) return { x: v.x, z: v.z };
  const s = maxLen / len;
  return { x: v.x * s, z: v.z * s };
}

/** فرمان‌دهی `Seek`: شتاب به سمت هدف با حداکثر سرعت (`game-ai` Pattern 3) */
export function steerSeek2D(
  pos: Vec2XZ,
  vel: Vec2XZ,
  target: Vec2XZ,
  maxSpeed: number,
  maxForce: number,
): Vec2XZ {
  const dx = target.x - pos.x;
  const dz = target.z - pos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) return limitVec2XZ({ x: -vel.x, z: -vel.z }, maxForce);
  const desiredX = (dx / dist) * maxSpeed;
  const desiredZ = (dz / dist) * maxSpeed;
  return limitVec2XZ({ x: desiredX - vel.x, z: desiredZ - vel.z }, maxForce);
}

/** فرمان‌دهی `Arrive`: کاهش نرم سرعت درون `slowRadius` برای توقف تمیز روی نقطهٔ سنگر (`game-ai` Pattern 3) */
export function steerArrive2D(
  pos: Vec2XZ,
  vel: Vec2XZ,
  target: Vec2XZ,
  maxSpeed: number,
  maxForce: number,
  slowRadius: number = 1.8,
): Vec2XZ {
  const dx = target.x - pos.x;
  const dz = target.z - pos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-3) return limitVec2XZ({ x: -vel.x, z: -vel.z }, maxForce);
  const rampedSpeed = maxSpeed * Math.min(dist / Math.max(0.1, slowRadius), 1.0);
  const desiredX = (dx / dist) * rampedSpeed;
  const desiredZ = (dz / dist) * rampedSpeed;
  return limitVec2XZ({ x: desiredX - vel.x, z: desiredZ - vel.z }, maxForce);
}

/** انتخاب نزدیک‌ترین نقطهٔ سنگر پشت ستون‌های نقشه نسبت به موقعیت بازیکن */
export function pickNearestCoverWaypoint(
  dronePos: Vec2XZ,
  playerPos: Vec2XZ,
  pillars: ReadonlyArray<CoverPillarSpec> = [],
): Vec2XZ | null {
  if (pillars.length === 0) return null;
  let bestPillar: CoverPillarSpec | null = null;
  let bestDistSq = Infinity;
  for (let i = 0; i < pillars.length; i++) {
    const p = pillars[i]!;
    const dSq = (p.x - dronePos.x) ** 2 + (p.z - dronePos.z) ** 2;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestPillar = p;
    }
  }
  if (!bestPillar) return null;
  const awayX = bestPillar.x - playerPos.x;
  const awayZ = bestPillar.z - playerPos.z;
  const awayLen = Math.hypot(awayX, awayZ) || 1;
  return {
    x: bestPillar.x + (awayX / awayLen) * 0.85,
    z: bestPillar.z + (awayZ / awayLen) * 0.85,
  };
}

/** امتیازدهی مطلوبیت (`Utility-AI`) برای انتخاب نیت لحظه‌ای پهپاد (`evade`, `cover`, `pressure`) */
export function evaluateDroneTacticalUtility(args: {
  phase: string;
  wave: number;
  aimExposureSec: number;
  jukeCooldownSec: number;
  hasLoS: boolean;
  playerHearts?: number;
}): DroneUtilityEvaluation {
  const { phase, wave, aimExposureSec, jukeCooldownSec, hasLoS, playerHearts = 3 } = args;

  const evade =
    jukeCooldownSec <= 0 && aimExposureSec >= AIM_THREAT_THRESHOLD_S
      ? Math.min(1, 0.78 + (aimExposureSec - AIM_THREAT_THRESHOLD_S) * 0.5)
      : Math.min(0.45, aimExposureSec / AIM_THREAT_THRESHOLD_S * 0.4);

  const cover =
    phase === "cooldown" || phase === "flee"
      ? 0.82
      : !hasLoS && phase === "stalk"
        ? 0.64
        : 0.22;

  const waveFactor = Math.min(0.35, Math.max(0, wave - 1) * 0.06);
  const mercyMod = playerHearts <= 1 ? -0.12 : 0;
  const pressure = Math.max(0.2, Math.min(1, 0.55 + waveFactor + (hasLoS ? 0.12 : -0.1) + mercyMod));

  let dominantIntent: DroneTacticalIntent = "pressure";
  if (evade >= cover && evade >= pressure && evade >= 0.7) dominantIntent = "evade";
  else if (cover >= pressure && cover >= 0.6) dominantIntent = "cover";

  return {
    dominantIntent,
    stalkDurationMult: playerHearts <= 1 ? 1.15 : Math.max(0.78, 1.0 - waveFactor * 0.35),
    chargeSpeedMult: dominantIntent === "pressure" ? 1.12 : 1.0,
    scores: { evade, cover, pressure },
  };
}

/** گام بروزرسانی حسگر تهدید رتیکل و محاسبهٔ تکانهٔ جاخالی جانبی (`Evasive Juke`) */
export function stepAimThreatEvasion(
  state: { aimExposureSec: number; jukeCooldownSec: number; jukeVx: number; jukeCount: number },
  droneX: number,
  isAimedAtDrone: boolean,
  dt: number,
): { triggeredJuke: boolean; jukeVx: number } {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  state.jukeCooldownSec = Math.max(0, state.jukeCooldownSec - safeDt);
  state.jukeVx *= Math.exp(-JUKE_DECAY_RATE * safeDt);
  if (Math.abs(state.jukeVx) < 0.02) state.jukeVx = 0;

  if (isAimedAtDrone) {
    state.aimExposureSec += safeDt;
  } else {
    state.aimExposureSec = Math.max(0, state.aimExposureSec - safeDt * 2.2);
  }

  if (state.aimExposureSec >= AIM_THREAT_THRESHOLD_S && state.jukeCooldownSec <= 0) {
    const dir = droneX > 0.4 ? -1 : droneX < -0.4 ? 1 : (state.jukeCount % 2 === 0 ? 1 : -1);
    state.jukeVx = dir * JUKE_IMPULSE_VX;
    state.jukeCooldownSec = JUKE_COOLDOWN_S;
    state.aimExposureSec = 0;
    state.jukeCount += 1;
    return { triggeredJuke: true, jukeVx: state.jukeVx };
  }

  return { triggeredJuke: false, jukeVx: state.jukeVx };
}
