/**
 * تمرین‌های تثبیت و انتقال بافت مبحث [colloc-g-3]
 * (حروف اضافهٔ وابسته در کالوکیشن‌های کاربردی).
 * کاملاً تکمیلی، خالص و بدون بک‌تیک خام.
 */

import type { PracticeItem } from "../types";

export const COLLOC_G_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "colloc-g-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Everyone should have access ___ clean drinking water.",
    promptFa: "تثبیت ۱: کدام حرف اضافه با اسم access («دسترسی به») هم‌نشین است؟",
    cueHighlight: "access → to",
    options: ["to", "on", "of"],
    acceptedAnswers: ["to"],
    optionErrorMap: {
      1: "colloc-g-3-to-from-persian-transfer",
      2: "colloc-g-3-to-from-persian-transfer",
    },
    correctReasonFa: "در الگوی اسم + حرف اضافه، access همیشه با حرف اضافهٔ ثابت to می‌آید: access to.",
    fullSentenceEn: "Everyone should have access to clean drinking water.",
  },
  {
    id: "colloc-g-3-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Teachers put strong emphasis ___ daily speaking practice.",
    promptFa: "تثبیت ۲: حرف اضافهٔ ثابت اسم emphasis («تأکید بر») را بنویسید:",
    cueHighlight: "emphasis → on",
    acceptedAnswers: ["on"],
    itemErrorRules: [
      { errorCode: "colloc-g-3-to-from-persian-transfer", exactWrong: ["to", "of", "in"], pattern: /^(?:to|of|in)$/i },
    ],
    correctReasonFa: "اسم emphasis با حرف اضافهٔ ثابت on به کار می‌رود: put emphasis on.",
    fullSentenceEn: "Teachers put strong emphasis on daily speaking practice.",
  },
];

export const COLLOC_G_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "colloc-g-3-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Progress depends ___ working together, and the coach is proud ___ them.",
    promptFa: "انتقال بافت: کدام گزینه هر دو حرف اضافه را درست کامل می‌کند؟",
    cueHighlight: "depend → on | proud → of",
    options: ["on / of", "to / of", "on / to", "to / from"],
    acceptedAnswers: ["on / of"],
    optionErrorMap: {
      1: "colloc-g-3-to-from-persian-transfer",
      2: "colloc-g-3-to-from-persian-transfer",
      3: "colloc-g-3-to-from-persian-transfer",
    },
    correctReasonFa: "depend با on و proud با of هم‌نشین است و ضمیر them شکل مفعولی صحیح دارد.",
    fullSentenceEn: "Progress depends on working together, and the coach is proud of them.",
  },
];
