/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-3-2].
 */

import type { PracticeItem } from "../types";

export const G8_3_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-3-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the sentence that accurately follows Method A (be + good at + Verb-ing):",
    promptFa: "تمرین تقویتی ۱ (تبدیل فوری): کدام جمله بر اساس روش الف صفحهٔ ۳۴ کاملاً درست است؟",
    cueHighlight: "هم حضور am/is/are لازم است، هم حرف اضافهٔ at، هم پسوند -ing",
    options: [
      "I am good at drawing.",
      "I am good at draw.",
      "I good at drawing.",
      "I am good in drawing.",
    ],
    acceptedAnswers: ["I am good at drawing."],
    optionErrorMap: {
      1: "g8-3-2-base-verb-after-good-at",
      2: "g8-3-2-missing-be-before-good-at",
      3: "g8-3-2-wrong-preposition-after-good",
    },
    correctReasonFa: "در جملهٔ I am good at drawing. هر سه بخش ساختار روش الف (am + good at + drawing) کامل است.",
    fullSentenceEn: "I am good at drawing.",
  },
  {
    id: "g8-3-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "I ___ draw. (Use Method B to match 'I am good at drawing.')",
    promptFa: "تمرین تقویتی ۲ (تبدیل فوری): جملهٔ «I am good at drawing.» را با نوشتن فعل کمکی هم‌معنی تکمیل کنید:",
    cueHighlight: "در روش ب به‌جای am good at و -ing فقط فعل کمکی توانایی را بنویسید",
    acceptedAnswers: ["can"],
    itemErrorRules: [
      {
        errorCode: "g8-3-2-ing-or-to-or-s-after-can",
        exactWrong: ["cans", "can to", "am can"],
        pattern: /^(?:cans|can\s+to|am\s+can)$/i,
      },
      {
        errorCode: "g8-3-2-missing-be-before-good-at",
        exactWrong: ["am", "good at"],
        pattern: /^(?:am|good\s+at)$/i,
      },
    ],
    correctReasonFa: "برای بیان توانایی با روش ب از فعل ثابت can پیش از فعل سادهٔ draw استفاده می‌کنیم.",
    fullSentenceEn: "I can draw.",
  },
];

export const G8_3_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-3-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: Can she swim? — B: ___ (Short answer with 'can')",
    promptFa: "تمرین انتقالی ۱ (سؤالی و پاسخ کوتاه — تکمیلی آزمون درس ۳): پاسخ کوتاه درست به سؤال زیر کدام است؟",
    cueHighlight: "وقتی سؤال با Can آغاز می‌شود، پاسخ کوتاه نیز با همان can ساخته می‌شود",
    options: [
      "Yes, she can.",
      "Yes, she is.",
      "Yes, she cans.",
      "Yes, she can swimming.",
    ],
    acceptedAnswers: ["Yes, she can."],
    optionErrorMap: {
      1: "g8-3-2-missing-be-before-good-at",
      2: "g8-3-2-ing-or-to-or-s-after-can",
      3: "g8-3-2-ing-or-to-or-s-after-can",
    },
    correctReasonFa: "سؤال با فعل کمکی Can پرسیده شده، پس در پاسخ کوتاه نیز از can استفاده می‌شود: Yes, she can.",
    fullSentenceEn: "Yes, she can.",
  },
  {
    id: "g8-3-2-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the exact textbook sentence with 'can':",
    promptFa: "واژه‌های زیر را مرتب کنید تا جملهٔ دقیق صفحهٔ ۳۴ کتاب ساخته شود:",
    cueHighlight: "ترتیب روش ب: فاعل + can + فعل ساده + مفعول: He + can + take + photos + .",
    wordBank: ["photos", "can", "He", "take", "."],
    acceptedAnswers: [
      "He can take photos.",
      "He can take photos .",
      "He can take photos",
    ],
    itemErrorRules: [
      { errorCode: "g8-3-2-ing-or-to-or-s-after-can", pattern: /^He\s+take\s+can\b/i },
    ],
    correctReasonFa: "ترتیب استاندارد صفحهٔ ۳۴ عبارت است از: He can take photos.",
    fullSentenceEn: "He can take photos.",
  },
];
