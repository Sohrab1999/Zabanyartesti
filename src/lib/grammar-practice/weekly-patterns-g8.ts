/**
 * منطق دامنهٔ مبحث [g8-2-3] — نکات مهم درس دوم (ایام هفته، شبانه‌روز و الگوها).
 * منطبق با صفحات ۲۵ و ۲۶ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۳۷۷–۴۶۲).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_2_3_EXAMPLES = [
  "What do you do in the mornings? — I go to school.",
  "A: When do you go shopping? — B: Every Sunday afternoon.",
  "A: What days do you play sports? — B: On Mondays and Fridays.",
] as const;

export const TEXTBOOK_G8_2_3_ST_WORDS = [
  "street",
  "study",
  "start",
  "stand up",
  "stay",
] as const;

const WEEKDAYS =
  "(?:saturday|sunday|monday|tuesday|wednesday|thursday|friday)s?";
const DAY_PARTS_WITH_IN = "(?:the\\s+)?(?:mornings?|afternoons?|evenings?)";
const COMMON_ACTIVITIES =
  "(?:play\\s+sports|go\\s+shopping|go\\s+to\\s+school|study\\s+english|do\\s+homework|read\\s+books|visit\\s+relatives|clean\\s+the\\s+room|watch\\s+tv|practice\\s+english|swim|study|read|work|play|exercise)";

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectInBeforeDaysOrOnBeforeMorningError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    new RegExp(`\\bin\\s+${WEEKDAYS}\\b`, "i").test(s) ||
    new RegExp(`\\bon\\s+${DAY_PARTS_WITH_IN}\\b`, "i").test(s)
  );
}

export function detectOnBeforeEveryError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\bon\s+every\b/i.test(s);
}

export function detectWhatVsWhenMismatchError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  const hasWhatQ = /\bwhat\s+do\s+you\s+do\b/i.test(s);
  const hasWhenOrDaysQ = /\b(?:when|what\s+days)\s+do\s+you\b/i.test(s);
  if (/\b(?:when|what\s+days)\s+do\s+you\s+do\b/i.test(s)) return true;
  if (hasWhatQ && new RegExp(`(?:—|-)\\s*(?:on\\s+${WEEKDAYS}|every\\s+${WEEKDAYS})`, "i").test(s)) {
    return !/\b(?:i|we)\s+[a-z]+/i.test(s.split(/—|-/).pop() ?? "");
  }
  if (hasWhenOrDaysQ && /(?:—|-)\s*i\s+go\s+to\s+school\s*\.?$/i.test(s)) return true;
  return false;
}

export interface G823QuestionAnalysis {
  startsWithWhatDaysPattern: boolean;
  hasActivityAndQuestionMark: boolean;
  hasNoPrepositionOrPatternError: boolean;
}

export interface G823AnswerAnalysis {
  usesOnBeforeWeekday: boolean;
  hasCompleteScheduleStatement: boolean;
  hasNoPrepositionErrors: boolean;
}

export function analyzeG823WhatDaysQuestion(text: string): G823QuestionAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return {
      startsWithWhatDaysPattern: false,
      hasActivityAndQuestionMark: false,
      hasNoPrepositionOrPatternError: false,
    };
  }
  const startsWithWhatDaysPattern = /^what\s+days\s+do\s+you\b/i.test(s);
  const hasActivity =
    new RegExp(`^what\\s+days\\s+do\\s+you\\s+${COMMON_ACTIVITIES}`, "i").test(s) ||
    /^what\s+days\s+do\s+you\s+(?!do\b)[a-z]{2,}/i.test(s);
  const hasActivityAndQuestionMark = hasActivity && /\?\s*$/.test(s);
  const hasNoPrepositionOrPatternError =
    !detectInBeforeDaysOrOnBeforeMorningError(s) &&
    !detectOnBeforeEveryError(s) &&
    !detectWhatVsWhenMismatchError(s);
  return {
    startsWithWhatDaysPattern,
    hasActivityAndQuestionMark,
    hasNoPrepositionOrPatternError,
  };
}

export function analyzeG823OnDaysAnswer(text: string): G823AnswerAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return {
      usesOnBeforeWeekday: false,
      hasCompleteScheduleStatement: false,
      hasNoPrepositionErrors: false,
    };
  }
  const usesOnBeforeWeekday = new RegExp(`\\bon\\s+${WEEKDAYS}\\b`, "i").test(s);
  const hasNoPrepositionErrors =
    !detectInBeforeDaysOrOnBeforeMorningError(s) &&
    !detectOnBeforeEveryError(s);
  const hasCompleteScheduleStatement =
    usesOnBeforeWeekday && s.split(/\s+/).length >= 2 && hasNoPrepositionErrors;
  return {
    usesOnBeforeWeekday,
    hasCompleteScheduleStatement,
    hasNoPrepositionErrors,
  };
}
