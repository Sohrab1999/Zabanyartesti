/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی `'s / s'` و تمرین‌های انتقالی (Transfer) مبحث `[g7-2-3]`.
 * شامل پوشش تست‌های خطوط ۱۷، ۱۸ و ۳۷ درس ۲ (`questions-lesson-2.ts`) و تفکیک `'s` مالکیت و مخفف `is`.
 */

import type { PracticeItem } from "../types";

export const G7_2_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-2-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct possessive phrase for 'خودکارِ رضا' (one owner):",
    promptFa: "معادل درست انگلیسی ترکیب «خودکارِ رضا» کدام است؟",
    cueHighlight: "ابتدا مالک مفرد (Reza) + 's و سپس شیء (pen)",
    options: ["Reza's pen", "pen's Reza", "Rezas' pen", "Rezas's pen"],
    acceptedAnswers: ["Reza's pen"],
    optionErrorMap: {
      1: "g7-2-3-possessive-order-persian",
      2: "g7-2-3-plural-apostrophe-position",
      3: "g7-2-3-plural-apostrophe-position",
    },
    correctReasonFa: "برای مالکیت یک شخص مفرد، نام مالک با 's اول می‌آید و سپس اسم شیء قرار می‌گیرد: Reza's pen.",
    fullSentenceEn: "Reza's pen",
  },
  {
    id: "g7-2-3-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "The ___ names are on the list. (اسامی دانش‌آموزان — students)",
    promptFa: "شکل مالکیت جمع کلمهٔ students را در جای‌خالی کامل کنید:",
    cueHighlight: "students جمعِ s-دار است ← آپاستروف دقیقاً بعد از s",
    acceptedAnswers: ["students'"],
    itemErrorRules: [
      {
        errorCode: "g7-2-3-plural-apostrophe-position",
        exactWrong: ["student's", "students's", "students", "student"],
        pattern: /^(?:student's|students's|students|student)$/i,
      },
    ],
    correctReasonFa: "در اسم جمع s-دار (students)، آپاستروف بدون افزودن s دوم دقیقاً پس از s قرار می‌گیرد: students' names.",
    fullSentenceEn: "The students' names are on the list.",
  },
];

export const G7_2_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-2-3-tr-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "I am a student, and my sister is a student, ___.",
    promptFa: "کدام کلمه به معنای «هم / نیز» در انتهای جمله قرار می‌گیرد؟ (تست درس ۲)",
    cueHighlight: "too به معنای «هم / همچنین» در پایان جمله با دو حرف o",
    options: ["too", "two", "to", "do"],
    acceptedAnswers: ["too"],
    optionErrorMap: {
      1: "g7-2-3-too-misplaced",
      2: "g7-2-3-too-misplaced",
      3: "g7-2-3-too-misplaced",
    },
    correctReasonFa: "کلمهٔ too (با دو حرف o) به معنای «هم / نیز» است و در انتهای جمله می‌آید.",
    fullSentenceEn: "I am a student, and my sister is a student, too.",
  },
  {
    id: "g7-2-3-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the sentence pair with correct He/She gender agreement and possessive 's:",
    promptFa: "کدام گزینه از نظر هم‌جنسی ضمیر He/She و ساختار مالکیت کاملاً درست است؟ (تست درس ۲)",
    cueHighlight: "Ali (مذکر) -> He | Sara (مؤنث) -> She | مالکیت: Reza's pen",
    options: [
      "Ali is my brother. He has Reza's pen.",
      "Ali is my brother. She has Reza's pen.",
      "Sara is my sister. She has pen's Reza.",
      "Students's names are on the board.",
    ],
    acceptedAnswers: ["Ali is my brother. He has Reza's pen."],
    optionErrorMap: {
      1: "g7-2-3-he-she-title-clash",
      2: "g7-2-3-possessive-order-persian",
      3: "g7-2-3-plural-apostrophe-position",
    },
    correctReasonFa: "برای Ali ضمیر مذکر He و برای مالکیت مفرد ساختار Reza's pen کاملاً درست است.",
    fullSentenceEn: "Ali is my brother. He has Reza's pen.",
  },
];
