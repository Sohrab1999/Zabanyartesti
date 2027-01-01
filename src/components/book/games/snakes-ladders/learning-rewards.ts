/**
 * قوانین خالص محافظت از SRS واژگان و محاسبهٔ XP در بازی «مار و پله واژگانی».
 * تفکیک‌شده از `turn-actions.ts` برای رعایت تفکیک لایهٔ Pure Logic و سقف ۲۰۰ خط.
 */

import type { QuizQuestionSeed } from "@/data/types";
import { cleanHeadword } from "@/lib/word-clean";
import type { Mode } from "./types";

const ENGLISH_VOCAB_RE = /^[a-z][a-z' -]{1,38}$/i;

/**
 * استخراج کلید معتبر SRS فقط برای سؤالات واژگان (`q.category === "vocabulary"`).
 * از آلوده‌شدن SRS با عبارات گرامری (مانند `"was written"` در `cat="grammar"`) جلوگیری می‌کند.
 */
export function extractVocabSrsKey(
  q: Pick<QuizQuestionSeed, "category" | "options" | "answer">,
  knownVocabSet?: ReadonlySet<string>,
): string | null {
  if (q.category !== "vocabulary") return null;
  const raw = (q.options[q.answer] ?? "").trim();
  if (!raw || !ENGLISH_VOCAB_RE.test(raw)) return null;
  const cleaned = cleanHeadword(raw).toLowerCase();
  if (!cleaned) return null;
  if (knownVocabSet && knownVocabSet.size > 0 && !knownVocabSet.has(cleaned)) {
    const words = cleaned.split(/\s+/);
    if (words.length > 3) return null;
  }
  return cleaned;
}

/** محاسبهٔ عادلانهٔ XP پایان مسابقه (پاسخ‌های درست + ستاره‌های جمع‌آوری‌شده + پاداش برد با سقف ضدتقلب) */
export function computeSnakesXpAward(params: {
  mode: Mode;
  humanCorrect: number;
  winnerStars: number;
  humanWon: boolean;
}): number {
  const { mode, humanCorrect, winnerStars, humanWon } = params;
  if (humanCorrect <= 0 && !humanWon) return 0;
  const baseXp = Math.max(0, humanCorrect) * 4;
  const starXp = Math.max(0, winnerStars) * 5;
  const winBonus = humanWon ? (mode === "bot" ? 15 : 8) : 0;
  const cap = mode === "bot" ? 60 : 35;
  return Math.min(cap, baseXp + starXp + winBonus);
}
