/** دیسپچ پیشوندی تمرین‌های بازیابی آفلاین پایه‌های دهم تا دوازدهم (حفظ سقف ≤ ۴۵ خط). */
import { checkAdjectivesRetrievalSentence } from "./retrieval-adjectives";
import { checkAdverbsRetrievalSentence } from "./retrieval-adverbs";
import type { RetrievalSentenceFeedback } from "./retrieval-checker";
import { checkFutureSimpleRetrievalSentence } from "./retrieval-future-simple";
import { checkGrade7RetrievalSentence } from "./retrieval-grade-7";
import { checkGrade8RetrievalSentence } from "./retrieval-grade-8";
import { checkGrade9RetrievalSentence } from "./retrieval-grade-9";
import { checkGrade11RetrievalSentence } from "./retrieval-grade-11";
import { checkGrade12RetrievalSentence } from "./retrieval-grade-12";
import { checkModalsRetrievalSentence } from "./retrieval-modals";
import { checkNounsDeterminersRetrievalSentence } from "./retrieval-nouns-determiners";
import { checkPastContinuousRetrievalSentence } from "./retrieval-past-continuous";
import { checkPastSimpleRetrievalSentence } from "./retrieval-past-simple";
import { checkPrepositionsRetrievalSentence } from "./retrieval-prepositions";
import { checkReflexiveRetrievalSentence } from "./retrieval-reflexive";
import { checkStateActionRetrievalSentence } from "./retrieval-state-action";
import { checkSupplementaryRetrievalSentence } from "./retrieval-supplementary";
import type { RetrievalPromptField } from "./types";

type PrefixChecker = (s: string, l: string, f: RetrievalPromptField, d: string) => RetrievalSentenceFeedback;
const PREFIX_CHECKERS: ReadonlyArray<readonly [string, PrefixChecker]> = [
  ["past-simple-", checkPastSimpleRetrievalSentence], ["future-", checkFutureSimpleRetrievalSentence],
  ["nouns-", checkNounsDeterminersRetrievalSentence], ["adjectives-", checkAdjectivesRetrievalSentence],
  ["past-continuous-", checkPastContinuousRetrievalSentence], ["reflexive-", checkReflexiveRetrievalSentence],
  ["state-action-", checkStateActionRetrievalSentence], ["modals-", checkModalsRetrievalSentence],
  ["prepositions-", checkPrepositionsRetrievalSentence], ["adverbs-", checkAdverbsRetrievalSentence],
  ["g7-", checkGrade7RetrievalSentence], ["g8-", checkGrade8RetrievalSentence], ["g9-", checkGrade9RetrievalSentence],
  ["g11-", checkGrade11RetrievalSentence], ["g12-", checkGrade12RetrievalSentence],
  ["story-g-", checkSupplementaryRetrievalSentence],
  ["colloc-g-", checkSupplementaryRetrievalSentence],
];

/** یافتن و اجرای بررسی‌کنندهٔ اختصاصی بر اساس پیشوند targetTense */
export function dispatchRetrievalByPrefix(
  sentence: string, lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback | null {
  const matched = PREFIX_CHECKERS.find(([prefix]) => field.targetTense.startsWith(prefix));
  return matched ? matched[1](sentence, lower, field, disclaimerFa) : null;
}
