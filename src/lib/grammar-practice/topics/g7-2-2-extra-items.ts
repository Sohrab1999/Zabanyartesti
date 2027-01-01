/**
 * تمرین‌های تقویتی کوتاه (پس از بازآموزی `can + V1`) و تمرین‌های انتقالی مبحث `[g7-2-2]`.
 * شامل پوشش تست مکالمه‌ای خط ۳۰ درس ۲ (`Can I help you?`) با برچسب صادقانهٔ منبع.
 */

import type { GrammarPracticeItem } from "../types";

export const G7_2_2_REINFORCEMENT_ITEMS: readonly GrammarPracticeItem[] = [
  {
    id: "g7-2-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "She can ___ English well.",
    promptFa: "پس از مرور فرمول «فاعل + can + شکل سادهٔ فعل»، گزینهٔ درست را انتخاب کنید:",
    cueHighlight: "فاعل She + فعل کمکی can + شکل سادهٔ فعل ← speak",
    options: ["speaks", "speak", "to speak", "speaking"],
    acceptedAnswers: ["speak"],
    optionErrorMap: {
      0: "g7-2-2-verb-inflected-after-can",
      2: "g7-2-2-verb-inflected-after-can",
      3: "g7-2-2-verb-inflected-after-can",
    },
    correctReasonFa: "بعد از can حتی برای She، فعل اصلی بدون -s، -ing یا to می‌آید: She can speak English well.",
    fullSentenceEn: "She can speak English well.",
  },
  {
    id: "g7-2-2-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "I can ___ in the pool. (swim)",
    promptFa: "شکل سادهٔ فعل swim را پس از can در جای‌خالی بنویسید:",
    cueHighlight: "پس از can همیشه شکل سادهٔ فعل (V1) ← swim",
    acceptedAnswers: ["swim"],
    itemErrorRules: [
      {
        errorCode: "g7-2-2-verb-inflected-after-can",
        exactWrong: ["swims", "swimming", "to swim", "swam"],
        pattern: /^(?:swims|swimming|to\s+swim|swam)$/i,
      },
    ],
    correctReasonFa: "بعد از فعل کمکی can فقط شکل سادهٔ فعل یعنی swim درست است.",
    fullSentenceEn: "I can swim in the pool.",
  },
];

export const G7_2_2_TRANSFER_ITEMS: readonly GrammarPracticeItem[] = [
  {
    id: "g7-2-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Can I help you?",
    promptFa: "بر اساس تست درس ۲ کتاب، کدام پاسخ به جملهٔ مکالمه‌ای «Can I help you?» درست است؟",
    cueHighlight: "پاسخ مودبانه به پیشنهاد کمک ← Yes, please + بیان نیاز",
    options: [
      "No, I am twelve.",
      "Yes, please. I need my library card.",
      "Yes, she can.",
      "It is a book.",
    ],
    acceptedAnswers: ["Yes, please. I need my library card."],
    optionErrorMap: {
      0: "g7-2-2-who-vs-what",
      2: "g7-2-2-who-vs-what",
      3: "g7-2-2-who-vs-what",
    },
    correctReasonFa: "در پاسخ به پیشنهاد کمک («می‌توانم کمکتان کنم؟») عبارت Yes, please. همراه با درخواست خود می‌آید.",
    fullSentenceEn: "Can I help you? — Yes, please. I need my library card.",
  },
  {
    id: "g7-2-2-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the only completely correct sentence (both Who and can + V1):",
    promptFa: "کدام گزینه هم از نظر حذف فاعل با Who و هم از نظر شکل سادهٔ فعل بعد از can کاملاً درست است؟",
    cueHighlight: "بررسی هم‌زمان: شروع با Who بدون فاعل تکراری + فعل ساده بعد از can",
    options: [
      "Who Ali can speak English?",
      "Who can speaks English?",
      "What can speak English?",
      "Who can speak English?",
    ],
    acceptedAnswers: ["Who can speak English?"],
    optionErrorMap: {
      0: "g7-2-2-who-keeps-subject",
      1: "g7-2-2-verb-inflected-after-can",
      2: "g7-2-2-who-vs-what",
    },
    correctReasonFa: "در جملهٔ Who can speak English? هم فاعل حذف شده، هم Who برای شخص آمده و هم speak پس از can ساده مانده است.",
    fullSentenceEn: "Who can speak English?",
  },
];
