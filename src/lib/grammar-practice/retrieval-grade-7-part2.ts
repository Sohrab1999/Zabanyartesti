/** جدول پیشوندی بررسی‌کننده‌های بازیابی بخش دوم پایه هفتم (`grade-7` — درس ۲ تا ۸). */

import { checkAAnPluralRetrievalSentence } from "./retrieval-a-an-plural-rules";
import { checkAlwaysPluralPairItemsRetrievalSentence } from "./retrieval-always-plural-pair-items";
import { checkCardinalOrdinalRetrievalSentence } from "./retrieval-cardinal-ordinal-numbers";
import type { RetrievalSentenceFeedback } from "./retrieval-checker";
import { checkDaysAndMonthsRetrievalSentence } from "./retrieval-days-and-months";
import { checkDecimalsFractionsPercentRetrievalSentence } from "./retrieval-decimals-fractions-percent";
import { checkDemonstrativesRetrievalSentence } from "./retrieval-demonstratives";
import { checkMakingSuggestionsRetrievalSentence } from "./retrieval-making-suggestions";
import { checkMeetingPossessiveRetrievalSentence } from "./retrieval-meeting-possessive-s";
import { checkPhoneNumbersAndAddressesRetrievalSentence } from "./retrieval-phone-numbers-and-addresses";
import { checkPresentContinuousAdjectivesRetrievalSentence } from "./retrieval-present-continuous-adjectives";
import { checkPresentSimpleG7RetrievalSentence } from "./retrieval-present-simple-g7";
import { checkTellingTheTimeRetrievalSentence } from "./retrieval-telling-the-time";
import { checkToBeQuestionsShortAnswersRetrievalSentence } from "./retrieval-to-be-questions-short-answers";
import { checkWhereAndWhatQuestionsRetrievalSentence } from "./retrieval-where-and-what-questions";
import { checkWhoAndCanRetrievalSentence } from "./retrieval-who-and-can";
import type { RetrievalPromptField } from "./types";

type PrefixChecker = (s: string, l: string, f: RetrievalPromptField, d: string) => RetrievalSentenceFeedback;

export const GRADE_7_PART2_PREFIX_CHECKERS: ReadonlyArray<readonly [string, PrefixChecker]> = [
  ["g7-2-1-", checkDemonstrativesRetrievalSentence], ["g7-2-2-", checkWhoAndCanRetrievalSentence],
  ["g7-2-3-", checkMeetingPossessiveRetrievalSentence], ["g7-3-1-", checkCardinalOrdinalRetrievalSentence],
  ["g7-3-2-", checkDecimalsFractionsPercentRetrievalSentence], ["g7-3-3-", checkDaysAndMonthsRetrievalSentence],
  ["g7-4-1-", checkAAnPluralRetrievalSentence], ["g7-4-2-", checkToBeQuestionsShortAnswersRetrievalSentence],
  ["g7-5-1-", checkAlwaysPluralPairItemsRetrievalSentence], ["g7-5-2-", checkPresentSimpleG7RetrievalSentence],
  ["g7-5-3-", checkPresentContinuousAdjectivesRetrievalSentence], ["g7-6-1-", checkWhereAndWhatQuestionsRetrievalSentence],
  ["g7-7-1-", checkTellingTheTimeRetrievalSentence], ["g7-7-2-", checkPhoneNumbersAndAddressesRetrievalSentence],
  ["g7-8-1-", checkMakingSuggestionsRetrievalSentence],
];
