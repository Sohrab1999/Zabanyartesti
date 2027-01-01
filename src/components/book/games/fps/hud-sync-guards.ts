/**
 * hud-sync-guards.ts — نگهبان‌های برابری تفاضلی (`Differential / Epsilon Equality Guards`) و تایمر ثانیه‌شمار (`V6-OPT-5.2` · `V6-OPT-5.3`)
 * جلوگیری از Re-render شدن کل درخت ری‌اکت و بوم `<Canvas>` در اثر تیک‌های ۱۵۰ms رادار و ۲۰۰ms تایمر.
 */

import type { RadarPoint } from "./hud-radar";
import type { SceneBridge } from "./types";

export type OffscreenHintList = SceneBridge["screenHints"];

export interface RadarHudState {
  px: number;
  pz: number;
  yaw: number;
  points: RadarPoint[];
  jammed: boolean;
}

/** `V6-OPT-5.2`: بررسی برابری نشانگرهای خارج از کادر برای جلوگیری از تخصیص `[]` جدید در هر تیک ۱۵۰ms */
export function areOffscreenHintsEqual(
  prev: OffscreenHintList,
  next: OffscreenHintList,
  eps = 0.015,
): boolean {
  if (prev === next) return true;
  if (prev.length === 0 && next.length === 0) return true;
  if (prev.length !== next.length) return false;

  for (let i = 0; i < prev.length; i++) {
    const a = prev[i]!;
    const b = next[i]!;
    if (
      a.id !== b.id ||
      a.side !== b.side ||
      Boolean(a.isGolden) !== Boolean(b.isGolden) ||
      Math.abs(a.x - b.x) > eps ||
      Math.abs(a.y - b.y) > eps
    ) {
      return false;
    }
  }
  return true;
}

/** `V6-OPT-5.2`: استخراج نشانگرهای خارج از کادر با بازگرداندن مرجع قبلی در صورت عدم تغییر */
export function selectNextOffscreenHints(
  prev: OffscreenHintList,
  screenHints: OffscreenHintList,
): OffscreenHintList {
  let offscreenCount = 0;
  for (let i = 0; i < screenHints.length; i++) {
    if (screenHints[i]!.side !== null) offscreenCount += 1;
  }
  if (offscreenCount === 0 && prev.length === 0) {
    return prev;
  }
  const next: OffscreenHintList = [];
  for (let i = 0; i < screenHints.length; i++) {
    const h = screenHints[i]!;
    if (h.side !== null) {
      next.push({
        id: h.id,
        x: h.x,
        y: h.y,
        side: h.side,
        isGolden: h.isGolden,
        wx: h.wx,
        wz: h.wz,
      });
    }
  }
  return areOffscreenHintsEqual(prev, next) ? prev : next;
}

/** `V6-OPT-5.2`: بررسی برابری وضعیت رادار قطبی با تلرانس اپسیلون (`yaw: 0.02 rad`, `pos: 0.02m`) */
export function isRadarStateEqual(
  prev: RadarHudState,
  next: RadarHudState,
  posEps = 0.02,
  yawEps = 0.02,
  pointEps = 0.04,
): boolean {
  if (prev === next) return true;
  if (prev.jammed !== next.jammed) return false;
  if (Math.abs(prev.px - next.px) > posEps) return false;
  if (Math.abs(prev.pz - next.pz) > posEps) return false;
  if (Math.abs(prev.yaw - next.yaw) > yawEps) return false;
  if (prev.points.length !== next.points.length) return false;

  for (let i = 0; i < prev.points.length; i++) {
    const a = prev.points[i]!;
    const b = next.points[i]!;
    if (
      a.kind !== b.kind ||
      Math.abs(a.x - b.x) > pointEps ||
      Math.abs(a.z - b.z) > pointEps
    ) {
      return false;
    }
  }
  return true;
}

export interface QuestionTimerStepResult {
  nextRemaining: number;
  nextWholeSeconds: number;
  expired: boolean;
}

/**
 * `V6-OPT-5.3`: گام تایمر سؤال با دقت کسری (`0.2s` / `0.1s`) در `qLeftRef`
 * و خروجی عدد صحیح ثانیه (`nextWholeSeconds`) تا نمایشگر هدر فقط هر ۱ ثانیه یک‌بار Re-render شود.
 */
export function stepQuestionTimer(
  currentRemaining: number,
  dtSec = 0.2,
): QuestionTimerStepResult {
  if (currentRemaining <= 0.25) {
    return {
      nextRemaining: 0,
      nextWholeSeconds: 0,
      expired: true,
    };
  }
  const nextRemaining = Math.max(0, Math.round((currentRemaining - dtSec) * 10) / 10);
  const nextWholeSeconds = Math.ceil(nextRemaining);
  return {
    nextRemaining,
    nextWholeSeconds,
    expired: false,
  };
}
