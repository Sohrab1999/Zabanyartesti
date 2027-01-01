/**
 * ۲ تمرین تقویتی خط زمان (`ref-1..2` — تکمیلی) و ۲ تمرین انتقالی رسمی (`tr-1..2` — خطوط ۵۰ و ۶۴ منبع)
 * برای مبحث [g12-3-1] (`grade-12:g12-3-1` — زمان گذشتهٔ کامل و مرور زمان‌ها).
 */

import type { PracticeItem } from "../types";

export const G12_3_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-3-1-ref-1",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Before the police ___, the thief had escaped. (arrive)",
    promptFa: "تقویتی ۱ (خط زمان دوطرفه — تکمیلی): پس از «Before» در کنار «had escaped»، شکل گذشتهٔ سادهٔ «arrive» را بنویسید:",
    cueHighlight: "Before + عمل دوم (گذشتهٔ ساده V2) ، had escaped (عمل اول)",
    acceptedAnswers: ["arrived"],
    itemErrorRules: [
      { errorCode: "g12-3-1-reversed-before-after", exactWrong: ["had arrived", "arrives"], pattern: /^(?:had\s+arrived|arrives)$/i },
      { errorCode: "g12-3-1-present-perfect-instead", exactWrong: ["have arrived", "has arrived"], pattern: /^(?:have|has)\s+arrived$/i },
    ],
    correctReasonFa: "چون «had escaped» عمل اول را نشان داده، پس از «Before» عمل دوم با گذشتهٔ ساده (arrived) می‌آید.",
    fullSentenceEn: "Before the police arrived, the thief had escaped.",
  },
  {
    id: "g12-3-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "She ___ snow until she traveled to Ardabil. (not / see)",
    promptFa: "تقویتی ۲ (نشانهٔ until از فهرست بلوک ۷ منبع — تکمیلی): پیش از سفر به اردبیل هرگز برف ندیده بود؛ گذشتهٔ کامل منفی «see» را بنویسید:",
    cueHighlight: "عمل پیشینِ منفی تا پیش از traveled (گذشتهٔ ساده) ← hadn't seen / had not seen",
    acceptedAnswers: ["hadn't seen", "had not seen", "hadn’t seen"],
    itemErrorRules: [
      { errorCode: "g12-3-1-present-perfect-instead", exactWrong: ["hasn't seen", "has not seen", "haven't seen"], pattern: /^(?:hasn['’]t|has\s+not|haven['’]t)\s+seen$/i },
      { errorCode: "g12-3-1-reversed-before-after", exactWrong: ["didn't see", "didn’t see"], pattern: /^didn['’]t\s+see$/i },
    ],
    correctReasonFa: "پیش از نقطهٔ گذشتهٔ «until she traveled»، نبود تجربه با گذشتهٔ کامل منفی (hadn't seen / had not seen) بیان می‌شود.",
    fullSentenceEn: "She hadn't seen snow until she traveled to Ardabil.",
  },
];

export const G12_3_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-3-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "While he ________ a newspaper, his dog was lying beside him.",
    promptFa: "انتقالی ۱ (تست رسمی خط ۵۰ ص ۱۴۲ منبع): دو عمل ممتد هم‌زمان در گذشته با «While» کدام زمان می‌گیرند؟",
    cueHighlight: "While + هم‌زمان با «was lying» ← گذشتهٔ استمراری (was reading)",
    options: ["reads", "was reading", "had read", "has read"],
    acceptedAnswers: ["was reading"],
    optionErrorMap: {
      0: "g12-3-1-present-perfect-instead",
      2: "g12-3-1-had-without-past-context",
      3: "g12-3-1-present-perfect-instead",
    },
    correctReasonFa: "مطابق توضیح چاپی خط ۵۰ منبع، در بیان دو عمل ممتد و هم‌زمان در گذشته، هر دو طرف «while» گذشتهٔ استمراری (was reading / was lying) می‌گیرند.",
    fullSentenceEn: "While he was reading a newspaper, his dog was lying beside him.",
  },
  {
    id: "g12-3-1-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Why________ the doctor ________ before I was told?",
    promptFa: "انتقالی ۲ (تست کنکوری خط ۶۴ ص ۱۵۰ منبع): ساختار دقیق سؤالی مجهول زمان گذشتهٔ کامل کدام گزینه است؟",
    cueHighlight: "before I was told (گذشته) + سؤالی مجهول ← Why had + the doctor + been called?",
    options: ["had / been called", "had been / called", "has been / called", "has / been called"],
    acceptedAnswers: ["had / been called"],
    optionErrorMap: {
      1: "g12-3-1-active-vs-passive",
      2: "g12-3-1-present-perfect-instead",
      3: "g12-3-1-present-perfect-instead",
    },
    correctReasonFa: "در سؤالی مجهول گذشتهٔ کامل فقط «had» پیش از فاعل (the doctor) می‌آید و «been called» پس از آن می‌ماند.",
    fullSentenceEn: "Why had the doctor been called before I was told?",
  },
];
