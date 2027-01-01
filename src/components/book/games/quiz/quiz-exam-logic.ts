import { recordMistake, resolveMistake } from "@/lib/mistakes-store";
import { seedVocabReviewFromOption } from "./quiz-actions";
import { matchVocabWordForOption } from "./quiz-session-logic";
import type { Question } from "./types";

export interface ExamFinalizeResult {
  total: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  scorePct: number;
  resolvedIds: string[];
  mistakeIds: string[];
  seededVocabWords: string[];
}

export interface ExamFinalizeHooks {
  onResolveMistake?: (id: string) => void;
  onRecordMistake?: (id: string) => void;
  onSeedVocab?: (correctOption: string | undefined, vocabAll?: readonly { word: string }[]) => void;
}

/**
 * تصحیح یک‌جای جلسهٔ «شبیه‌ساز امتحان» (Exam Simulation Mode):
 * همهٔ سؤالات را بر اساس آخرین پاسخ ثبت‌شده ارزیابی می‌کند،
 * فهرست خطاها و حل‌شده‌ها را استخراج می‌کند و در صورت ارائهٔ hooks، اثرات جانبی را اعمال می‌کند.
 */
export function finalizeExamAttempt(
  questions: readonly Question[],
  answers: readonly (number | null)[],
  vocabAll?: readonly { word: string }[],
  hooks?: ExamFinalizeHooks,
): ExamFinalizeResult {
  let correctCount = 0;
  let unansweredCount = 0;
  const resolvedIds: string[] = [];
  const mistakeIds: string[] = [];
  const seededVocabWords: string[] = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]!;
    const chosen = answers[i] ?? null;
    if (chosen === null) unansweredCount += 1;

    if (chosen === q.answer) {
      correctCount += 1;
      resolvedIds.push(q.id);
      hooks?.onResolveMistake?.(q.id);
    } else {
      mistakeIds.push(q.id);
      hooks?.onRecordMistake?.(q.id);
      if (q.category === "vocabulary") {
        const correctOpt = q.options[q.answer];
        const matched = matchVocabWordForOption(correctOpt, vocabAll);
        if (matched) seededVocabWords.push(matched);
        hooks?.onSeedVocab?.(correctOpt, vocabAll);
      }
    }
  }

  const total = questions.length;
  const wrongCount = Math.max(0, total - correctCount);
  const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  return {
    total,
    correctCount,
    wrongCount,
    unansweredCount,
    scorePct,
    resolvedIds,
    mistakeIds,
    seededVocabWords,
  };
}

export function applyExamFinalization(
  questions: readonly Question[],
  answers: readonly (number | null)[],
  vocabAll?: { word: string }[],
): ExamFinalizeResult {
  return finalizeExamAttempt(questions, answers, vocabAll, {
    onResolveMistake: resolveMistake,
    onRecordMistake: recordMistake,
    onSeedVocab: (opt) => seedVocabReviewFromOption(opt, vocabAll),
  });
}
