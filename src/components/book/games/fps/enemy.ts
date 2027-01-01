"use client";

/**
 * enemy — ماشین حالت متناهی (FSM) پهپاد تعقیب‌گر مجهز به لایهٔ تاکتیکی `Utility-AI & Steering` (فاز ۲).
 *
 * چرخهٔ فازها:
 *   - `off`: غیرفعال (در موج ۱ یا دشواری آسان `speedMult === 0`)
 *   - `patrol` / `stalk`: گشت، حرکت `Arrive` و واکنش جاخالی (`Aim-Threat Juke`) در برابر رتیکل بازیکن
 *   - `charge`: قفل لیزر اخطار روی بازیکن پیش از شلیک قفس
 *   - `throw`: لحظهٔ رهاسازی قفس واژه
 *   - `cooldown` / `flee`: استراحت کوتاه پس از پرتاب همراه با پناه گرفتن پشت نزدیک‌ترین ستون نقشه
 */

import type { Difficulty } from "./constants";
import {
  evaluateDroneTacticalUtility,
  pickNearestCoverWaypoint,
  steerArrive2D,
  stepAimThreatEvasion,
  type DroneTacticalContext,
  type DroneTacticalIntent,
} from "./enemy-tactics";

export type EnemyPhase =
  | "off"
  | "patrol"
  | "stalk"
  | "charge"
  | "throw"
  | "cooldown"
  | "flee";

export const ENEMY_STALK_DELAY: Record<Exclude<Difficulty, "easy">, number> = {
  normal: 2.6,
  hard: 1.7,
};

export const ENEMY_CHARGE_S: Record<Exclude<Difficulty, "easy">, number> = {
  normal: 1.1,
  hard: 0.75,
};

export const ENEMY_THROW_CD: Record<Exclude<Difficulty, "easy">, number> = {
  normal: 9,
  hard: 6,
};

export const ENEMY_LOST_S: Record<Exclude<Difficulty, "easy">, number> = {
  normal: 0.9,
  hard: 0.6,
};

export interface EnemyState {
  phase: EnemyPhase;
  pos: { x: number; y: number; z: number };
  vel: { x: number; z: number };
  origin: { x: number; y: number; z: number };
  wave: number;
  speedMult: number;
  t: number;
  phaseTimer: number;
  aimExposureSec: number;
  jukeCooldownSec: number;
  jukeVx: number;
  jukeCount: number;
  tacticalIntent: DroneTacticalIntent;
}

/** ساخت وضعیت اولیهٔ پهپاد در شروع هر سؤال */
export function createEnemyState(
  wave: number,
  speedMult: number,
  origin: { x: number; y: number; z: number } = { x: 0, y: 2.55, z: -2.2 },
): EnemyState {
  const active = wave >= 2 && speedMult > 0;
  return {
    phase: active ? "stalk" : "off",
    pos: { ...origin },
    vel: { x: 0, z: 0 },
    origin: { ...origin },
    wave,
    speedMult,
    t: 0,
    phaseTimer: 0,
    aimExposureSec: 0,
    jukeCooldownSec: 0,
    jukeVx: 0,
    jukeCount: 0,
    tacticalIntent: "pressure",
  };
}

/** گام پیشرفت FSM و فرمان‌دهی تاکتیکی پهپاد در هر فریم — خروجی: فاز لحظه‌ای پهپاد */
export function stepEnemy(
  st: EnemyState,
  playerPos: { x: number; y: number; z: number },
  dt: number,
  ctx?: DroneTacticalContext,
): EnemyPhase {
  if (st.phase === "off" || st.speedMult <= 0) {
    st.phase = "off";
    return "off";
  }

  const safeDt = Math.min(dt, 0.05);
  st.t += safeDt * st.speedMult;
  st.phaseTimer += safeDt * st.speedMult;

  const isAimed = Boolean(ctx?.isAimedAtDrone);
  const hasLoS = ctx?.hasLoS ?? true;
  const evasion = stepAimThreatEvasion(st, st.pos.x, isAimed, safeDt);
  const utility = evaluateDroneTacticalUtility({
    phase: st.phase,
    wave: st.wave,
    aimExposureSec: st.aimExposureSec,
    jukeCooldownSec: st.jukeCooldownSec,
    hasLoS,
    playerHearts: ctx?.playerHearts,
  });
  st.tacticalIntent = utility.dominantIntent;

  // تعیین نقطهٔ هدف حرکت بر اساس نیت تاکتیکی (سنگرگیری در cooldown در برابر نیم‌کمان تهاجمی در stalk)
  const swayAmp = Math.min(5.2, 2.8 + st.wave * 0.35);
  let targetX = st.origin.x * 0.35 + playerPos.x * 0.25 + Math.sin(st.t * 0.95) * swayAmp;
  let targetZ = st.origin.z + Math.cos(st.t * 0.65) * 1.15;

  if (utility.dominantIntent === "cover" && ctx?.coverPillars && ctx.coverPillars.length > 0) {
    const coverPt = pickNearestCoverWaypoint(st.pos, playerPos, ctx.coverPillars);
    if (coverPt) {
      targetX = coverPt.x;
      targetZ = coverPt.z;
    }
  }

  const steer = steerArrive2D(
    st.pos,
    st.vel ?? { x: 0, z: 0 },
    { x: targetX, z: targetZ },
    4.6 * st.speedMult,
    14.0,
    1.6,
  );
  st.vel = {
    x: (st.vel?.x ?? 0) + steer.x * safeDt,
    z: (st.vel?.z ?? 0) + steer.z * safeDt,
  };

  st.pos.x = Math.max(-6.8, Math.min(6.8, st.pos.x + (st.vel.x + evasion.jukeVx) * safeDt));
  st.pos.z = Math.max(-5.5, Math.min(2.2, st.pos.z + st.vel.z * safeDt));

  if (st.phase === "stalk" || st.phase === "patrol") {
    const baseStalk = Math.max(2.1, 4.2 - st.wave * 0.28);
    if (st.phaseTimer >= baseStalk * utility.stalkDurationMult) {
      st.phase = "charge";
      st.phaseTimer = 0;
    }
  } else if (st.phase === "charge") {
    if (st.phaseTimer >= 1.15 / utility.chargeSpeedMult) {
      st.phase = "throw";
      st.phaseTimer = 0;
    }
  } else if (st.phase === "throw") {
    if (st.phaseTimer >= 0.22) {
      st.phase = "cooldown";
      st.phaseTimer = 0;
    }
  } else if (st.phase === "cooldown" || st.phase === "flee") {
    if (st.phaseTimer >= 2.4) {
      st.phase = "stalk";
      st.phaseTimer = 0;
    }
  }

  return st.phase;
}
