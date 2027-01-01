/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای `[g7-5-3]`.
 * تمام افعال از مرز بدون تغییر املایی (`wear, read, play, work, watch`) انتخاب شده‌اند.
 */

import type { PracticeItem } from "../types";

export const G7_5_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-5-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "I ___ a book now.",
    promptFa: "تمرین تقویتی ۱: شکل درست زمان حال استمراری را برای فاعل I انتخاب کنید:",
    cueHighlight: "فاعل I + قید now ← am reading (فعل کمکی am + پسوند ing)",
    options: ["am reading", "reading", "is reading", "am read"],
    acceptedAnswers: ["am reading"],
    optionErrorMap: {
      1: "g7-5-3-missing-to-be",
      2: "g7-5-3-missing-to-be",
      3: "g7-5-3-missing-ing",
    },
    correctReasonFa: "برای I در حال استمراری، فعل کمکی am و شکل ingدار reading هر دو لازم هستند: I am reading a book now.",
    fullSentenceEn: "I am reading a book now.",
  },
  {
    id: "g7-5-3-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "She is wearing a ___ scarf now. (قهوه‌ای — brown)",
    promptFa: "تمرین تقویتی ۲: صفت رنگ «قهوه‌ای» (brown) را پیش از اسم scarf بنویسید:",
    cueHighlight: "صفت رنگ پیش از اسم scarf و بدون s جمع ← brown",
    acceptedAnswers: ["brown"],
    itemErrorRules: [
      { errorCode: "g7-5-3-pluralizing-adjective", exactWrong: ["browns"], pattern: /^browns$/i },
      { errorCode: "g7-5-3-adjective-after-noun", exactWrong: ["scarf brown", "brownscarf"], pattern: /^(?:scarf\s+brown|brownscarf)$/i },
    ],
    correctReasonFa: "رنگ brown پیش از اسم scarf می‌آید و هرگز s جمع نمی‌گیرد: She is wearing a brown scarf now.",
    fullSentenceEn: "She is wearing a brown scarf now.",
  },
];

export const G7_5_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-5-3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "They are ___.",
    promptFa: "تمرین انتقالی ۱: صفت مناسب «کوتاه‌قد» را برای مثال کتاب انتخاب کنید:",
    cueHighlight: "صفت پس از فعل to be و بدون اسم ← بدون a و بدون s جمع (short)",
    options: ["short", "shorts", "a short", "a shorts"],
    acceptedAnswers: ["short"],
    optionErrorMap: {
      1: "g7-5-3-pluralizing-adjective",
      2: "g7-5-3-adjective-after-noun",
      3: "g7-5-3-adjective-after-noun",
    },
    correctReasonFa: "در مثال صفحه ۸۳ کتاب (They are short.) صفت حتی با فاعل جمع s نمی‌گیرد و چون اسمی پس از آن نیست a ندارد.",
    fullSentenceEn: "They are short.",
  },
  {
    id: "g7-5-3-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "We ___ a red car now.",
    promptFa: "تمرین انتقالی ۲: شکل درست زمان حال استمراری را برای فاعل We انتخاب کنید:",
    cueHighlight: "فاعل جمع We + قید زمان now ← are watching",
    options: ["are watching", "watching", "is watching", "are watch"],
    acceptedAnswers: ["are watching"],
    optionErrorMap: {
      1: "g7-5-3-missing-to-be",
      2: "g7-5-3-missing-to-be",
      3: "g7-5-3-missing-ing",
    },
    correctReasonFa: "برای فاعل جمع We در زمان حال استمراری از are و شکل ingدار watching استفاده می‌کنیم: We are watching a red car now.",
    fullSentenceEn: "We are watching a red car now.",
  },
];
