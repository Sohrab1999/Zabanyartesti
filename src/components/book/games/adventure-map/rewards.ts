/**
 * rewards — منطق خالص تکمیل مرحله، بازپخش با حفظ بیشینهٔ ستاره (`Math.max`)،
 * محاسبهٔ XP ضدتقلب و تشخیص بازشدن جایگاه جدید یادگار (فاز ۱ نسل دوم نقشه ماجراجویی).
 */

import { isStageUnlocked } from "./engine";
import { detectUnlockedRelicSlot } from "./relics";
import { TOTAL_STAGES, type AdventureProgress } from "./types";

export const FIRST_CLEAR_BASE_XP = 15;
export const FIRST_CLEAR_PER_STAR_XP = 5;
export const REPLAY_STAR_UPGRADE_XP = 6;
export const FULL_CAMPAIGN_BONUS_XP = 25;

export interface StageCompletionOutcome {
  nextProgress: AdventureProgress;
  prevDone: boolean;
  prevStars: number;
  bestStarsForStage: number;
  xpGained: number;
  unlockedSlot: number | null;
  newlyAllDone: boolean;
  allDone: boolean;
  totalStars: number;
}

/**
 * آیا کاربر مجاز به شروع یا بازپخش مرحلهٔ `idx` هست؟
 * تمام مراحل فتح‌شده (`done[idx]`) و گرهٔ باز بعدی (`isStageUnlocked`) مجاز هستند.
 */
export function canStartStage(idx: number, done: readonly boolean[]): boolean {
  if (idx < 0 || idx >= done.length) return false;
  return Boolean(done[idx]) || isStageUnlocked(idx, done);
}

/**
 * محاسبهٔ خالص به‌روزرسانی پیشرفت پس از اتمام مرحله:
 * - در بازپخش، ستاره هرگز از بیشینهٔ قبلی کمتر نمی‌شود (`Math.max`).
 * - XP فقط برای اولین فتح مرحله (به همراه پاداش پایان کل کمپین) یا ارتقای ستاره در بازپخش داده می‌شود.
 */
export function computeStageCompletionUpdate(
  progress: AdventureProgress,
  idx: number,
  earnedStars: number,
): StageCompletionOutcome {
  const safeStars = Math.max(1, Math.min(3, Math.round(earnedStars)));
  const prevDone = Boolean(progress.done[idx]);
  const prevStars = progress.stars[idx] ?? 0;
  const prevDoneCount = progress.done.filter(Boolean).length;
  const prevAllDone = prevDoneCount >= TOTAL_STAGES;

  const nextStars = progress.stars.slice();
  nextStars[idx] = Math.max(prevStars, safeStars);
  const nextDone = progress.done.slice();
  nextDone[idx] = true;

  const nextDoneCount = nextDone.filter(Boolean).length;
  const allDone = nextDoneCount >= TOTAL_STAGES;
  const newlyAllDone = !prevAllDone && allDone;
  const unlockedSlot = detectUnlockedRelicSlot(prevDoneCount, nextDoneCount);

  let xpGained = 0;
  if (!prevDone) {
    xpGained = FIRST_CLEAR_BASE_XP + safeStars * FIRST_CLEAR_PER_STAR_XP;
    if (newlyAllDone) xpGained += FULL_CAMPAIGN_BONUS_XP;
  } else if (safeStars > prevStars) {
    xpGained = (safeStars - prevStars) * REPLAY_STAR_UPGRADE_XP;
  }

  return {
    nextProgress: { ...progress, stars: nextStars, done: nextDone },
    prevDone,
    prevStars,
    bestStarsForStage: nextStars[idx],
    xpGained,
    unlockedSlot,
    newlyAllDone,
    allDone,
    totalStars: nextStars.reduce((a, b) => a + b, 0),
  };
}
