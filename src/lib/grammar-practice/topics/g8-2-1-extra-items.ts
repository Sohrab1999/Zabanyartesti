/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-2-1].
 */

import type { PracticeItem } from "../types";

export const G8_2_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-2-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Cats ___ milk. (general fact)",
    promptFa: "تمرین تقویتی ۱: برای بیان این حقیقت عمومی، کدام فعل با فاعل جمع Cats درست است؟",
    cueHighlight: "Cats اسم جمع (معادل they) است ← فعل ساده بدون -s",
    options: ["drink", "drinks", "are drinking", "drinking"],
    acceptedAnswers: ["drink"],
    optionErrorMap: {
      1: "g8-2-1-adding-s-to-plural-subject-verb",
      2: "g8-2-1-present-continuous-for-habit",
      3: "g8-2-1-present-continuous-for-habit",
    },
    correctReasonFa: "چون فاعل Cats جمع است، فعل بدون -s و به صورت ساده می‌آید: Cats drink milk.",
    fullSentenceEn: "Cats drink milk.",
  },
  {
    id: "g8-2-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "My friend ___ (play) sports every day.",
    promptFa: "تمرین تقویتی ۲: شکل درست فعل play را برای فاعل مفرد My friend بنویسید:",
    cueHighlight: "My friend یک نفر است (سوم شخص مفرد = he/she) و حرف y پس از حرف صدادار a فقط -s می‌گیرد",
    acceptedAnswers: ["plays"],
    itemErrorRules: [
      { errorCode: "g8-2-1-missing-s-for-singular-name", exactWrong: ["play"], pattern: /^play$/i },
      { errorCode: "g8-2-1-present-continuous-for-habit", exactWrong: ["is playing", "playing"], pattern: /\bplaying\b/i },
    ],
    correctReasonFa: "فاعل My friend مفرد است و حرف y پس از حرف صدادار a قرار دارد، پس فقط -s می‌گیرد: plays.",
    fullSentenceEn: "My friend plays sports every day.",
  },
];

export const G8_2_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-2-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "A baby ___ when it is hungry, whereas babies ___ loudly.",
    promptFa: "تمرین انتقالی ۱: کدام جفت فعل تقابل فاعل مفرد (A baby) و فاعل جمع (babies) را به‌درستی نشان می‌دهد؟",
    cueHighlight: "با A baby فعل -ies می‌گیرد و با babies فعل ساده می‌ماند",
    options: [
      "cries / cry",
      "cry / cries",
      "crys / cry",
      "is crying / cry",
    ],
    acceptedAnswers: ["cries / cry"],
    optionErrorMap: {
      1: "g8-2-1-missing-s-for-singular-name",
      2: "g8-2-1-usually-after-verb",
      3: "g8-2-1-present-continuous-for-habit",
    },
    correctReasonFa: "فاعل مفرد A baby با تبدیل y به ies می‌شود cries، اما فاعل جمع babies فعل سادهٔ cry می‌گیرد.",
    fullSentenceEn: "A baby cries when it is hungry, whereas babies cry loudly.",
  },
  {
    id: "g8-2-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the routine sentence about Ali:",
    promptFa: "واژه‌های زیر را مرتب کنید تا جملهٔ دقیق عادت روزانهٔ علی (صفحهٔ ۲۴) ساخته شود:",
    cueHighlight: "ترتیب درست: فاعل + فعل با -s + مفعول + قید زمان + .",
    wordBank: ["a shower", "Ali", "every day", "takes", "."],
    acceptedAnswers: [
      "Ali takes a shower every day.",
      "Ali takes a shower every day .",
      "Ali takes a shower every day",
    ],
    itemErrorRules: [
      { errorCode: "g8-2-1-missing-s-for-singular-name", pattern: /\bAli\s+take\b/i },
    ],
    correctReasonFa: "ترتیب درست جمله عبارت است از: Ali takes a shower every day.",
    fullSentenceEn: "Ali takes a shower every day.",
  },
];
