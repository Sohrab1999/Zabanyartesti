// ─── منطق خالص خلاصهٔ Attempt، دقت واقعی هر واژه (SEC-002) و ارزیابی رکورد ───

import type { AttemptPayload } from "../shared";
import type { DifficultyKey } from "../kit/difficulty";
import { cellsOf, type CrosswordPuzzle } from "./grid-math";
import { ALL_LESSONS, type BestRecord } from "./types";
import type { MissedWord } from "./draft-schema";

export interface CrosswordAttemptDetailItem {
  word: string;
  ok: boolean;
  level: DifficultyKey;
  hinted: boolean;
  missed: boolean;
}

export interface BuildAttemptArgs {
  puzzle: CrosswordPuzzle;
  lesson: number;
  level: DifficultyKey;
  durationSecs: number;
  missedWords: readonly MissedWord[];
  hintedWords: readonly string[];
}

/** استخراج واژگان حل‌نشده‌ای که خانهٔ راهنماگرفته `(r, c)` بخشی از آن‌هاست */
export function collectHintedWordsForCell(
  puzzle: CrosswordPuzzle,
  solved: ReadonlySet<number>,
  r: number,
  c: number,
): string[] {
  const out: string[] = [];
  for (const p of puzzle.placements) {
    if (solved.has(p.id)) continue;
    if (cellsOf(p).some(([pr, pc]) => pr === r && pc === c)) {
      out.push(p.raw);
    }
  }
  return out;
}

/** ساخت payload دقیق `/api/attempts` با مدت واقعی و وضعیت `ok` واقعی هر واژه */
export function buildCrosswordAttemptPayload({
  puzzle,
  lesson,
  level,
  durationSecs,
  missedWords,
  hintedWords,
}: BuildAttemptArgs): AttemptPayload {
  const missedSet = new Set(missedWords.map((m) => m.front.trim().toLowerCase()));
  const hintedSet = new Set(hintedWords.map((w) => w.trim().toLowerCase()));

  const detail: CrosswordAttemptDetailItem[] = puzzle.placements.map((p) => {
    const key = p.raw.trim().toLowerCase();
    const missed = missedSet.has(key);
    const hinted = hintedSet.has(key);
    return { word: p.raw, ok: !missed && !hinted, level, hinted, missed };
  });

  const correct = detail.filter((item) => item.ok).length;
  const duration = Math.max(1, Math.round(Number.isFinite(durationSecs) ? durationSecs : 0));

  return {
    lesson: lesson === ALL_LESSONS ? 0 : lesson,
    total: puzzle.placements.length,
    correct,
    duration,
    detail,
  };
}

/** بررسی ثبت رکورد جدید (فقط بدون راهنما و با زمان کمتر از رکورد قبلی) */
export function isNewBestRecord(
  prev: BestRecord | null,
  finalTime: number,
  usedHints: number,
): boolean {
  if (usedHints !== 0 || !Number.isFinite(finalTime) || finalTime < 1) return false;
  return !prev || typeof prev.time !== "number" || finalTime < prev.time;
}
