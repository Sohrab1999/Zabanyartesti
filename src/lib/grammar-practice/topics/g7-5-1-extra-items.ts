/**
 * تمرین‌های تقویتی کوتاه (Reinforcement) پس از بازآموزی فهرست ۷گانه و تمرین‌های انتقالی (Transfer) مبحث `[g7-5-1]`.
 */

import type { PracticeItem } from "../types";

export const G7_5_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-5-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Those sandals ___ brown.",
    promptFa: "فعل مناسب را برای «آن صندل‌ها قهوه‌ای هستند» انتخاب کنید:",
    cueHighlight: "sandals دوقسمتی و همیشه جمع است ← are",
    options: ["are", "is", "a", "sandal"],
    acceptedAnswers: ["are"],
    optionErrorMap: {
      1: "g7-5-1-singular-verb-with-pair-item",
      2: "g7-5-1-a-before-pair-item",
      3: "g7-5-1-dropped-s",
    },
    correctReasonFa: "واژهٔ sandals همیشه جمع است و همراه با Those فعل جمع are می‌گیرد: Those sandals are brown.",
    fullSentenceEn: "Those sandals are brown.",
  },
  {
    id: "g7-5-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "His ___ are black. (trousers)",
    promptFa: "شکل درست واژهٔ «شلوار» (trousers) را در جای‌خالی بنویسید:",
    cueHighlight: "trousers همیشه با s پایانی و بدون a نوشته می‌شود",
    acceptedAnswers: ["trousers"],
    itemErrorRules: [
      { errorCode: "g7-5-1-dropped-s", exactWrong: ["trouser", "trouserses"], pattern: /^trouser(?:ses)?$/i },
      { errorCode: "g7-5-1-a-before-pair-item", exactWrong: ["a trousers", "a trouser"], pattern: /^an?\s+trousers?$/i },
    ],
    correctReasonFa: "شلوار در انگلیسی همیشه جمع است و s پایانی آن حذف نمی‌شود: His trousers are black.",
    fullSentenceEn: "His trousers are black.",
  },
];

export const G7_5_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-5-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "She is wearing white ___.",
    promptFa: "گزینهٔ درست برای «جوراب‌های سفید» را انتخاب کنید:",
    cueHighlight: "socks همیشه جمع است و پیش از آن a نمی‌آید",
    options: ["socks", "sock", "a socks", "a sock"],
    acceptedAnswers: ["socks"],
    optionErrorMap: {
      1: "g7-5-1-dropped-s",
      2: "g7-5-1-a-before-pair-item",
      3: "g7-5-1-a-before-pair-item",
    },
    correctReasonFa: "جوراب (socks) در فهرست ۷ پوشاک دوقسمتی صفحه ۸۲ است و همیشه به شکل جمع و بدون a می‌آید.",
    fullSentenceEn: "She is wearing white socks.",
  },
  {
    id: "g7-5-1-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct phrase for 'یک جفت کفش':",
    promptFa: "با توجه به نکتهٔ تکمیلی a pair of، کدام عبارت برای «یک جفت کفش» کاملاً درست است؟",
    cueHighlight: "نکتهٔ تکمیلی: a pair of + شکل جمع پوشاک (shoes)",
    options: ["a pair of shoes", "a shoes", "a pair of shoe", "shoes is"],
    acceptedAnswers: ["a pair of shoes"],
    optionErrorMap: {
      1: "g7-5-1-a-before-pair-item",
      2: "g7-5-1-dropped-s",
      3: "g7-5-1-singular-verb-with-pair-item",
    },
    correctReasonFa: "در نکتهٔ تکمیلی a pair of، پس از of همچنان شکل جمع shoes حفظ می‌شود: a pair of shoes.",
    fullSentenceEn: "I need a pair of shoes.",
  },
];
