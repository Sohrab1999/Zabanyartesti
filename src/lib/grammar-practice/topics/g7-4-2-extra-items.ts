/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی پاسخ کوتاه مثبت و تمرین‌های انتقالی (Transfer) مبحث `[g7-4-2]`.
 * شامل پوشش تست خط ۴۳ درس ۴ (`This is Ali ___ book.`) و مقایسهٔ پاسخ کوتاه مثبت با منفی.
 */

import type { PracticeItem } from "../types";

export const G7_4_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-4-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Is Ali your brother? — Choose the correct positive short answer:",
    promptFa: "پاسخ کوتاه مثبتِ درست به سؤال Is Ali your brother? کدام است؟",
    cueHighlight: "Ali ← ضمیر he + شکل کامل is (بدون مخفف)",
    options: ["Yes, he's.", "Yes, he is.", "Yes, Ali is.", "Yes, my brother is."],
    acceptedAnswers: ["Yes, he is."],
    optionErrorMap: {
      0: "g7-4-2-contracted-positive-short-answer",
      2: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
      3: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
    },
    correctReasonFa: "در پاسخ کوتاه مثبت به جای تکرار نام Ali ضمیر he می‌آید و فعل is کامل نوشته می‌شود: Yes, he is.",
    fullSentenceEn: "Is Ali your brother? — Yes, he is.",
  },
  {
    id: "g7-4-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Is that your mother? — Yes, ___.",
    promptFa: "پاسخ کوتاه مثبت را با ضمیر مناسب و شکل کامل فعل کامل کنید (دو کلمه):",
    cueHighlight: "your mother ← ضمیر she + شکل کامل is",
    acceptedAnswers: ["she is"],
    itemErrorRules: [
      {
        errorCode: "g7-4-2-contracted-positive-short-answer",
        exactWrong: ["she's", "Yes, she's"],
        pattern: /^(?:yes\s*,?\s*)?she's$/i,
      },
      {
        errorCode: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
        exactWrong: ["my mother is", "your mother is", "mother is", "he is"],
        pattern: /^(?:my\s+mother|your\s+mother|mother)\s+is$/i,
      },
    ],
    correctReasonFa: "به جای your mother ضمیر she و سپس شکل کامل is را می‌نویسیم: Yes, she is.",
    fullSentenceEn: "Is that your mother? — Yes, she is.",
  },
];

export const G7_4_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-4-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "This is Ali ___ book.",
    promptFa: "برای نسبت دادن کتاب به علی کدام گزینه در جای‌خالی قرار می‌گیرد؟ (تست درس ۴)",
    cueHighlight: "مالک جاندار مفرد (Ali) + 's + شیء (book)",
    options: ["'s", "s'", "s", "of"],
    acceptedAnswers: ["'s"],
    optionErrorMap: {
      1: "g7-4-2-possessive-reversed",
      2: "g7-4-2-possessive-reversed",
      3: "g7-4-2-possessive-reversed",
    },
    correctReasonFa: "برای نسبت دادن شیء به جاندار مفرد، بین مالک و شیء از آپاستروف + s استفاده می‌کنیم: Ali's book.",
    fullSentenceEn: "This is Ali's book.",
  },
  {
    id: "g7-4-2-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Is Ali your brother? — Choose the valid positive & negative short-answer pair:",
    promptFa: "کدام جفت پاسخ کوتاه (مثبت و منفی) برای سؤال Is Ali your brother? کاملاً درست است؟",
    cueHighlight: "مثبت بدون مخفف (Yes, he is.) و منفی با مخفف مجاز (No, he isn't.)",
    options: [
      "Yes, he's. / No, he isn't.",
      "Yes, Ali is. / No, Ali isn't.",
      "Yes, he is. / No, he isn't.",
      "Ali is your brother? / Yes, he is.",
    ],
    acceptedAnswers: ["Yes, he is. / No, he isn't."],
    optionErrorMap: {
      0: "g7-4-2-contracted-positive-short-answer",
      1: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
      3: "g7-4-2-no-inversion",
    },
    correctReasonFa: "در پاسخ کوتاه مثبت مخفف مجاز نیست (Yes, he is.) اما در پاسخ کوتاه منفی مخفف رایج است (No, he isn't.).",
    fullSentenceEn: "Yes, he is. / No, he isn't.",
  },
];
