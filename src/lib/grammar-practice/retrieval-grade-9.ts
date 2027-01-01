/** دیسپچر پیشوندی تمرین‌های بازیابی آفلاین پایه نهم (`grade-9` — Prospect 3). */
import { checkAdverbsOfFrequencyG9RetrievalSentence } from "./retrieval-adverbs-of-frequency-g9";
import { checkArticlesG9RetrievalSentence } from "./retrieval-articles-g9";
import type { RetrievalSentenceFeedback } from "./retrieval-checker";
import { checkObjectPronounsG9RetrievalSentence } from "./retrieval-object-pronouns-g9";
import { checkPossessionG9RetrievalSentence } from "./retrieval-possession-g9";
import { checkPossessiveAdjectivesG9RetrievalSentence } from "./retrieval-possessive-adjectives-g9";
import { checkPresentContinuousG9RetrievalSentence } from "./retrieval-present-continuous-g9";
import { checkSimplePastG9RetrievalSentence } from "./retrieval-simple-past-g9";
import { checkSimplePresentG9RetrievalSentence } from "./retrieval-simple-present-g9";
import { checkThereDemoPluralsG9RetrievalSentence } from "./retrieval-there-demo-plurals-g9";
import { checkVerbToBeG9RetrievalSentence } from "./retrieval-verb-to-be-g9";
import { checkWhQuestionsG9RetrievalSentence } from "./retrieval-wh-questions-g9";
import { checkWordOrderPronounsG9RetrievalSentence } from "./retrieval-word-order-pronouns-g9";
import type { RetrievalPromptField } from "./types";

type G9Checker = (s: string, l: string, f: RetrievalPromptField, d: string) => RetrievalSentenceFeedback;
const GRADE_9_PREFIX_CHECKERS: ReadonlyArray<readonly [string, G9Checker]> = [
  ["g9-1-1-", checkWordOrderPronounsG9RetrievalSentence], ["g9-1-2-", checkVerbToBeG9RetrievalSentence],
  ["g9-1-3-", checkArticlesG9RetrievalSentence], ["g9-1-4-", checkThereDemoPluralsG9RetrievalSentence],
  ["g9-2-1-", checkPresentContinuousG9RetrievalSentence], ["g9-2-2-", checkPossessionG9RetrievalSentence],
  ["g9-3-1-", checkSimplePresentG9RetrievalSentence], ["g9-3-2-", checkPossessiveAdjectivesG9RetrievalSentence],
  ["g9-4-1-", checkWhQuestionsG9RetrievalSentence], ["g9-4-2-", checkAdverbsOfFrequencyG9RetrievalSentence],
  ["g9-5-1-", checkSimplePastG9RetrievalSentence], ["g9-6-1-", checkObjectPronounsG9RetrievalSentence],
];

/** یافتن و اجرای بررسی‌کنندهٔ اختصاصی مباحث پایه نهم بر اساس پیشوند targetTense */
export function checkGrade9RetrievalSentence(
  sentence: string, lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const matched = GRADE_9_PREFIX_CHECKERS.find(([prefix]) => field.targetTense.startsWith(prefix));
  return matched ? matched[1](sentence, lower, field, disclaimerFa) : checkWordOrderPronounsG9RetrievalSentence(sentence, lower, field, disclaimerFa);
}
