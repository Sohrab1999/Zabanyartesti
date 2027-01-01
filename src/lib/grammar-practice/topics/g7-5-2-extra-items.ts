/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای `[g7-5-2]`.
 */

import type { PracticeItem } from "../types";

export const G7_5_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-5-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "She ___ a book every night.",
    promptFa: "تمرین تقویتی ۱: شکل درست فعل را برای فاعل She انتخاب کنید: She ___ a book every night.",
    cueHighlight: "جملهٔ مثبت + فاعل سوم شخص مفرد (She) ← فعل با -s",
    options: ["reads", "read", "is read", "is reads"],
    acceptedAnswers: ["reads"],
    optionErrorMap: {
      1: "g7-5-2-missing-third-person-s",
      2: "g7-5-2-using-to-be-with-base-verb",
      3: "g7-5-2-using-to-be-with-base-verb",
    },
    correctReasonFa: "برای فاعل سوم شخص مفرد She در جملهٔ مثبت باید به فعل -s اضافه کنیم: reads.",
    fullSentenceEn: "She reads a book every night.",
  },
  {
    id: "g7-5-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "He doesn't ___ TV.",
    promptFa: "تمرین تقویتی ۲: شکل درست فعل (watch) را پس از doesn't بنویسید: He doesn't ___ TV.",
    cueHighlight: "پس از doesn't، پسوند -es از انتهای watch می‌افتد",
    acceptedAnswers: ["watch"],
    itemErrorRules: [
      { errorCode: "g7-5-2-double-s-after-does", exactWrong: ["watches", "watchs"], pattern: /\bwatche?s\b/i },
      { errorCode: "g7-5-2-using-to-be-with-base-verb", exactWrong: ["is watch", "watching"], pattern: /\b(?:am|is|are|watching)\b/i },
    ],
    correctReasonFa: "در حضور doesn't فعل اصلی به شکل سادهٔ watch برمی‌گردد: He doesn't watch TV.",
    fullSentenceEn: "He doesn't watch TV.",
  },
];

export const G7_5_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-5-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "___ they live in Tehran?",
    promptFa: "تمرین انتقالی ۱: پرسش زیر را برای فاعل جمع they کامل کنید: ___ they live in Tehran?",
    cueHighlight: "فاعل they است (جمع، نه سوم شخص مفرد) ← فعل کمکی Do",
    options: ["Do", "Does", "Are", "Is"],
    acceptedAnswers: ["Do"],
    optionErrorMap: {
      1: "g7-5-2-do-instead-of-does",
      2: "g7-5-2-using-to-be-with-base-verb",
      3: "g7-5-2-using-to-be-with-base-verb",
    },
    correctReasonFa: "برای فاعل جمع they در حال ساده از فعل کمکی Do استفاده می‌کنیم: Do they live in Tehran?",
    fullSentenceEn: "Do they live in Tehran?",
  },
  {
    id: "g7-5-2-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    promptEn: "Order the blocks to form a Present Simple yes/no question:",
    promptFa: "واژه‌های زیر را مرتب کنید تا پرسش حال سادهٔ درست ساخته شود:",
    cueHighlight: "ساختار سؤالی سوم شخص مفرد: Does + she + like (ساده) + apples + ?",
    wordBank: ["apples", "she", "Does", "like", "?"],
    acceptedAnswers: ["Does she like apples?", "Does she like apples ?", "Does she like apples"],
    itemErrorRules: [
      { errorCode: "g7-5-2-do-instead-of-does", pattern: /^do\b/i },
    ],
    correctReasonFa: "ترتیب درست جملهٔ سؤالی: Does she like apples?",
    fullSentenceEn: "Does she like apples?",
  },
];
