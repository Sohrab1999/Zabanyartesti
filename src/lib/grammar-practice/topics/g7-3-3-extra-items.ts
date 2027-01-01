/**
 * تمرین‌های تقویتی (پس از بازآموزی) و انتقالی (تثبیت در بافت تازه) مبحث `[g7-3-3]`.
 * پوشش بازآموزی on/in، بزرگ‌نویسی caseSensitive ماه June و جملهٔ ترکیبی هر ۳ قاعدهٔ صفحه ۶۴.
 */

import type { PracticeItem } from "../types";

export const G7_3_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-3-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "We visit our friends ___ Friday.",
    promptFa: "حرف اضافهٔ درست پیش از روز Friday را انتخاب کنید:",
    cueHighlight: "Friday روز هفته است ← حرف اضافهٔ on",
    options: ["on", "in", "at", "of"],
    acceptedAnswers: ["on"],
    optionErrorMap: { 1: "g7-3-3-in-on-swap", 2: "g7-3-3-in-on-swap", 3: "g7-3-3-in-on-swap" },
    correctReasonFa: "برای روزهای هفته (مانند Friday) همیشه از حرف اضافهٔ on استفاده می‌کنیم: on Friday.",
    fullSentenceEn: "We visit our friends on Friday.",
  },
  {
    id: "g7-3-3-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "When is your birthday? — It's ___ Bahman.",
    promptFa: "حرف اضافهٔ درست جملهٔ صفحه ۶۰ کتاب را در جای‌خالی بنویسید:",
    cueHighlight: "Bahman نام ماه است ← حرف اضافهٔ in",
    acceptedAnswers: ["in"],
    itemErrorRules: [
      { errorCode: "g7-3-3-in-on-swap", exactWrong: ["on", "at", "of"], pattern: /^(?:on|at|of)$/i },
    ],
    correctReasonFa: "پیش از نام ماه‌ها (از جمله ماه‌های شمسی مانند Bahman) حرف اضافهٔ in می‌آید: It's in Bahman.",
    fullSentenceEn: "It's in Bahman.",
  },
];

export const G7_3_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-3-3-tr-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "My brother's birthday is in ___. (ژوئن)",
    promptFa: "نام انگلیسی ماه «ژوئن» را با رعایت بزرگ‌نویسی در جای‌خالی بنویسید:",
    cueHighlight: "حرف اول نام ماه‌ها همیشه بزرگ است ← June",
    acceptedAnswers: ["June"],
    itemErrorRules: [
      { errorCode: "g7-3-3-lowercase-day-month", exactWrong: ["june"], pattern: /^june$/ },
      { errorCode: "g7-3-3-in-on-swap", exactWrong: ["on June", "on june"], pattern: /^on\s+june$/i },
    ],
    correctReasonFa: "نام ماه‌های سال در هر جای جمله با حرف اول بزرگ نوشته می‌شوند: in June.",
    fullSentenceEn: "My brother's birthday is in June.",
  },
  {
    id: "g7-3-3-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the sentence that follows all three Lesson 3 rules (on/in, capitalization, plural after 2+):",
    promptFa: "کدام جمله از نظر هر سه نکتهٔ صفحه ۶۴ (حرف اضافهٔ زمان، بزرگ‌نویسی و جمع پس از عدد) کاملاً درست است؟",
    cueHighlight: "seven days (جمع) + on Monday (on و حرف بزرگ M)",
    options: [
      "There are seven days in a week, and our class is on Monday.",
      "There are seven days in a week, and our class is on monday.",
      "There are seven days in a week, and our class is in Monday.",
      "There are seven day in a week, and our class is on Monday.",
    ],
    acceptedAnswers: ["There are seven days in a week, and our class is on Monday."],
    optionErrorMap: {
      1: "g7-3-3-lowercase-day-month",
      2: "g7-3-3-in-on-swap",
      3: "g7-3-3-singular-after-plural-number",
    },
    correctReasonFa: "در جملهٔ اول هر سه قاعده رعایت شده است: جمع پس از seven (seven days)، حرف اضافهٔ on و بزرگ‌نویسی Monday.",
    fullSentenceEn: "There are seven days in a week, and our class is on Monday.",
  },
];
