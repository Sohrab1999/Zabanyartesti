/** زیردیسپچر کتاب‌محور بازیابی آفلاین پایه دوازدهم (`g12-1-1` تا `g12-3-2`) برای حفظ سقف `retrieval-dispatch.ts`. */

import { checkCollocationsRetrievalSentence } from "./retrieval-collocations";
import { checkConjunctionsRetrievalSentence } from "./retrieval-conjunctions";
import type { RetrievalSentenceFeedback } from "./retrieval-checker";
import { checkModalPassiveRetrievalSentence } from "./retrieval-modal-passive";
import { checkParagraphWritingRetrievalSentence } from "./retrieval-paragraph-writing";
import { checkPassiveVoiceRetrievalSentence } from "./retrieval-passive-voice";
import { checkPastPerfectRetrievalSentence } from "./retrieval-past-perfect";
import { checkRelativePronounsRetrievalSentence } from "./retrieval-relative-pronouns";
import { checkSecondConditionalRetrievalSentence } from "./retrieval-second-conditional";
import { checkTagQuestionsRetrievalSentence } from "./retrieval-tag-questions";
import type { RetrievalPromptField } from "./types";

type G12Checker = (s: string, l: string, f: RetrievalPromptField, d: string) => RetrievalSentenceFeedback;

const GRADE_12_CHECKERS: ReadonlyArray<readonly [string, G12Checker]> = [
  ["g12-1-1-", checkPassiveVoiceRetrievalSentence],
  ["g12-1-2-", checkTagQuestionsRetrievalSentence],
  ["g12-1-3-", checkCollocationsRetrievalSentence],
  ["g12-1-4-", checkConjunctionsRetrievalSentence],
  ["g12-2-1-", checkRelativePronounsRetrievalSentence],
  ["g12-2-2-", checkSecondConditionalRetrievalSentence],
  ["g12-2-3-", checkParagraphWritingRetrievalSentence],
  ["g12-3-1-", checkPastPerfectRetrievalSentence],
  ["g12-3-2-", checkModalPassiveRetrievalSentence],
];

export function checkGrade12RetrievalSentence(
  s: string, l: string, f: RetrievalPromptField, d: string,
): RetrievalSentenceFeedback {
  const matched = GRADE_12_CHECKERS.find(([prefix]) => f.targetTense.startsWith(prefix));
  return matched ? matched[1](s, l, f, d) : { fieldId: f.id, sentence: s, isReady: false, checks: [], disclaimerFa: d };
}
