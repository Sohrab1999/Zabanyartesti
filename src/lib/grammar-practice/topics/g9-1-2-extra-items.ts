/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-1-2].
 */

import type { PracticeItem } from "../types";

export const G9_1_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-1-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "I ___ at school right now. (Use present of be)",
    promptFa: "تمرین تقویتی ۱: شکل حالِ درست فعل to be برای فاعل I را انتخاب کنید:",
    cueHighlight: "به قید زمان حال (right now) و فاعل I توجه کنید",
    options: ["am", "was", "were", "is"],
    acceptedAnswers: ["am"],
    optionErrorMap: {
      1: "g9-1-2-mixing-present-and-past-be",
      2: "g9-1-2-i-were-in-past",
    },
    correctReasonFa: "در زمان حال ساده (right now)، فاعل I فعل am می‌گیرد: I am at school right now.",
    fullSentenceEn: "I am at school right now.",
  },
  {
    id: "g9-1-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "You ___ late yesterday.",
    promptFa: "تمرین تقویتی ۲: شکل درست گذشتهٔ to be را برای ضمیر You بنویسید:",
    cueHighlight: "You چه در مفرد و چه در جمع، در زمان گذشته چه فعلی می‌گیرد؟",
    acceptedAnswers: ["were"],
    itemErrorRules: [
      { errorCode: "g9-1-2-plural-singular-be-mismatch", exactWrong: ["was"], pattern: /^was$/i },
      { errorCode: "g9-1-2-mixing-present-and-past-be", exactWrong: ["are"], pattern: /^are$/i },
    ],
    correctReasonFa: "ضمیر You در گذشته همیشه were می‌گیرد: You were late yesterday.",
    fullSentenceEn: "You were late yesterday.",
  },
];

export const G9_1_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-1-2-tr-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___ they happy last night?",
    promptFa: "تمرین انتقالی ۱: جای‌خالی آغاز پرسش گذشتهٔ جمع را با فعل درست پر کنید:",
    cueHighlight: "فاعل جمع they است و جمله به دیشب (last night) اشاره دارد؛ آیا نیاز به Did است؟",
    acceptedAnswers: ["Were", "were"],
    itemErrorRules: [
      { errorCode: "g9-1-2-using-did-or-do-with-to-be", exactWrong: ["Did", "did"], pattern: /^did$/i },
      { errorCode: "g9-1-2-plural-singular-be-mismatch", exactWrong: ["Was", "was"], pattern: /^was$/i },
    ],
    correctReasonFa: "برای پرسشی کردن جمع در گذشته بدون نیاز به Did، خود Were را در ابتدا می‌آوریم: Were they happy last night?",
    fullSentenceEn: "Were they happy last night?",
  },
  {
    id: "g9-1-2-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form a full past negative sentence from the table:",
    promptFa: "تمرین انتقالی ۲: واژه‌ها را مرتب کنید تا جملهٔ منفی گذشته مطابق جدول صفحهٔ ۱۸ ساخته شود:",
    cueHighlight: "ساختار منفی: فاعل + was + not + صفت + قید زمان",
    wordBank: ["not", "yesterday", "was", "sick", "He", "."],
    acceptedAnswers: [
      "He was not sick yesterday.",
      "He was not sick yesterday .",
      "He was not sick yesterday",
    ],
    correctReasonFa: "برای منفی کردن was، کلمهٔ not دقیقاً پس از was می‌آید: He was not sick yesterday.",
    fullSentenceEn: "He was not sick yesterday.",
  },
];
