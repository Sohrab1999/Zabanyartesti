/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای `[g7-6-1]`.
 * پوشش مثال‌های منبع صفحه ۸۹ و تست‌های مستقیم خطوط ۱۰ و ۳۵ درس ۶.
 */

import type { PracticeItem } from "../types";

export const G7_6_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-6-1-ref-1",
    difficulty: "medium",
    format: "word-order",
    origin: "textbook",
    promptEn: "Order the words to ask where they live:",
    promptFa: "تمرین تقویتی ۱: واژه‌ها را مرتب کنید تا پرسش «آنها کجا زندگی می‌کنند؟» ساخته شود:",
    cueHighlight: "الگو: Where + do + they + live?",
    wordBank: ["live?", "Where", "they", "do"],
    acceptedAnswers: ["Where do they live?", "Where do they live"],
    itemErrorRules: [
      { errorCode: "g7-6-1-wrong-word-order", pattern: /^where\s+they\s+do\b/i },
      { errorCode: "g7-6-1-missing-do-does", pattern: /^where\s+they\s+live/i },
    ],
    correctReasonFa: "ترتیب درست پرسش مکان با فعل اصلی live و فعل کمکی do: Where do they live?",
    fullSentenceEn: "Where do they live?",
  },
  {
    id: "g7-6-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Samira is in Karaj. -> ___",
    promptFa: "تمرین تقویتی ۲: جملهٔ منبع بالا را با Where (بدون ذکر مکان) سؤالی کنید:",
    cueHighlight: "حذف کامل in Karaj + جابه‌جایی is پیش از Samira",
    acceptedAnswers: ["Where is Samira?", "Where is Samira"],
    itemErrorRules: [
      { errorCode: "g7-6-1-keeping-place-in-question", exactWrong: ["Where is Samira in Karaj?", "Where is Samira in Karaj"], pattern: /\bin\s+karaj\b/i },
      { errorCode: "g7-6-1-wrong-word-order", exactWrong: ["Where Samira is?", "Where Samira is"], pattern: /^where\s+samira\s+is\??$/i },
      { errorCode: "g7-6-1-what-vs-where-confusion", exactWrong: ["What is Samira?", "What is Samira"], pattern: /^what\s+is\s+samira\??$/i },
    ],
    correctReasonFa: "عبارت مکان in Karaj حذف می‌شود و فعل is پیش از Samira قرار می‌گیرد: Where is Samira?",
    fullSentenceEn: "Where is Samira?",
  },
];

export const G7_6_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-6-1-tr-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: What are you ___?  B: I am washing the dishes.",
    promptFa: "تمرین انتقالی ۱: شکل درست فعل را در پرسش حال استمراری انتخاب کنید (تست مستقیم درس ۶):",
    cueHighlight: "الگوی پرسش از کار در حال انجام: What are you doing?",
    options: ["doing", "do", "does", "did"],
    acceptedAnswers: ["doing"],
    optionErrorMap: {
      1: "g7-6-1-wrong-word-order",
      2: "g7-6-1-wrong-word-order",
      3: "g7-6-1-wrong-word-order",
    },
    correctReasonFa: "در الگوی پرسش حال استمراری بعد از What + are + you از شکل ingدار doing استفاده می‌شود: What are you doing?",
    fullSentenceEn: "What are you doing?",
  },
  {
    id: "g7-6-1-tr-2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: What ___ she doing?  B: She is reading a book.",
    promptFa: "تمرین انتقالی ۲: فعل کمکی درست را برای پرسش حال استمراری با فاعل she انتخاب کنید (تست مستقیم درس ۶):",
    cueHighlight: "فاعل سوم شخص مفرد she + doing ← فعل کمکی is",
    options: ["is", "are", "am", "do"],
    acceptedAnswers: ["is"],
    optionErrorMap: {
      1: "g7-6-1-wrong-word-order",
      2: "g7-6-1-wrong-word-order",
      3: "g7-6-1-missing-do-does",
    },
    correctReasonFa: "در پرسش حال استمراری برای فاعل مفرد she از فعل کمکی is پیش از فاعل استفاده می‌کنیم: What is she doing?",
    fullSentenceEn: "What is she doing?",
  },
];
