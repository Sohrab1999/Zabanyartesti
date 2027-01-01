/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای `[g7-8-1]`.
 */

import type { PracticeItem } from "../types";

export const G7_8_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-8-1-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "I feel hungry. -> ___",
    promptFa: "تمرین تقویتی ۱: کدام پاسخ برای جملهٔ «I feel hungry.» مناسب است؟ (تست مستقیم درس ۸)",
    cueHighlight: "مخاطب گرسنه است ← پیشنهاد خوراکی با ساختار درست How about some + اسم؟",
    options: [
      "How about some cake?",
      "Let's have something to drink.",
      "How about eat some cake?",
      "Let's to eat some cake.",
    ],
    acceptedAnswers: ["How about some cake?"],
    optionErrorMap: {
      1: "g7-8-1-how-about-vs-lets-structure",
      2: "g7-8-1-how-about-vs-lets-structure",
      3: "g7-8-1-to-after-lets",
    },
    correctReasonFa: "برای گرسنگی پیشنهاد خوراکی با الگوی How about some cake? می‌دهیم.",
    fullSentenceEn: "How about some cake?",
  },
  {
    id: "g7-8-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Let's ___ something to eat.",
    promptFa: "تمرین تقویتی ۲: جملهٔ کتاب درسی را با شکل درست فعل take («برداریم») کامل کنید: Let's ___ something to eat.",
    cueHighlight: "پس از Let's فقط فعل ساده بدون to و بدون -ing می‌آید",
    acceptedAnswers: ["take"],
    itemErrorRules: [
      {
        errorCode: "g7-8-1-to-after-lets",
        exactWrong: ["to take", "taking", "takes", "took"],
        pattern: /\b(?:to\s+take|taking|takes|took)\b/i,
      },
    ],
    correctReasonFa: "پس از Let's همیشه شکل سادهٔ فعل یعنی take می‌آید: Let's take something to eat.",
    fullSentenceEn: "Let's take something to eat.",
  },
];

export const G7_8_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-8-1-tr-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "I'd like ___ tea, please.",
    promptFa: "تمرین انتقالی ۱: جای‌خالی را پر کنید (تست مستقیم درس ۸): I'd like ___ tea, please.",
    cueHighlight: "برای مقدار نامشخص خوراکی یا نوشیدنی از some استفاده می‌کنیم",
    options: ["some", "a", "an", "many"],
    acceptedAnswers: ["some"],
    optionErrorMap: {
      1: "g7-8-1-id-like-expansion-error",
      2: "g7-8-1-id-like-expansion-error",
      3: "g7-8-1-id-like-expansion-error",
    },
    correctReasonFa: "پیش از اسم نوشیدنی مانند tea برای بیان مقدار نامشخص از some استفاده می‌کنیم: I'd like some tea, please.",
    fullSentenceEn: "I'd like some tea, please.",
  },
  {
    id: "g7-8-1-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "How about some orange juice? -> ___",
    promptFa: "تمرین انتقالی ۲: کدام پاسخ برای پیشنهاد «How about some orange juice?» کاملاً طبیعی و درست است؟ (خطوط ۱۹ و ۲۲ درس ۸)",
    cueHighlight: "پاسخ مثبت به پیشنهاد مطابق صفحه ۱۰۰ و ۱۰۳: Sounds good! That's my favorite!",
    options: [
      "Sounds good! That's my favorite!",
      "I had like orange juice.",
      "Let's to drink orange juice.",
      "How about drink orange juice?",
    ],
    acceptedAnswers: ["Sounds good! That's my favorite!"],
    optionErrorMap: {
      1: "g7-8-1-id-like-expansion-error",
      2: "g7-8-1-to-after-lets",
      3: "g7-8-1-how-about-vs-lets-structure",
    },
    correctReasonFa: "برای پذیرش پیشنهاد از Sounds good! و برای بیان علاقه از That's my favorite! استفاده می‌کنیم.",
    fullSentenceEn: "Sounds good! That's my favorite!",
  },
];
