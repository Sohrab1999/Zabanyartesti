/**
 * تمرین‌های تقویتی (پس از بازآموزی) و تمرین‌های انتقالی (پس از پلهٔ ۳) برای مبحث [r2].
 */

import type { PracticeItem } from "../types";

export const V1_R2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-r2-ref-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___ you sleep well last night?",
    promptFa: "تقویت تقابل Did در برابر Were: توجه کنید sleep فعل اصلی جمله است.",
    cueHighlight: "sleep (فعل اصلی) / last night",
    acceptedAnswers: ["Did"],
    itemErrorRules: [
      { errorCode: "r2-did-with-be", exactWrong: ["Were", "Was"] },
      { errorCode: "r2-present-instead-of-past", exactWrong: ["Do", "Are", "Does"] },
    ],
    correctReasonFa:
      "چون sleep فعلِ کار (فعل اصلی) است و قید گذشتهٔ last night داریم، جملهٔ پرسشی با Did ساخته می‌شود.",
    fullSentenceEn: "Did you sleep well last night?",
  },
  {
    id: "v1-r2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "My sister ___ (buy) a new bag yesterday.",
    promptFa: "تقویت افعال بی‌قاعده: شکل گذشتهٔ فعل بی‌قاعدهٔ buy را بنویسید.",
    cueHighlight: "buy (بی‌قاعده) / yesterday",
    acceptedAnswers: ["bought"],
    itemErrorRules: [
      { errorCode: "r2-regularized-irregular", exactWrong: ["buyed", "boughted"] },
      { errorCode: "r2-present-instead-of-past", exactWrong: ["buy", "buys", "is buying"] },
      { errorCode: "r2-past-after-did", exactWrong: ["did bought", "did buyed"] },
    ],
    correctReasonFa:
      "فعل buy بی‌قاعده است و شکل دوم آن در جدول کتاب bought است (نه buyed).",
    fullSentenceEn: "My sister bought a new bag yesterday.",
  },
];

export const V1_R2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-r2-tr-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "They ___ (not / see) Ali yesterday.",
    promptFa: "تمرین تازه: شکل منفی گذشته سادهٔ see را بنویسید.",
    cueHighlight: "not / see / yesterday",
    acceptedAnswers: ["didn't see", "did not see"],
    itemErrorRules: [
      { errorCode: "r2-past-after-did", exactWrong: ["didn't saw", "did not saw"] },
      { errorCode: "r2-regularized-irregular", exactWrong: ["didn't seeed", "sawed"] },
      { errorCode: "r2-present-instead-of-past", exactWrong: ["don't see", "do not see"] },
    ],
    correctReasonFa:
      "برای منفی کردن فعل اصلی در گذشته ساده از didn't + شکل سادهٔ فعل (see) استفاده می‌شود.",
    fullSentenceEn: "They didn't see Ali yesterday.",
  },
  {
    id: "v1-r2-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "___ they at home yesterday?",
    promptFa: "تمرین تازه: گزینهٔ درست را برای جملهٔ دارای قید مکان (at home) انتخاب کنید.",
    cueHighlight: "they / at home / yesterday",
    options: ["Were", "Did", "Was", "Are"],
    acceptedAnswers: ["Were"],
    optionErrorMap: {
      1: "r2-did-with-be",
      2: "r2-was-were-agreement",
      3: "r2-present-instead-of-past",
    },
    correctReasonFa:
      "در این جمله فعل کار نداریم و at home مکان است؛ با فاعل جمع they و قید yesterday، گزینهٔ درست Were است.",
    fullSentenceEn: "Were they at home yesterday?",
  },
];
