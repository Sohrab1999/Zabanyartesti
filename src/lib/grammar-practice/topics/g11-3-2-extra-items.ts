/**
 * تمرین‌های تقویتی (۲ مورد پس از بازآموزی آزمون دوپرسشی و ۱۵ فعل ربطی) و تمرین‌های انتقالی (۲ مورد)
 * برای مبحث [g11-3-2] (`grade-11:g11-3-2`) با پوشش خط ۱۱۵۸، خط ۱۱۱۶ و تست کنکوری L40 منبع.
 */

import type { PracticeItem } from "../types";

export const G11_3_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-3-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "We got ________ by the film because it was really amusing.",
    promptFa: "تقویت فوری ۱ (مثال رسمی خط ۱۱۵۸ منبع — فعل ربطی get + صفت مفعولی بدون قید -ly):",
    cueHighlight: "We got ___ by the film (اثرپذیر پس از فعل ربطی get، بدون -ly) → amused",
    options: ["amused", "amusedly", "amusing", "amuse"],
    acceptedAnswers: ["amused"],
    optionErrorMap: {
      1: "g11-3-2-adverb-after-linking",
      2: "g11-3-2-human-always-ed",
      3: "g11-3-2-confused-with-verb-tense",
    },
    correctReasonFa: "فعل get فعل ربطی است و ما توسط فیلم سرگرم شدیم (اثرپذیر)؛ پس صفت amused درست و قید amusedly غلط است.",
    fullSentenceEn: "We got amused by the film because it was really amusing.",
  },
  {
    id: "g11-3-2-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Mr. Ahmadi is a ________ speaker; half of the students fell asleep during his talk.",
    promptFa: "تقویت فوری ۲ (استثنای انسان با صفت -ing همراه با سرنخ بافتیِ خواب‌رفتن دانش‌آموزان):",
    cueHighlight: "سخنران باعث خواب‌رفتن شنوندگان شده است ← انسانِ اثرگذار (-ing) → boring",
    options: ["boring", "bored", "boringly", "bore"],
    acceptedAnswers: ["boring"],
    optionErrorMap: {
      1: "g11-3-2-human-always-ed",
      2: "g11-3-2-adverb-after-linking",
      3: "g11-3-2-confused-with-verb-tense",
    },
    correctReasonFa: "با توجه به سرنخ بافتی (خواب رفتن نیمی از دانش‌آموزان)، سخنران عامل کسالت است پس صفت فاعیلی boring برای انسان صحیح است.",
    fullSentenceEn: "Mr. Ahmadi is a boring speaker; half of the students fell asleep during his talk.",
  },
];

export const G11_3_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-3-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "After finishing my exam, my teacher seemed ________ with my progress.",
    promptFa: "انتقال ۱ (تست کنکوری خط ۴۰ درس ۳ — فعل ربطی seem + صفت مفعولی satisfied همراه با حرف اضافهٔ with):",
    cueHighlight: "فعل ربطی seemed + رضایت معلم همراه با with → satisfied",
    options: ["satisfied", "satisfying", "satisfiedly", "satisfy"],
    acceptedAnswers: ["satisfied"],
    optionErrorMap: {
      1: "g11-3-2-human-always-ed",
      2: "g11-3-2-adverb-after-linking",
      3: "g11-3-2-confused-with-verb-tense",
    },
    correctReasonFa: "پس از فعل ربطی seemed، برای احساس رضایت معلم (و همراه با حرف اضافهٔ with) صفت مفعولی satisfied درست است.",
    fullSentenceEn: "After finishing my exam, my teacher seemed satisfied with my progress.",
  },
  {
    id: "g11-3-2-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "The computer had ________ instructions, so all of us became ________.",
    promptFa: "انتقال ۲ (برگرفته از مثال رسمی خط ۱۱۱۶ منبع — تقابل هم‌زمان شیء با -ing و فعل ربطی become با -ed):",
    cueHighlight: "دستورالعمل‌های گیج‌کننده (-ing) + همهٔ ما گیج شدیم (became + -ed)",
    options: [
      "confusing / confused",
      "confused / confusing",
      "confusing / confusedly",
      "confuse / confused",
    ],
    acceptedAnswers: ["confusing / confused"],
    optionErrorMap: {
      1: "g11-3-2-thing-with-ed",
      2: "g11-3-2-adverb-after-linking",
      3: "g11-3-2-confused-with-verb-tense",
    },
    correctReasonFa: "دستورالعمل‌ها (غیرانسان) عامل گیج‌شدن‌اند (confusing) و ما پس از فعل ربطی became دچار حس گیجی شدیم (confused).",
    fullSentenceEn: "The computer had confusing instructions, so all of us became confused.",
  },
];
