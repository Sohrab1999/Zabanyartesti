import type { Question } from "./types";

export interface CategoryBreakdown {
  total: number;
  answered: number;
  correct: number;
  accuracyPct: number;
}

export interface QuizBreakdownSummary {
  total: number;
  answeredCount: number;
  unansweredCount: number;
  correctCount: number;
  wrongCount: number;
  avgSecondsPerQuestion: number;
  grammar: CategoryBreakdown;
  vocabulary: CategoryBreakdown;
}

/**
 * اولین سؤال بی‌پاسخ پس از `fromIndex` را پیدا می‌کند و در صورت نبود، از ابتدا می‌گردد.
 * اگر همهٔ سؤالات پاسخ داده شده باشند `-1` برمی‌گرداند.
 */
export function findNextUnansweredIndex(
  answers: readonly (number | null)[],
  fromIndex: number,
): number {
  const len = answers.length;
  if (len === 0) return -1;
  const start = Math.max(0, Math.min(fromIndex + 1, len));
  for (let i = start; i < len; i++) {
    if (answers[i] === null) return i;
  }
  for (let i = 0; i < Math.min(start, len); i++) {
    if (answers[i] === null) return i;
  }
  return -1;
}

export function countUnanswered(answers: readonly (number | null)[]): number {
  let n = 0;
  for (const a of answers) {
    if (a === null) n += 1;
  }
  return n;
}

/**
 * کوئری مرور هوشمند اشتباهات مستقل از فیلترهای فرم تنظیمات (`lesson`/`category`/`level`/`count`).
 */
export function buildReviewMistakesQuery(
  bookId: string | null,
  mistakeIds: readonly string[],
  maxCount = 100,
): string {
  const cleanIds = mistakeIds
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, Math.max(1, maxCount));
  const params = new URLSearchParams({
    count: String(Math.max(cleanIds.length, 1)),
    ids: cleanIds.join(","),
    book: String(bookId ?? ""),
  });
  return params.toString();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeToken(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * تطبیق ایمن گزینهٔ صحیح تست واژگان با واژهٔ کتاب (case-insensitive + مرز کلمه)
 * تا از تطبیق زیررشته‌های غلط مثل "in" درون "information" جلوگیری شود.
 */
export function matchVocabWordForOption(
  correctOption: string | undefined,
  vocabAll: readonly { word: string }[] | undefined,
): string | null {
  if (!correctOption || !vocabAll?.length) return null;
  const normOpt = normalizeToken(correctOption);
  if (!normOpt) return null;

  for (const v of vocabAll) {
    if (normalizeToken(v.word) === normOpt) return v.word;
  }

  let bestMatch: string | null = null;
  let bestLen = 0;
  for (const v of vocabAll) {
    const cleanWord = normalizeToken(v.word.replace(/\s*\([^)]*\)\s*/g, " "));
    if (cleanWord.length < 2) continue;
    const re = new RegExp(`(^|[^a-z])${escapeRegExp(cleanWord)}([^a-z]|$)`, "i");
    if (re.test(normOpt) && cleanWord.length > bestLen) {
      bestMatch = v.word;
      bestLen = cleanWord.length;
    }
  }
  return bestMatch;
}

function normalizeCat(raw: string): "grammar" | "vocabulary" | "other" {
  const c = raw.trim().toLowerCase();
  if (c === "grammar" || c.includes("گرامر")) return "grammar";
  if (c === "vocabulary" || c === "vocab" || c.includes("واژ")) return "vocabulary";
  return "other";
}

function makeCatBreakdown(total: number, answered: number, correct: number): CategoryBreakdown {
  return {
    total,
    answered,
    correct,
    accuracyPct: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}

export function summarizeQuizBreakdown(
  questions: readonly Question[],
  answers: readonly (number | null)[],
  elapsedSec: number,
): QuizBreakdownSummary {
  let answeredCount = 0;
  let correctCount = 0;
  let gTotal = 0, gAns = 0, gOk = 0;
  let vTotal = 0, vAns = 0, vOk = 0;

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]!;
    const a = answers[i] ?? null;
    const isAnswered = a !== null;
    const isCorrect = a === q.answer;
    if (isAnswered) answeredCount += 1;
    if (isCorrect) correctCount += 1;
    const cat = normalizeCat(q.category);
    if (cat === "grammar") {
      gTotal += 1;
      if (isAnswered) gAns += 1;
      if (isCorrect) gOk += 1;
    } else if (cat === "vocabulary") {
      vTotal += 1;
      if (isAnswered) vAns += 1;
      if (isCorrect) vOk += 1;
    }
  }

  const total = questions.length;
  const unansweredCount = Math.max(0, total - answeredCount);
  const wrongCount = Math.max(0, total - correctCount);
  const denom = Math.max(1, answeredCount || total);
  const avgSecondsPerQuestion = total > 0 ? Math.max(0, Math.round(elapsedSec / denom)) : 0;

  return {
    total,
    answeredCount,
    unansweredCount,
    correctCount,
    wrongCount,
    avgSecondsPerQuestion,
    grammar: makeCatBreakdown(gTotal, gAns, gOk),
    vocabulary: makeCatBreakdown(vTotal, vAns, vOk),
  };
}
