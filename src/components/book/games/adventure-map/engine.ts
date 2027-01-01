/**
 * موتور منطق خالص «نقشه ماجراجویی» (`adventure-map/engine.ts` — فاز ۲ نسل دوم).
 * شامل تولید چرخهٔ ۸مرحله‌ای با «خوان آخر» (مرحلهٔ ۸)، پلکان دشواری واقعی با `smartPick`،
 * محاسبهٔ ستاره‌ها با `RelicModifiers` و سپر خطای اول.
 */

import type { VocabEntry } from "@/data/types";
import { smartPick } from "../kit/smart-pick";
import { buildBossChallenge, buildMcqWithSmartDistractors } from "./boss-builder";
import { baseWord, blankChallenge, scrambleTilesOf, starsOf } from "./helpers";
import { computeRelicModifiers, type RelicId, type RelicModifiers } from "./relics";
import {
  TOTAL_STAGES, WORD_RE,
  type ChallengeState, type MatchCard, type SpellEntry, type StageType,
} from "./types";

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** یکتاسازی استخر بر اساس معنی فارسی پیش از نمونه‌گیری هوشمند `smartPick` (با کلید SRS انگلیسی) */
function dedupeByMeaning(items: readonly VocabEntry[]): VocabEntry[] {
  const seen = new Set<string>();
  const out: VocabEntry[] = [];
  for (const w of items) {
    if (!seen.has(w.meaning)) {
      seen.add(w.meaning);
      out.push(w);
    }
  }
  return out;
}

/** پلکان دشواری واقعی مراحل ۱–۳ (مقدماتی) و ۴–۷ (پیشرفته) */
export function stageDifficulty(idx: number): { quizCount: number; matchPairs: number; spellCount: number } {
  if (idx < 3) return { quizCount: 3, matchPairs: 3, spellCount: 1 };
  return { quizCount: 4, matchPairs: 4, spellCount: 2 };
}

/** تولید چرخهٔ ۸ مرحله‌ای: مراحل ۱–۴ چهار نوع متمایز، ۵–۷ سه نوع متمایز و مرحلهٔ ۸ همواره «خوان آخر» (`4`) */
export function generateStageOrder(): StageType[] {
  const firstHalf = shuffleArray<StageType>([0, 1, 2, 3]);
  const secondHalf = shuffleArray<StageType>([0, 1, 2, 3]).slice(0, 3);
  return [...firstHalf, ...secondHalf, 4];
}

/** بررسی باز بودن گرهٔ مرحله در نقشه */
export function isStageUnlocked(idx: number, done: readonly boolean[]): boolean {
  return idx <= 0 ? true : Boolean(done[idx - 1]);
}

/** محاسبهٔ ستاره‌های مرحله (`1..3`) با اعمال تخفیف خطای یادگار `star_magnet` */
export function calcStageStars(rawErrors: number, modifiers: RelicModifiers = computeRelicModifiers()): number {
  return starsOf(Math.max(0, rawErrors - modifiers.starErrorForgiveness));
}

/** اعمال اثر یادگار `shield_charm` هنگام رخ دادن خطا در مرحله */
export function resolveErrorWithShield(
  currentErrors: number,
  shieldUsed: boolean,
  modifiers: RelicModifiers = computeRelicModifiers(),
): { nextErrors: number; nextShieldUsed: boolean; shieldTriggered: boolean } {
  if (modifiers.ignoreFirstError && !shieldUsed) {
    return { nextErrors: currentErrors, nextShieldUsed: true, shieldTriggered: true };
  }
  return { nextErrors: currentErrors + 1, nextShieldUsed: shieldUsed, shieldTriggered: false };
}

export interface BuildStageChallengeParams {
  idx: number;
  type: StageType;
  pool: VocabEntry[];
  usedWords: ReadonlySet<string>;
  missedWords?: ReadonlySet<string>;
  activeRelics?: readonly RelicId[];
}

export type BuildStageChallengeResult =
  | { ok: true; state: ChallengeState; consumedWords: string[] }
  | { ok: false; errorFa: string };

/** سازندهٔ خالص وضعیت چالش برای مراحل عادی (`0..3`) و «خوان آخر» (`4` / مرحلهٔ ۸) */
export function buildStageChallenge({
  idx, type, pool, usedWords, missedWords, activeRelics = [],
}: BuildStageChallengeParams): BuildStageChallengeResult {
  if (type === 4 || idx === TOTAL_STAGES - 1) {
    return buildBossChallenge({ idx, pool, usedWords, missedWords, activeRelics });
  }

  const modifiers = computeRelicModifiers(activeRelics);
  const diff = stageDifficulty(idx);
  const distinctPool = dedupeByMeaning(pool);
  const freshPool = dedupeByMeaning(pool.filter((w) => !usedWords.has(baseWord(w.word))));
  const draw = (n: number): VocabEntry[] => {
    const picked = smartPick(freshPool, n, (w) => baseWord(w.word));
    if (picked.length >= n) return picked;
    const pickedMeanings = new Set(picked.map((w) => w.meaning));
    const rest = distinctPool.filter((w) => !pickedMeanings.has(w.meaning));
    return [...picked, ...smartPick(rest, n - picked.length, (w) => baseWord(w.word))];
  };
  const distractorCount = Math.max(1, 3 - modifiers.distractorReduction);

  if (type === 0) {
    if (distinctPool.length < 4) return { ok: false, errorFa: "برای «آزمون واژه» حداقل ۴ معنی متمایز لازم است — درس دیگری را انتخاب کن" };
    const picks = draw(Math.min(diff.quizCount, distinctPool.length));
    if (picks.length < 3) return { ok: false, errorFa: "برای «آزمون واژه» حداقل ۴ معنی متمایز لازم است — درس دیگری را انتخاب کن" };
    const questions = picks.map((w) => buildMcqWithSmartDistractors(w, pool, distractorCount));
    return { ok: true, state: { ...blankChallenge(idx, type), questions }, consumedWords: picks.map((w) => baseWord(w.word)) };
  }

  if (type === 1) {
    const freshLatin = freshPool.filter((w) => WORD_RE.test(baseWord(w.word)));
    const allLatin = distinctPool.filter((w) => WORD_RE.test(baseWord(w.word)));
    const first = smartPick(freshLatin, diff.spellCount, (w) => baseWord(w.word));
    const seenW = new Set(first.map((w) => baseWord(w.word)));
    const picks = first.length >= diff.spellCount
      ? first
      : [...first, ...smartPick(allLatin.filter((w) => !seenW.has(baseWord(w.word))), diff.spellCount - first.length, (w) => baseWord(w.word))];
    if (picks.length === 0) return { ok: false, errorFa: "واژهٔ انگلیسی مناسبی برای «حروف جابه‌جا» پیدا نشد" };
    const spellQueue: SpellEntry[] = picks.map((p) => ({ word: baseWord(p.word), meaning: p.meaning }));
    const firstEntry = spellQueue[0];
    return {
      ok: true,
      state: {
        ...blankChallenge(idx, type),
        word: firstEntry.word,
        meaning: firstEntry.meaning,
        tiles: scrambleTilesOf(firstEntry.word),
        slots: Array.from({ length: firstEntry.word.length }, () => null as number | null),
        spellQueue,
        spellIdx: 0,
      },
      consumedWords: spellQueue.map((e) => e.word),
    };
  }

  if (type === 2) {
    if (distinctPool.length < 2) return { ok: false, errorFa: "برای «جفت‌سازی» حداقل ۲ واژهٔ متمایز لازم است" };
    const targetPairs = Math.max(2, Math.min(diff.matchPairs, distinctPool.length));
    const picks = draw(targetPairs);
    if (picks.length < 2) return { ok: false, errorFa: "برای «جفت‌سازی» حداقل ۲ واژهٔ متمایز لازم است" };
    const built: MatchCard[] = [];
    for (const w of picks) {
      const bw = baseWord(w.word);
      built.push({ id: built.length, side: "en", word: bw, meaning: w.meaning });
      built.push({ id: built.length, side: "fa", word: bw, meaning: w.meaning });
    }
    return { ok: true, state: { ...blankChallenge(idx, type), cards: shuffleArray(built) }, consumedWords: picks.map((w) => baseWord(w.word)) };
  }

  if (distinctPool.length < 4) return { ok: false, errorFa: "برای «شنیداری» حداقل ۴ معنی متمایز لازم است — درس دیگری را انتخاب کن" };
  const pick = draw(1)[0];
  if (!pick) return { ok: false, errorFa: "برای «شنیداری» حداقل ۴ معنی متمایز لازم است — درس دیگری را انتخاب کن" };
  const q = buildMcqWithSmartDistractors(pick, pool, distractorCount);
  return { ok: true, state: { ...blankChallenge(idx, type), word: q.word, meaning: q.meaning, questions: [q] }, consumedWords: [q.word] };
}

/** اعتبارسنجی شمارهٔ درس در برابر دروس کتاب فعال */
export function resolveAdventureLesson(lesson: number, lessons: readonly (number | { lesson: number })[]): number {
  if (lesson === -1) return -1;
  const nums = lessons.map((item) => (typeof item === "number" ? item : item.lesson));
  return nums.includes(lesson) ? lesson : -1;
}
