// ─── منطق خالص صفحهٔ پایان جدول: ستاره‌بندی، مرور واژگان حل‌شده و تفکیک دکمهٔ روزانه (TASK-015) ───

import type { ResultSecondaryAction } from "../kit/result-actions";
import type { CrosswordPuzzle, Direction } from "./grid-math";
import type { MissedWord } from "./draft-schema";
import { orderCrosswordClues } from "./clue-navigation";

export const CROSSWORD_GAME_NAME = "جدول کلمات متقاطع";

export interface SolvedWordReviewItem {
  id: number;
  num: number;
  dir: Direction;
  word: string;
  meaning: string;
  wasMissed: boolean;
  wasHinted: boolean;
}

export interface DoneReplayConfig {
  replayLabel: string;
  onReplay: () => void;
  secondaryReplay?: ResultSecondaryAction;
}

/**
 * ستاره‌بندی per-game:
 * بدون خطای راستی‌آزمایی و بدون راهنما = ۳ ·
 * حداکثر ۶ خطا و حداکثر ۲ راهنما = ۲ · غیر از این = ۱
 */
export function computeCrosswordStars(wrongChecked: number, hints: number): 1 | 2 | 3 {
  if (wrongChecked === 0 && hints === 0) return 3;
  if (wrongChecked <= 6 && hints <= 2) return 2;
  return 1;
}

/**
 * ساخت فهرست مرتب همهٔ واژگان حل‌شده در جدول فعلی برای مرور شنیداری و املایی در `DoneView`.
 * ترتیب استاندارد: ابتدا افقی‌ها بر اساس شماره، سپس عمودی‌ها بر اساس شماره.
 */
export function buildSolvedWordReviewList(
  puzzle: CrosswordPuzzle,
  missedWords: readonly MissedWord[],
  hintedWords: readonly string[],
): SolvedWordReviewItem[] {
  const missedSet = new Set(missedWords.map((m) => m.front.trim().toLowerCase()));
  const hintedSet = new Set(hintedWords.map((w) => w.trim().toLowerCase()));

  return orderCrosswordClues(puzzle).map((p) => {
    const key = p.raw.trim().toLowerCase();
    return {
      id: p.id,
      num: p.num,
      dir: p.dir,
      word: p.raw,
      meaning: p.meaning,
      wasMissed: missedSet.has(key),
      wasHinted: hintedSet.has(key),
    };
  });
}

/**
 * تفکیک دکمهٔ اصلی «جدول جدید» (جدول تصادفی تازه) از «تکرار روزانه» (فقط در حالت جدول روزانه).
 */
export function resolveDoneReplayConfig(args: {
  isDaily: boolean;
  onNewPuzzle: () => void;
  onReplayDaily?: () => void;
}): DoneReplayConfig {
  const { isDaily, onNewPuzzle, onReplayDaily } = args;
  return {
    replayLabel: "جدول جدید",
    onReplay: onNewPuzzle,
    secondaryReplay:
      isDaily && onReplayDaily
        ? { label: "تکرار روزانه", onClick: onReplayDaily }
        : undefined,
  };
}
