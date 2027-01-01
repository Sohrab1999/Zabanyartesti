/** دیسپچر پیشوندی تمرین‌های بازیابی آفلاین مباحث مکمل داستان‌ها (`hill-*`). */
import { checkAdjAdvCollocRetrievalSentence } from "./retrieval-adj-adv-colloc";
import type { RetrievalSentenceFeedback } from "./retrieval-checker";
import { checkDelexicalizedVerbsCollocRetrievalSentence } from "./retrieval-delexicalized-verbs-colloc";
import { checkNarrativeTensesStoryRetrievalSentence } from "./retrieval-narrative-tenses-story";
import { checkPrepositionalCollocRetrievalSentence } from "./retrieval-prepositional-colloc";
import { checkRelativeConnectorsStoryRetrievalSentence } from "./retrieval-relative-connectors-story";
import { checkReportedSpeechStoryRetrievalSentence } from "./retrieval-reported-speech-story";
import type { RetrievalPromptField } from "./types";

type SupplementaryChecker = (s: string, l: string, f: RetrievalPromptField, d: string) => RetrievalSentenceFeedback;
const SUPPLEMENTARY_PREFIX_CHECKERS: ReadonlyArray<readonly [string, SupplementaryChecker]> = [
  ["story-g-1-", checkNarrativeTensesStoryRetrievalSentence],
  ["story-g-2-", checkReportedSpeechStoryRetrievalSentence],
  ["story-g-3-", checkRelativeConnectorsStoryRetrievalSentence],
  ["colloc-g-1-", checkDelexicalizedVerbsCollocRetrievalSentence],
  ["colloc-g-2-", checkAdjAdvCollocRetrievalSentence],
  ["colloc-g-3-", checkPrepositionalCollocRetrievalSentence],
];

/** یافتن و اجرای بررسی‌کنندهٔ اختصاصی مباحث مکمل بر اساس پیشوند targetTense */
export function checkSupplementaryRetrievalSentence(
  sentence: string, lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const matched = SUPPLEMENTARY_PREFIX_CHECKERS.find(([prefix]) => field.targetTense.startsWith(prefix));
  return matched ? matched[1](sentence, lower, field, disclaimerFa) : checkNarrativeTensesStoryRetrievalSentence(sentence, lower, field, disclaimerFa);
}
