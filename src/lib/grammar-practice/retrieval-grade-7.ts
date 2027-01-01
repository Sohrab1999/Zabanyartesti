/** دیسپچر پیشوندی تمرین‌های بازیابی آفلاین پایه هفتم (`grade-7` — Prospect 1). */
import { checkAlphabetRetrievalSentence } from "./retrieval-alphabet";
import type { RetrievalSentenceFeedback } from "./retrieval-checker";
import { GRADE_7_PART2_PREFIX_CHECKERS } from "./retrieval-grade-7-part2";
import { checkIntroducingYourselfRetrievalSentence } from "./retrieval-introducing-yourself";
import { checkLetterCombinationsRetrievalSentence } from "./retrieval-letter-combinations";
import { checkPronounsPossessivesRetrievalSentence } from "./retrieval-pronouns-possessives";
import { checkTitlesOfRespectRetrievalSentence } from "./retrieval-titles-of-respect";
import { checkVerbToBeRetrievalSentence } from "./retrieval-verb-to-be";
import type { RetrievalPromptField } from "./types";

type Grade7PrefixChecker = (s: string, l: string, f: RetrievalPromptField, d: string) => RetrievalSentenceFeedback;

const GRADE_7_PREFIX_CHECKERS: ReadonlyArray<readonly [string, Grade7PrefixChecker]> = [
  ["g7-0-1-", checkAlphabetRetrievalSentence],
  ["g7-0-2-", checkLetterCombinationsRetrievalSentence],
  ["g7-0-3-", checkPronounsPossessivesRetrievalSentence],
  ["g7-1-1-", checkIntroducingYourselfRetrievalSentence],
  ["g7-1-2-", checkVerbToBeRetrievalSentence],
  ["g7-1-3-", checkTitlesOfRespectRetrievalSentence],
  ...GRADE_7_PART2_PREFIX_CHECKERS,
];

/** یافتن و اجرای بررسی‌کنندهٔ اختصاصی مباحث پایه هفتم بر اساس پیشوند targetTense */
export function checkGrade7RetrievalSentence(
  sentence: string, lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const matched = GRADE_7_PREFIX_CHECKERS.find(([prefix]) => field.targetTense.startsWith(prefix));
  return matched
    ? matched[1](sentence, lower, field, disclaimerFa)
    : checkAlphabetRetrievalSentence(sentence, lower, field, disclaimerFa);
}
