/**
 * موتور خالص منطق «وردل ویژن» (TASK-005 — ARCH-002 / PERF-004 / BUG-008).
 * بدون ایمپورت React یا DOM: ساخت استخر/نقشه O(1)، انتخاب روزانه، انتخاب هوشمند بی‌نهایت، نگاشت کلید و ارزیابی حدس.
 */

import { faNum } from "../shared";
import { smartPick } from "../kit/smart-pick";
import { MAX_ROWS, MIN_POOL } from "./constants";
import { hashStr, judgeVerdicts, VERDICT_RANK } from "./helpers";
import type { Verdict, WordLevel } from "./types";

export interface WordlePools<T extends { word: string }> {
  byLen: Record<WordLevel, T[]>;
  entryByLen: Record<WordLevel, Map<string, T>>;
}

export interface InfiniteLevelResolution { len: WordLevel; fellBack: boolean; ok: boolean; }
export interface InfinitePickResult { word: string; nextRecent: string[]; }
export interface GuessEvaluation {
  verdicts: Verdict[]; win: boolean; rowsUsed: number; finished: boolean;
  greens: number; yellows: number; absent: number; liveMsg: string;
}

/** اسکوپ رکورد حالت بی‌نهایت — حفظ سازگاری کلید ۵حرفی ("infinite") */
export function infiniteScopeOf(len: WordLevel): string {
  return len === 5 ? "infinite" : `infinite:${len}`;
}

/** ساخت استخر مرتب‌شده و نقشهٔ O(1) واژگان ۴، ۵ و ۶ حرفیِ یکتای کتاب */
export function buildWordlePools<T extends { word: string }>(all: readonly T[]): WordlePools<T> {
  const build = (len: WordLevel) => {
    const re = new RegExp(`^[a-zA-Z]{${len}}$`);
    const map = new Map<string, T>();
    const list: T[] = [];
    for (const w of all) {
      if (!re.test(w.word)) continue;
      const key = w.word.toLowerCase();
      if (!map.has(key)) { map.set(key, w); list.push(w); }
    }
    list.sort((a, b) => a.word.toLowerCase().localeCompare(b.word.toLowerCase()));
    return { list, map };
  };
  const p4 = build(4), p5 = build(5), p6 = build(6);
  return {
    byLen: { 4: p4.list, 5: p5.list, 6: p6.list },
    entryByLen: { 4: p4.map, 5: p5.map, 6: p6.map },
  };
}

/** انتخاب قطعی واژهٔ ۵حرفی روزانه بر پایهٔ شناسهٔ کتاب و تاریخ قفل‌شده */
export function pickDailyWord<T extends { word: string }>(
  pool5: readonly T[],
  bookId: string,
  dayKey: string,
): string {
  if (pool5.length === 0) return "";
  return pool5[hashStr(`${bookId}:${dayKey}`) % pool5.length]!.word.toLowerCase();
}

/** تعیین طول نهایی دور بی‌نهایت با فال‌بک امن به ۵حرفی */
export function resolveInfiniteLevel(
  requested: WordLevel,
  byLen: Record<WordLevel, readonly unknown[]>,
): InfiniteLevelResolution {
  let len: WordLevel = requested;
  let fellBack = false;
  if (byLen[len].length < MIN_POOL && len !== 5) {
    len = 5;
    fellBack = true;
  }
  return { len, fellBack, ok: byLen[len].length >= MIN_POOL };
}

/** انتخاب واژهٔ بی‌نهایت با `smartPick` و پرهیز از تکرار واژگان اخیر تا اتمام استخر */
export function pickInfiniteWord<T extends { word: string }>(
  pool: readonly T[],
  recentWords: readonly string[],
  picker: (candidates: T[]) => T | undefined = (cands) =>
    smartPick(cands, 1, (w) => w.word.toLowerCase())[0],
): InfinitePickResult {
  if (pool.length === 0) return { word: "", nextRecent: [] };
  const recentSet = new Set(recentWords.map((w) => w.toLowerCase()));
  const fresh = pool.filter((w) => !recentSet.has(w.word.toLowerCase()));
  const lastWord = recentWords.length > 0 ? recentWords[recentWords.length - 1]!.toLowerCase() : "";
  const resetCycle = fresh.length === 0;
  let candidates: T[];
  if (!resetCycle) {
    candidates = fresh;
  } else {
    const withoutLast = pool.length > 1 && lastWord
      ? pool.filter((w) => w.word.toLowerCase() !== lastWord)
      : [...pool];
    candidates = withoutLast.length > 0 ? withoutLast : [...pool];
  }
  const chosen = picker(candidates) ?? candidates[0];
  const word = chosen ? chosen.word.toLowerCase() : "";
  if (!word) return { word: "", nextRecent: [...recentWords] };
  return { word, nextRecent: resetCycle ? [word] : [...recentWords, word] };
}

/** محاسبهٔ بهترین حکم هر حرف روی کیبورد مجازی از روی حدس‌های ثبت‌شده */
export function buildKeyStatusMap(
  committed: readonly string[],
  answer: string,
  len: WordLevel,
): Map<string, Verdict> {
  const map = new Map<string, Verdict>();
  for (const g of committed) {
    const vs = judgeVerdicts(g, answer, len);
    for (let i = 0; i < len; i++) {
      const ch = g[i]!;
      const prev = map.get(ch);
      if (!prev || VERDICT_RANK[vs[i]!] > VERDICT_RANK[prev]) map.set(ch, vs[i]!);
    }
  }
  return map;
}

/** ارزیابی خالص یک حدس و تولید پیام دسترس‌پذیر (liveMsg) */
export function evaluateGuess(
  guess: string,
  answer: string,
  len: WordLevel,
  committedCount: number,
): GuessEvaluation {
  const rowsUsed = committedCount + 1;
  const win = guess === answer;
  const finished = win || rowsUsed >= MAX_ROWS;
  const verdicts = judgeVerdicts(guess, answer, len);
  const greens = verdicts.filter((v) => v === "correct").length;
  const yellows = verdicts.filter((v) => v === "present").length;
  const absent = len - greens - yellows;
  const liveMsg = win
    ? `«${guess.toUpperCase()}» درست بود!`
    : `حدس ${faNum(rowsUsed)}: ${faNum(greens)} حرف سبز، ${faNum(yellows)} زرد، ${faNum(absent)} خاکستری`;
  return { verdicts, win, rowsUsed, finished, greens, yellows, absent, liveMsg };
}

export { filterPoolByLesson, getEligibleLessons, validateHardModeGuess, type LessonOption } from "./wordle-rules";
