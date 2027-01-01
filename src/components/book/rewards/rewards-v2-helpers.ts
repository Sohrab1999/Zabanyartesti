/**
 * لایه منطق خالص نسل دوم استودیو جایزه‌ها (Rewards Studio v2 Helpers):
 *  • محاسبه پیشرفت عددی دقیق برای تمام ۲۰ نشان افتخار (`deriveBadgeProgress`)
 *  • استخراج وضعیت هشدار زنجیره روزانه (`deriveStreakAlert`)
 */

import type { BadgeContext } from "@/lib/badge-catalog";
import type { StreakStatus } from "@/lib/streak-logic";
import { faNum } from "@/lib/utils";

export interface BadgeProgressInfo {
  current: number;
  target: number;
  pct: number;
  label: string;
}

export interface StreakAlertInfo {
  tone: "safe" | "risk" | "idle";
  title: string;
  detail: string;
}

function maxBestScore(bestScores: Record<string, number>, token: string): number {
  let max = 0;
  for (const [k, v] of Object.entries(bestScores)) {
    if (k.includes(token) && Number.isFinite(v)) max = Math.max(max, v);
  }
  return Math.floor(max);
}

function makeProgress(current: number, target: number, unit: string): BadgeProgressInfo {
  const safeCurrent = Math.max(0, Math.min(target, Math.floor(current)));
  const pct = target > 0 ? Math.min(100, Math.round((safeCurrent / target) * 100)) : 0;
  return {
    current: safeCurrent,
    target,
    pct,
    label: `${faNum(safeCurrent)} از ${faNum(target)} ${unit}`,
  };
}

/**
 * استخراج میزان پیشرفت عددی برای هر یک از ۲۰ نشان افتخار کاتالوگ `BADGES`
 */
export function deriveBadgeProgress(badgeId: string, ctx: BadgeContext): BadgeProgressInfo {
  const totalPlays = Object.values(ctx.plays).reduce((s, n) => s + (n ?? 0), 0);

  switch (badgeId) {
    case "quiz-100":
      return makeProgress(ctx.quizPerfect, 1, "آزمون کامل");
    case "streak-7":
      return makeProgress(Math.max(ctx.streakCount, ctx.streakBest), 7, "روز");
    case "word-hunter":
      return makeProgress(ctx.learnedCount, 100, "واژه");
    case "duel-hero":
      return makeProgress(ctx.plays["duel"] ?? 0, 5, "دوئل");
    case "flappy-pilot":
      return makeProgress(maxBestScore(ctx.bestScores, ":flappy-quiz:"), 50, "امتیاز");
    case "game-explorer":
      return makeProgress(Object.keys(ctx.plays).length, 10, "بازی");
    case "srs-master":
      return makeProgress(ctx.reviewSessions, 10, "جلسه مرور");
    case "level-5":
      return makeProgress(ctx.level, 5, "سطح");
    case "wordle-champion":
      return makeProgress(ctx.wins["wordle"] ?? 0, 5, "برد");
    case "word-search-perfect":
      return makeProgress(ctx.wins["word-search"] ?? 0, 1, "دور کامل");
    case "memory-veteran":
      return makeProgress(ctx.plays["memory"] ?? 0, 10, "دور");
    case "speed-150":
      return makeProgress(maxBestScore(ctx.bestScores, ":speed-quiz:"), 150, "امتیاز");
    case "hangman-rescuer":
      return makeProgress(ctx.wins["hangman"] ?? 0, 5, "نجات");
    case "cloze-master":
      return makeProgress(ctx.plays["cloze"] ?? 0, 7, "دور");
    case "sentence-architect":
      return makeProgress(ctx.wins["sentence-builder"] ?? 0, 3, "برد");
    case "listening-ear":
      return makeProgress(ctx.wins["listening-hunt"] ?? 0, 3, "برد");
    case "snake-charmer":
      return makeProgress(ctx.plays["snakes-ladders"] ?? 0, 5, "دور");
    case "crossword-cracker":
      return makeProgress(ctx.wins["crossword"] ?? 0, 1, "جدول");
    case "sharpshooter":
      return makeProgress(maxBestScore(ctx.bestScores, ":fps-shooter:"), 300, "امتیاز");
    case "lab-regular":
      return makeProgress(totalPlays, 40, "دور بازی");
    default:
      return makeProgress(0, 1, "مرحله");
  }
}

/**
 * تحلیل وضعیت زنجیره روزانه برای نمایش هشدار به‌موقع حفظ زنجیره در کارت خلاصه
 */
export function deriveStreakAlert(streak: Pick<StreakStatus, "effectiveCount" | "isDoneToday" | "isAtRisk" | "freezes">): StreakAlertInfo {
  if (streak.isAtRisk && streak.effectiveCount > 0) {
    return {
      tone: "risk",
      title: `زنجیره ${faNum(streak.effectiveCount)} روزه امشب در خطر است`,
      detail:
        streak.freezes > 0
          ? `با یک تمرین کوتاه امروز زنجیره‌ات را نگه دار (در صورت غیبت ${faNum(streak.freezes)} یخ محافظ آماده است).`
          : "یک تمرین کوتاه انجام بده یا از فروشگاه یخ محافظ بخر تا زنجیره‌ات نشکند.",
    };
  }
  if (streak.isDoneToday && streak.effectiveCount > 0) {
    return {
      tone: "safe",
      title: `زنجیره ${faNum(streak.effectiveCount)} روزه امروز ثبت شد`,
      detail: "عالی است؛ فعالیت امروزت ثبت شده و زنجیره‌ات در امان است.",
    };
  }
  return {
    tone: "idle",
    title: "زنجیره تازه‌ای شروع کن",
    detail: "با یک مرور SRS، آزمون یا بازی کوتاه اولین روز زنجیره‌ات را بساز.",
  };
}
