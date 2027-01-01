/**
 * boss-builder — سازنده و انتقال‌دهندهٔ خالص «خوان آخر» (مرحلهٔ ۸ — ۳ موج ترکیبی)
 * و پیش‌برد صف حروف جابه‌جا در مراحل ۴ تا ۷ (فاز ۲ نسل دوم نقشه ماجراجویی).
 */

import type { VocabEntry } from "@/data/types";
import { smartPick } from "../kit/smart-pick";
import { baseWord, blankChallenge, scrambleTilesOf } from "./helpers";
import { computeRelicModifiers, type RelicId } from "./relics";
import type { ChallengeState, MatchCard, QuizQ } from "./types";

function shuffleLocal<T>(items: readonly T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** ساخت سؤال چهارگزینه‌ای با انتخاب انحرافی‌های یکتا */
export function buildMcqWithSmartDistractors(
  target: VocabEntry,
  pool: VocabEntry[],
  distractorCount: number,
): QuizQ {
  const others = pool.filter((d) => d.meaning !== target.meaning);
  const distractors = smartPick(others, distractorCount, (d) => d.meaning).map((d) => d.meaning);
  const options = shuffleLocal([target.meaning, ...distractors]);
  return {
    word: baseWord(target.word),
    meaning: target.meaning,
    options,
    answer: options.indexOf(target.meaning),
  };
}

/** انتخاب اولویت‌دار واژگان خوان آخر: اول واژگان خطاشدهٔ مراحل ۱–۷، سپس واژگان ضعیف SRS (`smartPick`) */
function pickBossVocab(
  pool: VocabEntry[],
  count: number,
  missedWords: ReadonlySet<string>,
  usedWords: ReadonlySet<string>,
): VocabEntry[] {
  const seenMeaning = new Set<string>();
  const out: VocabEntry[] = [];
  const pushFrom = (candidates: VocabEntry[]) => {
    if (out.length >= count || candidates.length === 0) return;
    const filtered = candidates.filter((w) => !seenMeaning.has(w.meaning));
    for (const item of smartPick(filtered, count - out.length, (w) => baseWord(w.word))) {
      if (!seenMeaning.has(item.meaning)) {
        seenMeaning.add(item.meaning);
        out.push(item);
        if (out.length >= count) break;
      }
    }
  };

  if (missedWords.size > 0) {
    pushFrom(pool.filter((w) => missedWords.has(baseWord(w.word))));
  }
  pushFrom(pool.filter((w) => !usedWords.has(baseWord(w.word))));
  pushFrom(pool);
  return out;
}

export interface BuildBossParams {
  idx: number;
  pool: VocabEntry[];
  usedWords: ReadonlySet<string>;
  missedWords?: ReadonlySet<string>;
  activeRelics?: readonly RelicId[];
}

export type BuildBossResult =
  | { ok: true; state: ChallengeState; consumedWords: string[] }
  | { ok: false; errorFa: string };

/**
 * سازندهٔ چالش ۳موجی «خوان آخر» (مرحلهٔ ۸):
 * - موج ۱: شنیداری (۱ واژه)
 * - موج ۲: جفت‌سازی (۳ جفت؛ در درس‌های کوچک حداقل ۲ جفت)
 * - موج ۳: آزمون سریع (۲ سؤال)
 */
export function buildBossChallenge({
  idx,
  pool,
  usedWords,
  missedWords = new Set<string>(),
  activeRelics = [],
}: BuildBossParams): BuildBossResult {
  const distinctMeanings = new Set(pool.map((w) => w.meaning));
  if (distinctMeanings.size < 4) {
    return {
      ok: false,
      errorFa: "برای «خوان آخر» حداقل ۴ واژهٔ متمایز لازم است — درس دیگری را انتخاب کن",
    };
  }

  const modifiers = computeRelicModifiers(activeRelics);
  const distractorCount = Math.max(1, 3 - modifiers.distractorReduction);
  const desiredPairs = Math.min(3, distinctMeanings.size);
  const needed = 1 + desiredPairs + 2;
  const primary = pickBossVocab(pool, Math.min(needed, distinctMeanings.size), missedWords, usedWords);

  // Fallback امن برای درس‌های کوچک (مثلاً دقیقاً ۴ واژه): بازاستفادهٔ کنترل‌شده بین موج‌ها بدون تکرار در یک موج
  const listenTarget = primary[0];
  const matchTargets =
    primary.length >= 1 + desiredPairs
      ? primary.slice(1, 1 + desiredPairs)
      : primary.slice(0, desiredPairs);
  const quizTargets =
    primary.length >= 1 + desiredPairs + 2
      ? primary.slice(1 + desiredPairs, 1 + desiredPairs + 2)
      : primary.slice(Math.max(0, primary.length - 2));

  const listenQ = buildMcqWithSmartDistractors(listenTarget, pool, distractorCount);
  const matchCardsRaw: MatchCard[] = [];
  for (const w of matchTargets) {
    const bw = baseWord(w.word);
    matchCardsRaw.push({ id: matchCardsRaw.length, side: "en", word: bw, meaning: w.meaning });
    matchCardsRaw.push({ id: matchCardsRaw.length, side: "fa", word: bw, meaning: w.meaning });
  }
  const matchCards = shuffleLocal(matchCardsRaw);
  const quizQuestions = quizTargets.map((w) => buildMcqWithSmartDistractors(w, pool, distractorCount));

  const state: ChallengeState = {
    ...blankChallenge(idx, 4),
    word: listenQ.word,
    meaning: listenQ.meaning,
    questions: [listenQ],
    boss: { wave: 0, totalWaves: 3, listenQ, matchCards, quizQuestions },
  };
  return { ok: true, state, consumedWords: primary.map((w) => baseWord(w.word)) };
}

/** انتقال خالص به موج بعدی خوان آخر (`0 → 1` یا `1 → 2`) */
export function advanceBossWave(c: ChallengeState): ChallengeState {
  if (c.type !== 4 || !c.boss) return c;
  if (c.boss.wave === 0) {
    return {
      ...c,
      boss: { ...c.boss, wave: 1 },
      picked: null,
      saidIds: [],
      cards: c.boss.matchCards,
      sel: null,
      matchedIds: [],
      wrongIds: [],
      hintPairIds: [],
    };
  }
  if (c.boss.wave === 1) {
    return {
      ...c,
      boss: { ...c.boss, wave: 2 },
      questions: c.boss.quizQuestions,
      qIdx: 0,
      picked: null,
      eliminatedOptions: [],
      hintPairIds: [],
    };
  }
  return c;
}

/** انتقال خالص به واژهٔ بعدی در صف حروف جابه‌جا (`spellQueue` مراحل ۴ تا ۷) */
export function advanceScrambleWord(c: ChallengeState): ChallengeState {
  const queue = c.spellQueue ?? [];
  const nextIdx = (c.spellIdx ?? 0) + 1;
  const entry = queue[nextIdx];
  if (!entry) return c;
  return {
    ...c,
    spellIdx: nextIdx,
    word: entry.word,
    meaning: entry.meaning,
    tiles: scrambleTilesOf(entry.word),
    slots: Array.from({ length: entry.word.length }, () => null as number | null),
    shake: false,
  };
}
