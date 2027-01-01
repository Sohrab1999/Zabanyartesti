/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-3-2].
 */

import type { PracticeItem } from "../types";

export const G9_3_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-3-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct possessive adjective for \"Your book is so boring.\":",
    promptFa: "تمرین تقویتی ۱: کدام گزینه جملهٔ کتاب «کتاب تو خیلی کسل‌کننده است.» را بدون خطا نشان می‌دهد؟",
    cueHighlight: "کنار صفت ملکی Your از a یا the استفاده نکنید",
    options: [
      "Your book is so boring.",
      "The your book is so boring.",
      "You book is so boring.",
      "Your a book is so boring.",
    ],
    acceptedAnswers: ["Your book is so boring."],
    optionErrorMap: {
      1: "g9-3-2-double-determiner",
      2: "g9-3-2-subject-pronoun-before-noun",
      3: "g9-3-2-double-determiner",
    },
    correctReasonFa: "صفت ملکی Your تعیین‌کننده است و مستقیم پیش از اسم book می‌آید.",
    fullSentenceEn: "Your book is so boring.",
  },
  {
    id: "g9-3-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Look at that fox. ___ (Its / It's) tail is short.",
    promptFa: "تمرین تقویتی ۲: شکل صحیح صفت ملکی «مالِ آن» را پیش از اسم tail بنویسید:",
    cueHighlight: "پیش از اسم برای مالکیت، آپاستروف نمی‌گذاریم",
    acceptedAnswers: ["Its", "its"],
    itemErrorRules: [
      { errorCode: "g9-3-2-its-vs-its-apostrophe", exactWrong: ["It's", "it's"], pattern: /^it's$/i },
    ],
    correctReasonFa: "صفت ملکی برای حیوان/شیء مفرد its (بدون آپاستروف) است.",
    fullSentenceEn: "Look at that fox. Its tail is short.",
  },
];

export const G9_3_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-3-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Are possessive adjectives pronouns or determiners?",
    promptFa: "تمرین انتقالی ۱: مطابق متن ابتدای درسنامه، صفات ملکی جزء کدام دسته هستند؟",
    cueHighlight: "صفات ملکی قبل از اسم می‌آیند و جایگزین اسم نمی‌شوند",
    options: [
      "تعیین‌کننده‌ها (determiners) که پیش از اسم می‌آیند",
      "ضمایر فاعلی که جایگزین اسم می‌شوند",
      "افعال کمکی برای سوالی کردن",
      "قیدهای تکرار برای زمان حال ساده",
    ],
    acceptedAnswers: ["تعیین‌کننده‌ها (determiners) که پیش از اسم می‌آیند"],
    correctReasonFa: "مطابق متن کتاب، صفات ملکی ضمیر نیستند و جزء determiners هستند که قبل از اسم می‌آیند.",
    fullSentenceEn: "My car is in the yard.",
  },
  {
    id: "g9-3-2-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___ room is clean. (they — not the subject pronoun)",
    promptFa: "تمرین انتقالی ۲: جملهٔ اشتباه «They room is clean.» را با نوشتن صفت ملکی درست در جای‌خالی اصلاح کنید:",
    cueHighlight: "they -> their (اتاق آنها)",
    acceptedAnswers: ["Their", "their"],
    itemErrorRules: [
      { errorCode: "g9-3-2-subject-pronoun-before-noun", exactWrong: ["They", "they"], pattern: /^they$/i },
    ],
    correctReasonFa: "پیش از اسم room نباید ضمیر فاعلی They آورد؛ صفت ملکی Their درست است.",
    fullSentenceEn: "Their room is clean.",
  },
];
