/**
 * تمرین‌های تثبیت و انتقال بافت مبحث [colloc-g-1]
 * (افعال پایه‌ای در کالوکیشن‌ها: Make, Do, Take, Have).
 * کاملاً تکمیلی، خالص و بدون بک‌تیک خام.
 */

import type { PracticeItem } from "../types";

export const COLLOC_G_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "colloc-g-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "We should ___ a short break before starting the next chapter.",
    promptFa: "تثبیت ۱: برای «استراحت کردن» کدام فعل معیار جدول درس است؟",
    cueHighlight: "a break → take",
    options: ["take", "do", "make"],
    acceptedAnswers: ["take"],
    optionErrorMap: {
      1: "colloc-g-1-literal-persian-verb",
      2: "colloc-g-1-literal-persian-verb",
    },
    correctReasonFa: "معیار درس برای استراحت کردن take a break است (have a break نیز در انگلیسی طبیعی مجاز است).",
    fullSentenceEn: "We should take a short break before starting the next chapter.",
  },
  {
    id: "colloc-g-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Good teachers ___ a positive impact on their students.",
    promptFa: "تثبیت ۲: فعل هم‌نشین برای a positive impact را بنویسید:",
    cueHighlight: "impact → have",
    acceptedAnswers: ["have"],
    itemErrorRules: [
      { errorCode: "colloc-g-1-literal-persian-verb", exactWrong: ["do", "take", "get"], pattern: /^(?:do|take|get)$/i },
    ],
    correctReasonFa: "برای بیان «تأثیر داشتن» از کالوکیشن have an impact استفاده می‌شود.",
    fullSentenceEn: "Good teachers have a positive impact on their students.",
  },
];

export const COLLOC_G_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "colloc-g-1-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "In the last meeting, the manager ___ responsibility and ___ a useful suggestion.",
    promptFa: "انتقال بافت: کدام گزینه هر دو کالوکیشن را با صرف گذشتهٔ درست کامل می‌کند؟",
    cueHighlight: "responsibility → took | suggestion → made",
    options: [
      "took / made",
      "got / did",
      "take / make",
      "made / did",
    ],
    acceptedAnswers: ["took / made"],
    optionErrorMap: {
      1: "colloc-g-1-literal-persian-verb",
      2: "colloc-g-1-tense-form-ignored",
      3: "colloc-g-1-make-do-confusion",
    },
    correctReasonFa: "responsibility با take (گذشته: took) و suggestion با make (گذشته: made) هم‌نشین است.",
    fullSentenceEn: "In the last meeting, the manager took responsibility and made a useful suggestion.",
  },
];
