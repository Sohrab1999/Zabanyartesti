/**
 * تمرین‌های تقویتی کوتاه (Reinforcement) پس از بازآموزی «صفت + اسم»
 * و تمرین‌های انتقالی (Transfer) مبحث `[g7-4-1]` (پایه هفتم، درس ۴، صفحه ۷۳).
 */

import type { PracticeItem } from "../types";

export const G7_4_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-4-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "My grandfather has ___ old car.",
    promptFa: "حرف تعریف درست پیش از عبارت old car را انتخاب کنید:",
    cueHighlight: "کلمهٔ بلافاصله بعد از جای‌خالی old (شروع با o صدادار) است ← an",
    options: ["an", "a", "two", "an old cars"],
    acceptedAnswers: ["an"],
    optionErrorMap: {
      1: "g7-4-1-a-an-checks-noun-not-adj",
      2: "g7-4-1-a-an-before-plural",
      3: "g7-4-1-a-an-before-plural",
    },
    correctReasonFa: "صفت old دقیقاً بعد از جای‌خالی آمده و با حرف صدادار o شروع می‌شود؛ پس an old car درست است.",
    fullSentenceEn: "My grandfather has an old car.",
  },
  {
    id: "g7-4-1-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "That is ___ big apple.",
    promptFa: "حرف تعریف درست (a یا an) را با توجه به صفت big بنویسید:",
    cueHighlight: "کلمهٔ بلافاصله بعد از جای‌خالی big (شروع با b بی‌صدا) است ← a",
    acceptedAnswers: ["a"],
    itemErrorRules: [
      { errorCode: "g7-4-1-a-an-checks-noun-not-adj", exactWrong: ["an"], pattern: /^an$/i },
      { errorCode: "g7-4-1-a-an-before-plural", exactWrong: ["two", "some"], pattern: /^(?:two|some)$/i },
    ],
    correctReasonFa: "هرچند apple با a شروع می‌شود، صفت big (شروع با b بی‌صدا) دقیقاً بعد از جای‌خالی قرار دارد؛ پس a big apple درست است.",
    fullSentenceEn: "That is a big apple.",
  },
];

export const G7_4_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-4-1-tr-1",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "The two ___ are sleeping. (baby)",
    promptFa: "شکل جمع واژهٔ baby را در جملهٔ تازهٔ بالا بنویسید:",
    cueHighlight: "در baby قبل از y حرف بی‌صدا b است ← تبدیل y به ies",
    acceptedAnswers: ["babies"],
    itemErrorRules: [
      { errorCode: "g7-4-1-y-not-changed-to-ies", exactWrong: ["babys", "babyes", "baby"], pattern: /^bab(?:ys|yes|y)$/i },
    ],
    correctReasonFa: "در واژهٔ baby پیش از y حرف بی‌صدا (b) است؛ بنابراین در جمع y به ies تبدیل می‌شود: babies.",
    fullSentenceEn: "The two babies are sleeping.",
  },
  {
    id: "g7-4-1-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which plural pair follows the y-ending rule correctly?",
    promptFa: "کدام جفت جمع از نظر تفاوت «صامت + y» و «صدادار + y» کاملاً درست است؟",
    cueHighlight: "baby (صامت + y) ← babies | boy (صدادار + y) ← boys",
    options: ["babies / boys", "babys / boys", "babies / boies", "a babies / a boys"],
    acceptedAnswers: ["babies / boys"],
    optionErrorMap: {
      1: "g7-4-1-y-not-changed-to-ies",
      2: "g7-4-1-y-not-changed-to-ies",
      3: "g7-4-1-a-an-before-plural",
    },
    correctReasonFa: "در baby قبل از y حرف بی‌صداست (babies)، اما در boy قبل از y حرف صدادار o قرار دارد پس y ثابت می‌ماند و فقط s می‌گیرد (boys).",
    fullSentenceEn: "babies / boys",
  },
];
