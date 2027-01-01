/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-7-1].
 */

import type { PracticeItem } from "../types";

export const G8_7_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-7-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "I love ___ (run) in the morning.",
    promptFa: "تمرین تقویتی ۱ (املای -ing): شکل درست فعل run پس از love مطابق صفحهٔ ۶۹ کتاب کدام است؟",
    cueHighlight: "به تشدید حرف n پیش از افزودن -ing در مثال کتاب (I love running.) توجه کنید",
    options: ["running", "runing", "run", "to running"],
    acceptedAnswers: ["running"],
    optionErrorMap: {
      1: "g8-7-1-missing-spelling-rule-in-riding-running",
    },
    correctReasonFa: "در کلمهٔ run پیش از افزودن -ing حرف n دو برابر می‌شود: I love running.",
    fullSentenceEn: "I love running.",
  },
  {
    id: "g8-7-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "___ about you, Samira? (Return the question)",
    promptFa: "تمرین تقویتی ۲: واژهٔ آغاز پرسش برگشتی صفحهٔ ۶۸ کتاب را بنویسید:",
    cueHighlight: "برای برگرداندن سؤال به مخاطب چه عبارتی پیش از about you می‌آید؟",
    acceptedAnswers: ["How", "how", "What", "what"],
    correctReasonFa: "برای برگرداندن سؤال به طرف مقابل از عبارت How about you? (یا What about you?) استفاده می‌کنیم.",
    fullSentenceEn: "How about you, Samira?",
  },
];

export const G8_7_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-7-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "She enjoys ___ (work) in the garden.",
    promptFa: "تمرین انتقالی ۱: با استفاده از فهرست فعالیت‌های وقت فراغت کتاب، شکل درست فعل پس از enjoys را انتخاب کنید:",
    cueHighlight: "پس از enjoy / enjoys همیشه Verb-ing می‌آید",
    options: ["working", "work", "to work", "works"],
    acceptedAnswers: ["working"],
    optionErrorMap: {
      1: "g8-7-1-base-or-to-verb-after-enjoy",
      2: "g8-7-1-base-or-to-verb-after-enjoy",
    },
    correctReasonFa: "فعل enjoy در همهٔ شخص‌ها (از جمله enjoys) به دنبال خود شکل -ingدار می‌گیرد: working in the garden.",
    fullSentenceEn: "She enjoys working in the garden.",
  },
  {
    id: "g8-7-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "Order the blocks to express 'going to the gym' using Method 1 (as a hobby):",
    promptFa: "تمرین انتقالی ۲: واژه‌های زیر را مرتب کنید تا جملهٔ «ما به‌عنوان سرگرمی به باشگاه می‌رویم» ساخته شود:",
    cueHighlight: "ساختار روش اول: فاعل (We) + فعل ساده (go) + مکان + as a hobby + .",
    wordBank: ["to the gym", "We", "go", "as a hobby", "."],
    acceptedAnswers: [
      "We go to the gym as a hobby.",
      "We go to the gym as a hobby .",
      "We go to the gym as a hobby",
    ],
    correctReasonFa: "در روش اول بیان سرگرمی، فعل ساده پیش از عبارت as a hobby می‌آید: We go to the gym as a hobby.",
    fullSentenceEn: "We go to the gym as a hobby.",
  },
];
