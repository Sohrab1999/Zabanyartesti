/**
 * ۲ تمرین تقویتی (Reinforcement) پس از بازآموزی و ۲ تمرین انتقالی (Transfer)
 * برای مبحث [g11-1-1] اسامی قابل شمارش و غیرقابل شمارش (`grade-11:g11-1-1`).
 */

import type { PracticeItem } from "../types";

export const G11_1_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-1-1-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "My teacher gave me some useful ___ and ___ for the project.",
    promptFa: "تمرین تقویتی ۱ (۸ کلمهٔ پرتلهٔ فارسی): کدام جفت با غیرقابل‌شمارش‌بودن advice و information سازگار است؟",
    cueHighlight: "advice و information بدون a/an و بدون -s جمع",
    options: [
      "advice / information",
      "advices / informations",
      "an advice / information",
      "advice / informations",
    ],
    acceptedAnswers: ["advice / information"],
    optionErrorMap: {
      1: "g11-1-1-pluralizing-uncountable",
      2: "g11-1-1-pluralizing-uncountable",
      3: "g11-1-1-pluralizing-uncountable",
    },
    correctReasonFa: "هر دو اسم advice و information در انگلیسی غیرقابل‌شمارش‌اند و نه a/an می‌گیرند و نه -s جمع.",
    fullSentenceEn: "My teacher gave me some useful advice and information for the project.",
  },
  {
    id: "g11-1-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Mathematics ___ (be) very useful for students.",
    promptFa: "تمرین تقویتی ۲ (۶ اسم -sدار جدول ص ۲۴): شکل درست فعل be (در زمان حال ساده) را برای Mathematics بنویسید.",
    cueHighlight: "Mathematics (مفرد با وجود -s) → is",
    acceptedAnswers: ["is"],
    itemErrorRules: [
      { errorCode: "g11-1-1-plural-verb-with-uncountable-or-news", exactWrong: ["are", "were", "have"] },
    ],
    correctReasonFa: "Mathematics یکی از ۶ اسم به‌ظاهر جمع جدول ص ۲۴ است و همیشه فعل مفرد می‌گیرد: Mathematics is very useful.",
    fullSentenceEn: "Mathematics is very useful for students.",
  },
];

export const G11_1_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-1-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Please buy a ___ of soap, a ___ of toothpaste, and a ___ of jam.",
    promptFa: "تمرین انتقالی ۱ (تطبیق واحدهای جدول ۱۸گانه ص ۲۲): واحدهای شمارش دقیق برای soap، toothpaste و jam کدام‌اند؟",
    cueHighlight: "bar of soap | tube of toothpaste | jar of jam",
    options: [
      "bar / tube / jar",
      "loaf / bar / sheet",
      "slice / jar / bar",
      "tube / bar / loaf",
    ],
    acceptedAnswers: ["bar / tube / jar"],
    optionErrorMap: {
      1: "g11-1-1-pluralizing-noun-instead-of-measure-unit",
      2: "g11-1-1-pluralizing-noun-instead-of-measure-unit",
      3: "g11-1-1-pluralizing-noun-instead-of-measure-unit",
    },
    correctReasonFa: "طبق جدول صفحهٔ ۲۲ کتاب: a bar of soap (یک قالب صابون)، a tube of toothpaste (یک تیوپ خمیردندان) و a jar of jam (یک شیشه مربا).",
    fullSentenceEn: "Please buy a bar of soap, a tube of toothpaste, and a jar of jam.",
  },
  {
    id: "g11-1-1-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Look outside! There ___ a lot of ___ on the street.",
    promptFa: "تمرین انتقالی ۲ (برگرفته از مثال رسمی خط ۱۲۰ منبع): فعل و شکل درست اسم غیرقابل‌شمارش snow کدام است؟",
    cueHighlight: "There is + a lot of + snow (فعل مفرد، بدون -s)",
    options: ["is / snow", "are / snow", "is / snows", "are / snows"],
    acceptedAnswers: ["is / snow"],
    optionErrorMap: {
      1: "g11-1-1-plural-verb-with-uncountable-or-news",
      2: "g11-1-1-pluralizing-uncountable",
      3: "g11-1-1-plural-verb-with-uncountable-or-news",
    },
    correctReasonFa: "بر پایهٔ مثال خط ۱۲۰ منبع (There is a lot of snow on the street.)، برف غیرقابل‌شمارش است؛ پس هم فعل مفرد (is) دارد و هم بدون -s می‌آید.",
    fullSentenceEn: "Look outside! There is a lot of snow on the street.",
  },
];
