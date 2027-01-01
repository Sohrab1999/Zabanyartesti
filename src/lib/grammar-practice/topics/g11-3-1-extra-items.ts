/**
 * تمرین‌های تقویتی (۲ مورد پس از بازآموزی «قانون خط قرمز if») و تمرین‌های انتقالی (۲ مورد)
 * برای مبحث [g11-3-1] (`grade-11:g11-3-1`) با پوشش مثال‌های رسمی خط ۱۰۰۴ و ۱۰۴۰ و آزمون جامع خط ۴۳.
 */

import type { PracticeItem } from "../types";

export const G11_3_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-3-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "If Sara ________ hard tomorrow, she will pass the exam.",
    promptFa: "تقویت فوری ۱ (If در ابتدا + تلهٔ قید آینده tomorrow + سوم‌شخص مفرد Sara):",
    cueHighlight: "If Sara + حال ساده (-ies) حتی با tomorrow → studies",
    options: ["studies", "will study", "study", "is going to study"],
    acceptedAnswers: ["studies"],
    optionErrorMap: {
      1: "g11-3-1-will-in-if-clause",
      2: "g11-3-1-missing-third-person-s",
      3: "g11-3-1-will-in-if-clause",
    },
    correctReasonFa: "حتی با وجود قید آیندهٔ tomorrow، پس از if زمان حال ساده می‌آید و برای فاعل مفرد Sara شکل سوم‌شخص studies صحیح است.",
    fullSentenceEn: "If Sara studies hard tomorrow, she will pass the exam.",
  },
  {
    id: "g11-3-1-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Raman is going to invite us to dinner next Friday if he ________ the competition.",
    promptFa: "تقویت فوری ۲ (برگرفته از مثال خط ۱۰۴۰ منبع — if در وسط جمله + قید next Friday + سوم‌شخص he):",
    cueHighlight: "is going to invite ... if he + حال ساده (-s) → wins",
    options: ["wins", "will win", "win", "would win"],
    acceptedAnswers: ["wins"],
    optionErrorMap: {
      1: "g11-3-1-will-in-if-clause",
      2: "g11-3-1-missing-third-person-s",
      3: "g11-3-1-will-in-if-clause",
    },
    correctReasonFa: "با جابه‌جایی بندها (if در وسط جمله بدون ویرگول) و با وجود next Friday، پس از if he همچنان حال سادهٔ سوم‌شخص (wins) می‌آید.",
    fullSentenceEn: "Raman is going to invite us to dinner next Friday if he wins the competition.",
  },
];

export const G11_3_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-3-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "If you ________ now, you may miss the train.",
    promptFa: "انتقال ۱ (مثال رسمی خط ۱۰۰۴ منبع — نکتهٔ ۱ با فعل ناقص may و منفی حال ساده پس از if):",
    cueHighlight: "If you + منفی حال ساده (don't go), you may miss...",
    options: ["don't go", "won't go", "didn't go", "doesn't go"],
    acceptedAnswers: ["don't go"],
    optionErrorMap: {
      1: "g11-3-1-will-in-if-clause",
      2: "g11-3-1-would-in-main-clause",
      3: "g11-3-1-missing-third-person-s",
    },
    correctReasonFa: "طبق نکتهٔ ۱ منبع، جواب شرط با فعل ناقص may آمده و بند شرط با فاعل you در حال ساده با don't go منفی می‌شود (won't پس از if ممنوع است).",
    fullSentenceEn: "If you don't go now, you may miss the train.",
  },
  {
    id: "g11-3-1-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "What will you do if you have time? — ________",
    promptFa: "انتقال ۲ (برگرفته از تست رسمی آزمون جامع خط ۴۳ منبع — پاسخ کامل شرطی نوع اول با رعایت ویرگول و خط قرمز if):",
    cueHighlight: "If I have time, I will wash the dishes. (بدون will در بند if، بدون would، بدون ویرگول اضافه)",
    options: [
      "If I have time, I will wash the dishes.",
      "If I will have time, I will wash the dishes.",
      "If I have time, I would wash the dishes.",
      "I will wash the dishes, if I have time.",
    ],
    acceptedAnswers: ["If I have time, I will wash the dishes."],
    optionErrorMap: {
      1: "g11-3-1-will-in-if-clause",
      2: "g11-3-1-would-in-main-clause",
      3: "g11-3-1-comma-error",
    },
    correctReasonFa: "پاسخ استاندارد پرسش شرطی نوع اول: بند if در حال ساده (If I have time,) همراه ویرگول در ابتدا و جواب شرط با will (I will wash the dishes).",
    fullSentenceEn: "What will you do if you have time? — If I have time, I will wash the dishes.",
  },
];
