/**
 * ۲ تمرین تقویتی (Reinforcement) پس از بازآموزی و ۲ تمرین انتقالی (Transfer) از تست‌های واقعی درس ۴
 * برای مبحث [l4-g1] (`vision-one:l4-g1`).
 */

import type { PracticeItem } from "../types";

export const V1_L4_G1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l4-g1-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "You ___ be tired already — you just slept for ten hours!",
    promptFa: "تمرین تقویتی ۱: با توجه به شواهد منطقی (۱۰ ساعت خواب)، کدام گزینه حدس منطقی منفی را بیان می‌کند؟",
    cueHighlight: "حدس منطقی منفی → can't",
    options: ["can't", "mustn't", "don't have to", "can't to"],
    acceptedAnswers: ["can't"],
    optionErrorMap: {
      1: "l4g1-mustnt-instead-of-cant-deduction",
      2: "l4g1-function-mismatch",
      3: "l4g1-to-or-inflection-after-modal",
    },
    correctReasonFa: "بعد از ۱۰ ساعت خواب «غیرممکن است» خسته باشی ← حدس منطقی منفی با can't (نه mustn't).",
    fullSentenceEn: "You can't be tired already — you just slept for ten hours!",
  },
  {
    id: "v1-l4-g1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "My brother ___ (not have to) work on Fridays.",
    promptFa: "تمرین تقویتی ۲: نبود اجبار در زمان حال ساده را برای فاعل مفرد My brother بنویسید.",
    cueHighlight: "My brother (حال ساده) → doesn't have to",
    acceptedAnswers: ["doesn't have to", "does not have to"],
    itemErrorRules: [
      { errorCode: "l4g1-have-to-auxiliary-error", exactWrong: ["hasn't to", "has not to", "doesn't has to", "does not has to", "don't have to", "didn't have to"] },
      { errorCode: "l4g1-function-mismatch", exactWrong: ["mustn't", "must not", "can't"] },
    ],
    correctReasonFa: "برای منفی کردن has to در حال ساده از doesn't + شکل سادهٔ have to استفاده می‌کنیم.",
    fullSentenceEn: "My brother doesn't have to work on Fridays.",
  },
];

export const V1_L4_G1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l4-g1-tr-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: \"Why isn't Raman at home?\" B: \"I'm not sure. He ___ be in the library.\"",
    promptFa: "تست واقعی درس ۴ (خط ۷۹): با توجه به تردید (I'm not sure)، فعل ناقص درست را انتخاب کنید.",
    cueHighlight: "I'm not sure (احتمال) → may",
    options: ["can", "must", "may", "should"],
    acceptedAnswers: ["may"],
    optionErrorMap: {
      0: "l4g1-function-mismatch",
      1: "l4g1-function-mismatch",
      3: "l4g1-function-mismatch",
    },
    correctReasonFa: "عبارت I'm not sure نشان‌دهندهٔ احتمال نامطمئن است؛ پس may (ممکن است) درست است.",
    fullSentenceEn: "I'm not sure. He may be in the library.",
  },
  {
    id: "v1-l4-g1-tr-2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: \"___ I borrow your pen?\" B: \"Yes, of course.\"",
    promptFa: "تست واقعی درس ۴ (خط ۸۰): برای اجازه گرفتن و درخواست مودبانه کدام گزینه درست است؟",
    cueHighlight: "اجازه و درخواست → Can",
    options: ["Should", "Would", "Must", "Can"],
    acceptedAnswers: ["Can"],
    optionErrorMap: {
      0: "l4g1-function-mismatch",
      1: "l4g1-function-mismatch",
      2: "l4g1-function-mismatch",
    },
    correctReasonFa: "طبق جدول منبع، برای اجازه گرفتن و درخواست («می‌توانم خودکارت را قرض بگیرم؟») از Can استفاده می‌کنیم.",
    fullSentenceEn: "Can I borrow your pen?",
  },
];
