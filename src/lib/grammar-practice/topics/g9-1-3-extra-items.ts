/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-1-3].
 */

import type { PracticeItem } from "../types";

export const G9_1_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-1-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "___ Iran is a beautiful country.",
    promptFa: "تمرین تقویتی ۱: برای نام کشور ساده (Iran) کدام گزینه درست است؟",
    cueHighlight: "کشورهای ساده (بدون States/Kingdom/Republic و غیرجمع) حرف تعریف می‌گیرند یا نه؟",
    options: ["Ø (بدون حرف تعریف)", "The", "A", "An"],
    acceptedAnswers: ["Ø (بدون حرف تعریف)"],
    optionErrorMap: {
      1: "g9-1-3-the-before-countries-languages-meals-mount",
    },
    correctReasonFa: "پیش از نام اکثر کشورها مثل Iran از the استفاده نمی‌کنیم: Iran is a beautiful country.",
    fullSentenceEn: "Iran is a beautiful country.",
  },
  {
    id: "g9-1-3-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "___ sun rose at 6:17 this morning.",
    promptFa: "تمرین تقویتی ۲: برای اسم منحصربه‌فرد (sun) کدام حرف تعریف درست است؟",
    cueHighlight: "از خورشید (sun) در جهان فقط یکی وجود دارد",
    options: ["The", "A", "An", "Ø"],
    acceptedAnswers: ["The"],
    optionErrorMap: {
      1: "g9-1-3-missing-the-for-second-mention-or-unique",
      3: "g9-1-3-missing-the-for-second-mention-or-unique",
    },
    correctReasonFa: "پیش از اسامی منحصربه‌فرد مثل sun حتماً از the استفاده می‌کنیم: The sun rose at 6:17 this morning.",
    fullSentenceEn: "The sun rose at 6:17 this morning.",
  },
];

export const G9_1_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-1-3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "___ English is taught in many countries.",
    promptFa: "تمرین انتقالی ۱: برای نام زبان (English) در حالت کلی کدام گزینه درست است؟",
    cueHighlight: "نام زبان‌ها در حالت کلی با the می‌آیند یا بدون حرف تعریف؟",
    options: ["Ø (بدون حرف تعریف)", "The", "A", "An"],
    acceptedAnswers: ["Ø (بدون حرف تعریف)"],
    optionErrorMap: {
      1: "g9-1-3-the-before-countries-languages-meals-mount",
    },
    correctReasonFa: "پیش از نام زبان‌ها (English, Persian, ...) از the استفاده نمی‌کنیم.",
    fullSentenceEn: "English is taught in many countries.",
  },
  {
    id: "g9-1-3-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "Order the blocks to form a correct sentence with an offer using some:",
    promptFa: "تمرین انتقالی ۲: واژه‌ها را مرتب کنید تا جملهٔ پیشنهادی «آیا کمی چای میل دارید؟» ساخته شود:",
    cueHighlight: "برای سؤال پیشنهاد/تعارف از Would you like + some + اسم استفاده کنید",
    wordBank: ["like", "tea", "Would", "some", "you", "?"],
    acceptedAnswers: [
      "Would you like some tea?",
      "Would you like some tea ?",
      "Would you like some tea",
    ],
    correctReasonFa: "در پیشنهاد/تعارف با انتظار پاسخ مثبت از some استفاده می‌کنیم: Would you like some tea?",
    fullSentenceEn: "Would you like some tea?",
  },
];
