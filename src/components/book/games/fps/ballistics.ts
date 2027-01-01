/**
 * ballistics.ts — موتور خالص بالستیک، دقت تیر اول (`First-Shot Accuracy`)، انباشت بلوم (`Dynamic Bloom`),
 * توزیع دیسکی پراکندگی (`Uniform Disc Cone Spread`)، الگوی لگد قابل یادگیری (`Learnable Recoil Pattern`),
 * بازگشت خودکار لگد (`Recoil Offset Recovery`)، ساچمه‌های شاتگان (`Multi-Pellet Choke`) و افت برد (`Falloff`).
 * مبتنی بر اسکیل `.agents/skills/fps-shooter` (`SKILL.md` و `references/shooting-and-feel.md` §1–§4).
 */

import { MOVE_SPEED } from "./constants";
import type { SceneBridge, WeaponId } from "./types";
import type { WeaponSpec } from "./weapons";

export const MAX_BLOOM_RAD = 0.052;
export const BLOOM_PER_SHOT_RAD = 0.0095;
export const BLOOM_RECOVER_RATE = 0.038;
export const RECOIL_RECOVER_RATE = 7.5;
export const PATTERN_RESET_SEC = 0.42;
export const SHOTGUN_PELLET_COUNT = 6;

export interface RecoilStep {
  pitch: number;
  yaw: number;
}

/** الگوهای لگد قابل یادگیری و غیرتصادفی برای هر کلاس سلاح (`fps-shooter` §4) */
export const RECOIL_PATTERNS: Record<WeaponId, ReadonlyArray<RecoilStep>> = {
  rifle: [
    { pitch: 0.011, yaw: 0.0 }, { pitch: 0.013, yaw: 0.003 },
    { pitch: 0.014, yaw: -0.004 }, { pitch: 0.015, yaw: 0.005 },
    { pitch: 0.013, yaw: 0.006 }, { pitch: 0.011, yaw: -0.006 },
    { pitch: 0.010, yaw: -0.004 }, { pitch: 0.009, yaw: 0.003 },
  ],
  smg: [
    { pitch: 0.007, yaw: 0.002 }, { pitch: 0.008, yaw: -0.003 },
    { pitch: 0.009, yaw: 0.005 }, { pitch: 0.009, yaw: -0.006 },
    { pitch: 0.008, yaw: 0.007 }, { pitch: 0.007, yaw: -0.007 },
  ],
  shotgun: [
    { pitch: 0.022, yaw: 0.003 }, { pitch: 0.024, yaw: -0.004 }, { pitch: 0.025, yaw: 0.004 },
  ],
  sniper: [
    { pitch: 0.018, yaw: 0.0 }, { pitch: 0.020, yaw: 0.002 },
  ],
};

/** نمونه‌برداری یکنواخت درون دیسک مخروط پراکندگی (`r = spread * sqrt(u), theta = 2*PI*v`) */
export function sampleConeSpread(
  spreadRad: number,
  u: number = Math.random(),
  v: number = Math.random(),
): { dx: number; dy: number } {
  if (spreadRad <= 0) return { dx: 0, dy: 0 };
  const r = spreadRad * Math.sqrt(Math.max(0, Math.min(1, u)));
  const theta = Math.max(0, Math.min(1, v)) * Math.PI * 2;
  return { dx: r * Math.cos(theta), dy: r * Math.sin(theta) };
}

/** محاسبهٔ شعاع پراکندگی لحظه‌ای گلوله با تضمین دقت ۱۰۰٪ تیر اول (`First-Shot Accuracy`) */
export function computeShotSpreadRad(args: {
  weapon: WeaponSpec;
  moveSpeed: number;
  crouchOrSlide: boolean;
  scoping: boolean;
  holdingBreath: boolean;
  adsSpreadMult: number;
  synergyMoveSpreadMult: number;
  burstShotIndex: number;
  bloomAccum: number;
}): number {
  const {
    weapon, moveSpeed, crouchOrSlide, scoping, holdingBreath,
    adsSpreadMult, synergyMoveSpreadMult, burstShotIndex, bloomAccum,
  } = args;

  if (scoping && holdingBreath && weapon.id !== "shotgun") return 0;

  const moveFactor = Math.min(1.6, Math.max(0, moveSpeed) / MOVE_SPEED);
  const stanceMult = crouchOrSlide ? 0.68 : 1.0;
  const moveSpread = moveFactor * 0.024 * weapon.spreadMove * stanceMult * synergyMoveSpreadMult;

  if (burstShotIndex === 0 && moveFactor < 0.12 && weapon.id !== "shotgun") return 0;

  const shotgunBase = weapon.id === "shotgun" ? 0.022 : 0;
  const totalRaw = shotgunBase + moveSpread + Math.max(0, bloomAccum);
  return scoping ? totalRaw * adsSpreadMult : totalRaw;
}

/** تولید آفست‌های ۶ ساچمهٔ شاتگان در الگوی حلقهٔ چوک (`1` مرکزی + `5` محیطی) */
export function generateShotgunPelletOffsets(
  baseSpreadRad: number,
  pelletCount: number = SHOTGUN_PELLET_COUNT,
): Array<{ dx: number; dy: number }> {
  const count = Math.max(1, pelletCount);
  const offsets: Array<{ dx: number; dy: number }> = [{ dx: 0, dy: 0 }];
  const ringRadius = Math.max(0.014, baseSpreadRad);
  const ringCount = count - 1;
  for (let i = 0; i < ringCount; i++) {
    const angle = (i / ringCount) * Math.PI * 2 + 0.25;
    offsets.push({ dx: Math.cos(angle) * ringRadius, dy: Math.sin(angle) * ringRadius });
  }
  return offsets;
}

/** منحنی افت/تقویت برد بر حسب فاصلهٔ هدف (`fps-shooter/references/shooting-and-feel.md` §3) */
export function computeRangeFalloffMultiplier(weaponId: WeaponId, distanceMeters: number): number {
  const d = Math.max(0, distanceMeters);
  if (weaponId === "shotgun") {
    if (d <= 7) return 1.15;
    if (d >= 22) return 0.65;
    return 1.15 - ((d - 7) / 15) * 0.50;
  }
  if (weaponId === "smg") {
    if (d <= 10) return 1.08;
    if (d >= 26) return 0.78;
    return 1.08 - ((d - 10) / 16) * 0.30;
  }
  if (weaponId === "sniper") {
    if (d <= 8) return 0.95;
    if (d >= 16) return 1.20;
    return 0.95 + ((d - 8) / 8) * 0.25;
  }
  if (d <= 16) return 1.0;
  if (d >= 32) return 0.85;
  return 1.0 - ((d - 16) / 16) * 0.15;
}

/** ثبت شلیک در وضعیت بالستیک پل (`SceneBridge`) و استخراج لگد الگو‌محور + بلوم */
export function applyWeaponShotBallistics(
  b: SceneBridge,
  weapon: WeaponSpec,
  recoilMult: number,
  nowSec: number = 0,
): { pitchKick: number; yawKick: number; burstIndex: number } {
  const lastShotSec = b.lastBallisticShotAt ?? -10;
  const elapsed = nowSec > 0 && lastShotSec >= 0 ? nowSec - lastShotSec : 0;
  const resetBurst = elapsed > PATTERN_RESET_SEC;
  const idx = resetBurst ? 0 : (b.burstShotIndex ?? 0);
  const pattern = RECOIL_PATTERNS[weapon.id] ?? RECOIL_PATTERNS.rifle;
  const step = pattern[Math.min(idx, pattern.length - 1)] ?? { pitch: 0.012, yaw: 0 };

  const pitchKick = step.pitch * weapon.recoilKick * recoilMult;
  const yawKick = step.yaw * weapon.recoilKick * recoilMult;

  b.recoilOffsetPitch = Math.min(0.24, (b.recoilOffsetPitch ?? 0) + pitchKick);
  b.recoilOffsetYaw = Math.max(-0.14, Math.min(0.14, (b.recoilOffsetYaw ?? 0) + yawKick));
  b.bloomAccum = Math.min(MAX_BLOOM_RAD, (resetBurst ? 0 : (b.bloomAccum ?? 0)) + BLOOM_PER_SHOT_RAD * weapon.spreadMove);
  b.burstShotIndex = idx + 1;
  if (nowSec > 0) b.lastBallisticShotAt = nowSec;
  return { pitchKick, yawKick, burstIndex: idx };
}

/** گام بازگشت نرم افست لگد (`Recoil Offset Recovery`) و کاهش بلوم در هر فریم (`stepPlayer`) */
export function stepWeaponBloomAndRecoil(b: SceneBridge, dt: number, nowSec: number = 0): void {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  if (safeDt <= 0) return;

  b.bloomAccum = Math.max(0, (b.bloomAccum ?? 0) - BLOOM_RECOVER_RATE * safeDt);
  const lastShotSec = b.lastBallisticShotAt ?? -10;
  if (nowSec > 0 && nowSec - lastShotSec > PATTERN_RESET_SEC) b.burstShotIndex = 0;

  const prevPitchOff = b.recoilOffsetPitch ?? 0, prevYawOff = b.recoilOffsetYaw ?? 0;
  if (Math.abs(prevPitchOff) > 1e-5 || Math.abs(prevYawOff) > 1e-5) {
    const decay = Math.exp(-RECOIL_RECOVER_RATE * safeDt);
    const nextPitchOff = prevPitchOff * decay, nextYawOff = prevYawOff * decay;
    if (!b.triggerHeld) {
      b.pitch = Math.max(-0.62, b.pitch - (prevPitchOff - nextPitchOff));
      b.yaw -= prevYawOff - nextYawOff;
    }
    b.recoilOffsetPitch = Math.abs(nextPitchOff) < 1e-4 ? 0 : nextPitchOff;
    b.recoilOffsetYaw = Math.abs(nextYawOff) < 1e-4 ? 0 : nextYawOff;
  }
}
