/**
 * قواعد خالص فیلتر درس و «چالش سخت» وردل (TASK-011 / TASK-012).
 * بدون ایمپورت React یا DOM — قابل آزمون واحد مستقیم با node:test.
 */

import { faNum } from "../shared";
import { MIN_POOL } from "./constants";
import { judgeVerdicts } from "./helpers";
import type { WordLevel } from "./types";

export interface LessonOption {
  lesson: number;
  label: string;
  count: number;
}

/** استخراج درس‌های واجد شرایط (حداقل MIN_POOL واژه در طول انتخاب‌شده) به ترتیب شمارهٔ درس */
export function getEligibleLessons<T extends { lesson: number; lessonLabel: string }>(
  pool: readonly T[],
): LessonOption[] {
  const counts = new Map<number, { label: string; count: number }>();
  for (const item of pool) {
    const cur = counts.get(item.lesson);
    if (cur) {
      cur.count += 1;
    } else {
      counts.set(item.lesson, { label: item.lessonLabel, count: 1 });
    }
  }
  return Array.from(counts.entries())
    .filter(([, meta]) => meta.count >= MIN_POOL)
    .sort(([a], [b]) => a - b)
    .map(([lesson, meta]) => ({ lesson, label: meta.label, count: meta.count }));
}

/** فیلتر استخر بی‌نهایت بر اساس درس انتخابی (با فال‌بک امن به کل استخر در صورت ناکافی‌بودن) */
export function filterPoolByLesson<T extends { lesson: number }>(
  pool: readonly T[],
  selectedLesson: number | null,
): T[] {
  if (selectedLesson === null) return [...pool];
  const filtered = pool.filter((item) => item.lesson === selectedLesson);
  return filtered.length >= MIN_POOL ? filtered : [...pool];
}

/**
 * اعتبارسنجی خالص «چالش سخت» (Hard Mode):
 * - هر حرف سبزِ کشف‌شده باید دقیقاً در همان جایگاه تکرار شود.
 * - هر حرف زرد/سبزِ کشف‌شده باید حداقل به تعداد کشف‌شده در حدس جدید بیاید.
 * خروجی null یعنی حدس معتبر است؛ در غیر این صورت متن پیام خطای فارسی برمی‌گردد.
 */
export function validateHardModeGuess(
  rawGuess: string,
  committed: readonly string[],
  rawAnswer: string,
  len: WordLevel,
): string | null {
  if (committed.length === 0) return null;
  const guess = rawGuess.toLowerCase();
  const answer = rawAnswer.toLowerCase();
  const fixedPos = new Map<number, string>();
  const minCounts = new Map<string, number>();

  for (const prevRaw of committed) {
    const prev = prevRaw.toLowerCase();
    const verdicts = judgeVerdicts(prev, answer, len);
    const seenInRow = new Map<string, number>();

    for (let i = 0; i < len; i++) {
      const ch = prev[i]!;
      const v = verdicts[i];
      if (v === "correct") {
        fixedPos.set(i, ch);
        seenInRow.set(ch, (seenInRow.get(ch) ?? 0) + 1);
      } else if (v === "present") {
        seenInRow.set(ch, (seenInRow.get(ch) ?? 0) + 1);
      }
    }

    for (const [ch, cnt] of seenInRow) {
      if (cnt > (minCounts.get(ch) ?? 0)) minCounts.set(ch, cnt);
    }
  }

  for (const [idx, expected] of fixedPos) {
    if (guess[idx] !== expected) {
      return `در حالت سخت، حرف ${expected.toUpperCase()} باید در جایگاه ${faNum(idx + 1)} باشد`;
    }
  }

  const guessCounts = new Map<string, number>();
  for (const ch of guess) guessCounts.set(ch, (guessCounts.get(ch) ?? 0) + 1);

  for (const [ch, needed] of minCounts) {
    if ((guessCounts.get(ch) ?? 0) < needed) {
      return needed > 1
        ? `در حالت سخت، حدس باید حداقل ${faNum(needed)} بار شامل حرف ${ch.toUpperCase()} باشد`
        : `در حالت سخت، حدس باید شامل حرف ${ch.toUpperCase()} باشد`;
    }
  }

  return null;
}
