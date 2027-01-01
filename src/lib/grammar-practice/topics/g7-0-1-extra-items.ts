/**
 * تمرین‌های تقویتی (پس از بازآموزی) و انتقالی (پس از پلهٔ ۳) مبحث `[g7-0-1]` — الفبای انگلیسی.
 */

import type { PracticeItem } from "../types";

export const G7_0_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-0-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Choose the sentence where both the person's name and the continent are capitalized:",
    promptFa: "تقویتی ۱ — کدام گزینه نام شخص (Hassan) و نام قاره (Asia) را طبق کتاب با حرف بزرگ نوشته است؟",
    cueHighlight: "ابتدای جمله + نام شخص (Hassan) و نام قاره (Asia) هر دو با حرف بزرگ",
    options: [
      "hassan lives in Asia.",
      "Hassan lives in asia.",
      "Hassan lives in Asia.",
      "hassan lives in asia.",
    ],
    acceptedAnswers: ["Hassan lives in Asia."],
    optionErrorMap: {
      0: "g7-0-1-missing-capital-start",
      1: "g7-0-1-lowercase-proper-noun",
      3: "g7-0-1-missing-capital-start",
    },
    correctReasonFa: "در «Hassan lives in Asia.»، هم نام شخص در ابتدای جمله و هم نام قاره با حرف بزرگ نوشته شده‌اند.",
    fullSentenceEn: "Hassan lives in Asia.",
  },
  {
    id: "g7-0-1-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "I speak ___. (english)",
    promptFa: "تقویتی ۲ — نام زبان داخل پرانتز را با رعایت قاعدهٔ بزرگ‌نویسی بنویسید:",
    cueHighlight: "نام زبان‌ها (Persian / English) همیشه با حرف بزرگ شروع می‌شوند",
    acceptedAnswers: ["English"],
    itemErrorRules: [
      { errorCode: "g7-0-1-lowercase-proper-noun", exactWrong: ["english"], pattern: /^english$/ },
      { errorCode: "g7-0-1-case-pair-confusion", exactWrong: ["ENGLISH"], pattern: /^ENGLISH$/ },
    ],
    correctReasonFa: "«English» نام زبان است و حتی در انتهای جمله باید با حرف بزرگ E نوشته شود.",
    fullSentenceEn: "I speak English.",
  },
];

export const G7_0_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-0-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "Choose the sentence with accurate capitalization for person, city, and month:",
    promptFa: "انتقالی ۱ — کدام جمله تمام قواعد بزرگ‌نویسی (ابتدای جمله، نام شخص، شهر و ماه) را رعایت کرده است؟",
    cueHighlight: "Sara (شخص و ابتدای جمله) + Shiraz (شهر) + Mehr (ماه)",
    options: [
      "sara lives in Shiraz and was born in Mehr.",
      "Sara lives in shiraz and was born in Mehr.",
      "Sara lives in Shiraz and was born in mehr.",
      "Sara lives in Shiraz and was born in Mehr.",
    ],
    acceptedAnswers: ["Sara lives in Shiraz and was born in Mehr."],
    optionErrorMap: {
      0: "g7-0-1-missing-capital-start",
      1: "g7-0-1-lowercase-proper-noun",
      2: "g7-0-1-lowercase-proper-noun",
    },
    correctReasonFa: "هر سه اسم خاص Sara، Shiraz و Mehr به‌درستی با حرف بزرگ نوشته شده‌اند.",
    fullSentenceEn: "Sara lives in Shiraz and was born in Mehr.",
  },
  {
    id: "g7-0-1-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "How many distinct English vowels (from a, e, i, o, u) appear in the word 'education'?",
    promptFa: "انتقالی ۲ — در کلمهٔ «education» چند حرف صدادار متفاوت از فهرست ۵گانهٔ کتاب (a, e, i, o, u) وجود دارد؟",
    cueHighlight: "حروف صدادار کلمهٔ e-d-u-c-a-t-i-o-n را با a, e, i, o, u مقایسه کن",
    options: [
      "فقط ۳ حرف صدادار (a, e, i)",
      "فقط ۴ حرف صدادار (بدون u)",
      "هر ۵ حرف صدادار (a, e, i, o, u)",
      "۶ حرف صدادار (با احتساب n)",
    ],
    acceptedAnswers: ["هر ۵ حرف صدادار (a, e, i, o, u)"],
    optionErrorMap: {
      0: "g7-0-1-vowel-consonant-confusion",
      1: "g7-0-1-vowel-consonant-confusion",
      3: "g7-0-1-vowel-consonant-confusion",
    },
    correctReasonFa: "کلمهٔ education هر پنج حرف صدادار انگلیسی یعنی e، u، a، i و o را یک‌جا در خود دارد.",
    fullSentenceEn: "The word 'education' contains all five vowels: a, e, i, o, and u.",
  },
];
