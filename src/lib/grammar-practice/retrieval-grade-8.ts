/** دیسپچر پیشوندی تمرین‌های بازیابی آفلاین پایه هشتم (`grade-8` — Prospect 2). */
import { checkAppendixReviewG8RetrievalSentence } from "./retrieval-appendix-review-g8";
import { checkDoDoesG8RetrievalSentence } from "./retrieval-do-does-g8";
import { checkExpressingAbilitiesG8RetrievalSentence } from "./retrieval-expressing-abilities-g8";
import { checkHealthAdviceG8RetrievalSentence } from "./retrieval-health-advice-g8";
import { checkHobbiesFreeTimeG8RetrievalSentence } from "./retrieval-hobbies-free-time-g8";
import { checkNationalitiesG8RetrievalSentence } from "./retrieval-nationalities-g8";
import { checkPlacesCityG8RetrievalSentence } from "./retrieval-places-city-g8";
import { checkPossessiveAdjectivesG8RetrievalSentence } from "./retrieval-possessive-adjectives-g8";
import { checkSimplePresentG8RetrievalSentence } from "./retrieval-simple-present-g8";
import { checkWeatherVillageG8RetrievalSentence } from "./retrieval-weather-village-g8";
import { checkWeeklyPatternsG8RetrievalSentence } from "./retrieval-weekly-patterns-g8";
import type { RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

type G8Checker = (s: string, l: string, f: RetrievalPromptField, d: string) => RetrievalSentenceFeedback;
const GRADE_8_PREFIX_CHECKERS: ReadonlyArray<readonly [string, G8Checker]> = [
  ["g8-0-1-", checkAppendixReviewG8RetrievalSentence], ["g8-1-1-", checkNationalitiesG8RetrievalSentence],
  ["g8-2-1-", checkSimplePresentG8RetrievalSentence], ["g8-2-2-", checkDoDoesG8RetrievalSentence],
  ["g8-2-3-", checkWeeklyPatternsG8RetrievalSentence], ["g8-3-1-", checkPossessiveAdjectivesG8RetrievalSentence],
  ["g8-3-2-", checkExpressingAbilitiesG8RetrievalSentence], ["g8-4-1-", checkHealthAdviceG8RetrievalSentence],
  ["g8-5-1-", checkPlacesCityG8RetrievalSentence], ["g8-6-1-", checkWeatherVillageG8RetrievalSentence],
  ["g8-7-1-", checkHobbiesFreeTimeG8RetrievalSentence],
];

/** یافتن و اجرای بررسی‌کنندهٔ اختصاصی مباحث پایه هشتم بر اساس پیشوند targetTense */
export function checkGrade8RetrievalSentence(
  sentence: string, lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const matched = GRADE_8_PREFIX_CHECKERS.find(([prefix]) => field.targetTense.startsWith(prefix));
  return matched ? matched[1](sentence, lower, field, disclaimerFa) : checkAppendixReviewG8RetrievalSentence(sentence, lower, field, disclaimerFa);
}
