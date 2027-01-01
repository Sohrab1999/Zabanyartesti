/** زیردیسپچر کتاب‌محور بازیابی آفلاین پایه یازدهم (`g11-1-1` تا `g11-3-3`) برای حفظ سقف `retrieval-dispatch.ts`. */

import type { RetrievalSentenceFeedback } from "./retrieval-checker";
import { checkCountableUncountableRetrievalSentence } from "./retrieval-countable-uncountable";
import { checkEdIngRetrievalSentence } from "./retrieval-ed-ing";
import { checkFirstConditionalRetrievalSentence } from "./retrieval-first-conditional";
import { checkGerundRetrievalSentence } from "./retrieval-gerund";
import { checkInfinitiveRetrievalSentence } from "./retrieval-infinitive";
import { checkNumbersWordOrderRetrievalSentence } from "./retrieval-numbers-word-order";
import { checkPhrasalVerbsRetrievalSentence } from "./retrieval-phrasal-verbs";
import { checkPresentPerfectRetrievalSentence } from "./retrieval-present-perfect";
import { checkQuantifiersRetrievalSentence } from "./retrieval-quantifiers";
import type { RetrievalPromptField } from "./types";

type G11Checker = (s: string, l: string, f: RetrievalPromptField, d: string) => RetrievalSentenceFeedback;

const GRADE_11_CHECKERS: ReadonlyArray<readonly [string, G11Checker]> = [
  ["g11-1-1-", checkCountableUncountableRetrievalSentence],
  ["g11-1-2-", checkQuantifiersRetrievalSentence],
  ["g11-1-3-", checkNumbersWordOrderRetrievalSentence],
  ["g11-2-1-", checkPresentPerfectRetrievalSentence],
  ["g11-2-2-", checkPhrasalVerbsRetrievalSentence],
  ["g11-2-3-", checkGerundRetrievalSentence],
  ["g11-3-1-", checkFirstConditionalRetrievalSentence],
  ["g11-3-2-", checkEdIngRetrievalSentence],
  ["g11-3-3-", checkInfinitiveRetrievalSentence],
];

export function checkGrade11RetrievalSentence(s: string, l: string, f: RetrievalPromptField, d: string): RetrievalSentenceFeedback {
  const matched = GRADE_11_CHECKERS.find(([prefix]) => f.targetTense.startsWith(prefix));
  return matched ? matched[1](s, l, f, d) : { fieldId: f.id, sentence: s, isReady: false, checks: [], disclaimerFa: d };
}
