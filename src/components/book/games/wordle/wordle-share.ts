/**
 * سازندهٔ خالص ماتریس رنگی و متن اشتراک‌گذاری بدون اسپویل وردل (TASK-010 — GROW-001).
 */

import { faNum } from "@/lib/utils";
import { MAX_ROWS } from "./constants";
import { judgeVerdicts } from "./helpers";
import type { Verdict, WordLevel } from "./types";

const VERDICT_BLOCK: Record<Verdict, string> = {
  correct: String.fromCodePoint(0x1f7e9),
  present: String.fromCodePoint(0x1f7e8),
  absent: String.fromCodePoint(0x2b1c),
};

export interface WordleShareTextArgs {
  guesses: string[];
  answer: string;
  wordLen: WordLevel;
  won: boolean;
  isDaily: boolean;
  dateKey: string;
  activeStreak: number;
}

/** ماتریس احکام ردیف‌به‌ردیف برای رندر کارت اشتراک و متن کپی‌شده */
export function buildWordleVerdictMatrix(
  guesses: string[],
  answer: string,
  wordLen: number,
): Verdict[][] {
  const safeAnswer = answer.toLowerCase();
  if (!safeAnswer || wordLen <= 0) return [];
  return guesses.map((raw) => judgeVerdicts(raw.toLowerCase(), safeAnswer, wordLen));
}

/**
 * ساخت خلاصهٔ متنی کاملاً بدون اسپویل برای کپی در پیام‌رسان‌ها.
 * هیچ حرفی از واژهٔ پاسخ یا حدس‌ها در خروجی درج نمی‌شود و تاریخ بدون جداکنندهٔ هزارگان می‌ماند.
 */
export function buildSpoilerFreeShareText({
  guesses,
  answer,
  wordLen,
  won,
  isDaily,
  dateKey,
  activeStreak,
}: WordleShareTextArgs): string {
  const matrix = buildWordleVerdictMatrix(guesses, answer, wordLen);
  const header = isDaily
    ? `وردل ویژن — چالش روزانه ${dateKey}`
    : `وردل ویژن — حالت بی‌نهایت (${faNum(wordLen)} حرفی)`;
  const tries = won ? `${faNum(guesses.length)}/${faNum(MAX_ROWS)}` : `X/${faNum(MAX_ROWS)}`;
  const streakPart = isDaily && activeStreak > 0 ? ` · زنجیرهٔ ${faNum(activeStreak)} روزه` : "";
  const gridLines = matrix.map((row) => row.map((v) => VERDICT_BLOCK[v]).join(""));

  return [header, `نتیجه: ${tries}${streakPart}`, ...gridLines].join("\n");
}
