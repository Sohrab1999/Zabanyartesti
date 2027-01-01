/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-4-1].
 */

import type { PracticeItem } from "../types";

export const G9_4_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-4-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct question for \"This is Ali's bag.\":",
    promptFa: "تمرین تقویتی ۱: کدام سؤال از دسته اول (Whose + اسم) برای «This is Ali's bag.» درست است؟",
    cueHighlight: "Whose اسم‌گیر است؛ اسم bag بلافاصله پس از آن می‌آید",
    options: [
      "Whose bag is this?",
      "Whose is this bag?",
      "Who's bag is this?",
      "Whose bag is this Ali's?",
    ],
    acceptedAnswers: ["Whose bag is this?"],
    optionErrorMap: {
      1: "g9-4-1-splitting-noun-from-group1-wh",
      3: "g9-4-1-keeping-answer-word-in-question",
    },
    correctReasonFa: "ابتدا Whose + اسم (bag)، سپس فعل کمکی (is) و فاعل (this)، با حذف Ali's.",
    fullSentenceEn: "Whose bag is this?",
  },
  {
    id: "g9-4-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "They saw him yesterday. -> When did they ___ him?",
    promptFa: "تمرین تقویتی ۲: پس از فعل کمکی did، شکل صحیح فعل saw را بنویسید:",
    cueHighlight: "در حضور did، فعل اصلی به شکل ساده برمی‌گردد",
    acceptedAnswers: ["see"],
    itemErrorRules: [
      { errorCode: "g9-4-1-keeping-past-verb-after-did", exactWrong: ["saw"], pattern: /^saw$/i },
    ],
    correctReasonFa: "در جملهٔ سؤالی گذشته با did، شکل سادهٔ saw یعنی see به کار می‌رود.",
    fullSentenceEn: "When did they see him?",
  },
];

export const G9_4_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-4-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which list contains ONLY Group 1 (noun-taking) Wh-words?",
    promptFa: "تمرین انتقالی ۱: کدام گزینه دقیقاً ۴ کلمهٔ پرسشی دسته اول (اسم‌گیر) را در خود دارد؟",
    cueHighlight: "جدول اول کتاب: ۴ کلمهٔ پرسشی که ابتدا اسم پس از آن‌ها می‌آید",
    options: [
      "How many, How much, Whose, Which",
      "What, When, Where, Who",
      "How old, What time, What day, What color",
      "How, Why, When, Where",
    ],
    acceptedAnswers: ["How many, How much, Whose, Which"],
    correctReasonFa: "بر اساس جدول اول درسنامه، دقیقاً همین ۴ کلمهٔ پرسشی ابتدا اسم می‌گیرند.",
    fullSentenceEn: "How many books do you have? How much milk does he drink?",
  },
  {
    id: "g9-4-1-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "The clever boy won the prize. -> ___ won the prize?",
    promptFa: "تمرین انتقالی ۲ (دسته اول با صفت حذفی): دو واژهٔ آغازین سؤال را با Which + اسم بنویسید:",
    cueHighlight: "صفت clever حذف می‌شود و اسم boy بلافاصله پس از Which می‌آید",
    acceptedAnswers: ["Which boy", "which boy"],
    correctReasonFa: "برای حذف صفت توصیفی (clever) از Which + اسم (boy) استفاده می‌کنیم: Which boy won the prize?",
    fullSentenceEn: "Which boy won the prize?",
  },
];
