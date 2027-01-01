/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-4-2].
 */

import type { PracticeItem } from "../types";

export const G9_4_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-4-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct position of \"usually\" with a main verb:",
    promptFa: "تمرین تقویتی ۱: جایگاه درست قید usually در جملهٔ دارای فعل اصلی go کدام است؟",
    cueHighlight: "قانون ۱: پیش از فعل اصلی",
    options: [
      "They usually go to school by bus.",
      "They go usually to school by bus.",
      "Usually go they to school by bus.",
      "They go to school usually by bus.",
    ],
    acceptedAnswers: ["They usually go to school by bus."],
    optionErrorMap: {
      1: "g9-4-2-adverb-after-main-verb",
    },
    correctReasonFa: "قید usually پیش از فعل اصلی go می‌نشیند: They usually go to school by bus.",
    fullSentenceEn: "They usually go to school by bus.",
  },
  {
    id: "g9-4-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Insert \"always\" with \"is\": He ___ ill.",
    promptFa: "تمرین تقویتی ۲: دو واژهٔ درست «فعل to be + قید» را بنویسید:",
    cueHighlight: "قانون ۲: پس از to be",
    acceptedAnswers: ["is always"],
    itemErrorRules: [
      { errorCode: "g9-4-2-adverb-before-to-be", exactWrong: ["always is"], pattern: /always\s+is/i },
    ],
    correctReasonFa: "قید تکرار پس از فعل to be می‌آید: He is always ill.",
    fullSentenceEn: "He is always ill.",
  },
];

export const G9_4_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-4-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Which sentence places \"always\" between the auxiliary and the main verb?",
    promptFa: "تمرین انتقالی ۱: مطابق قانون ۳، کدام گزینه قید تکرار را درست میان فعل کمکی و فعل اصلی قرار داده است؟",
    cueHighlight: "have (فعل کمکی) + always (قید) + been (فعل اصلی)",
    options: [
      "I have always been tired in my classes.",
      "I always have been tired in my classes.",
      "I have been always tired in my classes.",
      "Always I have been tired in my classes.",
    ],
    acceptedAnswers: ["I have always been tired in my classes."],
    optionErrorMap: {
      1: "g9-4-2-adverb-before-modal-or-aux",
    },
    correctReasonFa: "در حضور have و been، قید always دقیقاً میان آن‌ها قرار می‌گیرد.",
    fullSentenceEn: "I have always been tired in my classes.",
  },
  {
    id: "g9-4-2-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Fix the double negative: \"He can't never learn English.\" -> He ___ English.",
    promptFa: "تمرین انتقالی ۲: جملهٔ دارای نفی مضاعف را با نوشتن عبارت سه‌کلمه‌ای درست اصلاح کنید:",
    cueHighlight: "not/n't را حذف کنید و never را میان can و learn بگذارید",
    acceptedAnswers: ["can never learn"],
    itemErrorRules: [
      { errorCode: "g9-4-2-double-negative-with-never", exactWrong: ["can't never learn"], pattern: /can't\s+never/i },
      { errorCode: "g9-4-2-adverb-before-modal-or-aux", exactWrong: ["never can learn"], pattern: /never\s+can\s+learn/i },
    ],
    correctReasonFa: "با حذف n't از کنار never، صورت صحیح He can never learn English. به دست می‌آید.",
    fullSentenceEn: "He can never learn English.",
  },
];
