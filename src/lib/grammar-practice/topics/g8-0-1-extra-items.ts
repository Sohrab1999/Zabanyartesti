/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای `[g8-0-1]`.
 */

import type { PracticeItem } from "../types";

export const G8_0_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-0-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "In the international calendar (page 96), which days are weekdays?",
    promptFa: "تمرین تقویتی ۱: بر اساس متن صفحهٔ ۹۶ کتاب، روزهای کاری (weekdays) شامل کدام روزهاست؟",
    cueHighlight: "پنج روز غیرتعطیل در استاندارد بین‌المللی کتاب (صفحهٔ ۹۶)",
    options: [
      "Monday to Friday",
      "Saturday and Sunday",
      "Thursday and Friday",
      "Friday only",
    ],
    acceptedAnswers: ["Monday to Friday"],
    optionErrorMap: {
      1: "g8-0-1-weekday-weekend-cultural-confusion",
      2: "g8-0-1-weekday-weekend-cultural-confusion",
      3: "g8-0-1-weekday-weekend-cultural-confusion",
    },
    correctReasonFa: "مطابق متن صفحهٔ ۹۶، weekdays شامل ۵ روز کاری از دوشنبه تا جمعه (Monday to Friday) است.",
    fullSentenceEn: "Weekdays are Monday to Friday.",
  },
  {
    id: "g8-0-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "What do you do ___ Fridays?",
    promptFa: "تمرین تقویتی ۲: حرف اضافهٔ درست را پیش از Fridays بنویسید: What do you do ___ Fridays?",
    cueHighlight: "مشابه آزمون پایان‌ترم ص ۸۹ (On Mondays): پیش از روزهای هفته فقط on می‌آید",
    acceptedAnswers: ["on"],
    itemErrorRules: [
      { errorCode: "g8-0-1-wrong-preposition-for-days", exactWrong: ["in", "at"], pattern: /^(?:in|at)$/i },
    ],
    correctReasonFa: "پیش از نام روزهای هفته حتی در حالت جمع (Fridays / Mondays) نیز حرف اضافهٔ on می‌آید.",
    fullSentenceEn: "What do you do on Fridays?",
  },
];

export const G8_0_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-0-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "She has a ___ (بنفش) bag and her birthday is in ___ (مارس).",
    promptFa: "تمرین انتقالی ۱: بر اساس جدول رنگ‌ها و ماه‌های صفحات ۹۶ و ۹۷، کدام جفت واژه دقیق است؟",
    cueHighlight: "رنگ «بنفش» = purple و نام ماه میلادی همیشه با حرف بزرگ آغاز می‌شود (March)",
    options: [
      "purple / March",
      "purple / march",
      "pink / March",
      "beige / march",
    ],
    acceptedAnswers: ["purple / March"],
    optionErrorMap: {
      1: "g8-0-1-lowercase-day-or-month",
      2: "g8-0-1-weekday-weekend-cultural-confusion",
      3: "g8-0-1-lowercase-day-or-month",
    },
    correctReasonFa: "مطابق جداول صفحات ۹۶–۹۷، «بنفش» برابر purple است و نام ماه مارس با حرف بزرگ March نوشته می‌شود.",
    fullSentenceEn: "She has a purple bag and her birthday is in March.",
  },
  {
    id: "g8-0-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "Order the blocks to write the weekend activity sentence:",
    promptFa: "واژه‌های زیر را مرتب کنید تا جملهٔ درست دربارهٔ آخر هفته ساخته شود:",
    cueHighlight: "ترتیب درست: We + stay home + on weekends + .",
    wordBank: ["weekends", "on", "stay", "We", "home", "."],
    acceptedAnswers: ["We stay home on weekends.", "We stay home on weekends .", "We stay home on weekends"],
    itemErrorRules: [
      { errorCode: "g8-0-1-wrong-preposition-for-days", pattern: /^(?:on|weekends)\b/i },
    ],
    correctReasonFa: "جملهٔ درست عبارت است از: We stay home on weekends.",
    fullSentenceEn: "We stay home on weekends.",
  },
];
