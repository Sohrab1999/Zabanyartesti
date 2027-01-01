/**
 * ۵ تمرین اصلی پایه و میانی (`q1..q5`) برای مبحث [g12-3-1] (`grade-12:g12-3-1`):
 * پوشش عینی ۴ تست رسمی درس ۳ و امتحان نهایی شهریور ۱۴۰۱ (`L51`, `L47`, `COMP L43`, `L43`)
 * به‌همراه ۱ تمرین پایهٔ تکمیلی برای ساخت درک خط زمانِ `After + had + P.P.`.
 */

import type { PracticeItem } from "../types";

export const G12_3_1_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-3-1-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "By the time you________ me, I had written most parts of my book.",
    promptFa: "تست رسمی درس ۳ (ص ۱۴۲ کتاب، خط ۵۱): پس از «By the time» در کنار «had written»، کدام زمان برای عمل دوم می‌آید؟",
    cueHighlight: "By the time + عمل دوم (گذشتهٔ ساده V2) ، I had written (عمل اول)",
    options: ["calls", "will call", "called", "has been called"],
    acceptedAnswers: ["called"],
    optionErrorMap: {
      0: "g12-3-1-reversed-before-after",
      1: "g12-3-1-reversed-before-after",
      3: "g12-3-1-present-perfect-instead",
    },
    correctReasonFa: "چون بند دوم گذشتهٔ کامل (had written = عمل اول) است، پس از «By the time» عمل دوم با گذشتهٔ ساده (called) می‌آید.",
    fullSentenceEn: "By the time you called me, I had written most parts of my book.",
  },
  {
    id: "g12-3-1-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "They were upset because I ________ to see them before they left the city.",
    promptFa: "تست رسمی درس ۳ (ص ۱۴۲ کتاب، خط ۴۷ — رابطهٔ علت و معلولی در گذشته): کدام زمان برای علتِ پیش از «were upset» درست است؟",
    cueHighlight: "They were upset (گذشته) + because (علت پیشین قبل از ترک شهر) ← had not gone",
    options: ["do not go", "had not gone", "would not go", "have not gone"],
    acceptedAnswers: ["had not gone"],
    optionErrorMap: {
      0: "g12-3-1-present-perfect-instead",
      2: "g12-3-1-reversed-before-after",
      3: "g12-3-1-present-perfect-instead",
    },
    correctReasonFa: "مطابق توضیح چاپی خط ۴۷ منبع، برای بیان علتِ پیشین در زمان گذشته پس از «because» از گذشتهٔ کامل (had not gone) استفاده می‌شود.",
    fullSentenceEn: "They were upset because I had not gone to see them before they left the city.",
  },
  {
    id: "g12-3-1-q3",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Zahra ________ chess before, so I showed her what to do.",
    promptFa: "سؤال رسمی امتحان نهایی شهریور ۱۴۰۱ (خط ۴۳ منبع): پیش از «showed» (عمل دوم در گذشته)، کدام زمان درست است؟",
    cueHighlight: "before + so I showed (نقطهٔ گذشته) ← عمل پیشین در گذشته ← hadn't played",
    options: ["didn't play", "wasn't playing", "hasn't played", "hadn't played"],
    acceptedAnswers: ["hadn't played"],
    optionErrorMap: {
      0: "g12-3-1-reversed-before-after",
      1: "g12-3-1-reversed-before-after",
      2: "g12-3-1-present-perfect-instead",
    },
    correctReasonFa: "طبق راهنمای تصحیح امتحان نهایی شهریور ۱۴۰۱، عملی که پیش از عمل گذشته (showed) رخ نداده بود با گذشتهٔ کامل منفی (hadn't played) بیان می‌شود.",
    fullSentenceEn: "Zahra hadn't played chess before, so I showed her what to do.",
  },
  {
    id: "g12-3-1-q4",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "After Ali ___ his homework, he went out to play. (finish)",
    promptFa: "تمرین پایهٔ خط زمان (تکمیلی): بلافاصله پس از «After» عمل اول (زودتر) قرار می‌گیرد؛ صورت گذشتهٔ کامل «finish» را بنویسید:",
    cueHighlight: "After + عمل اول (had + P.P.) ، he went out (عمل دوم)",
    acceptedAnswers: ["had finished", "'d finished", "’d finished"],
    itemErrorRules: [
      { errorCode: "g12-3-1-present-perfect-instead", exactWrong: ["has finished", "have finished"], pattern: /^(?:has|have)\s+finished$/i },
      { errorCode: "g12-3-1-reversed-before-after", exactWrong: ["finished", "was finishing"], pattern: /^(?:finished|was\s+finishing)$/i },
    ],
    correctReasonFa: "در الگوی استاندارد پایه دوازدهم، بلافاصله پس از «After» عمل اول با گذشتهٔ کامل (had finished) می‌آید.",
    fullSentenceEn: "After Ali had finished his homework, he went out to play.",
  },
  {
    id: "g12-3-1-q5",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "I ________ to see him three days ago. I ________ him twice since that day.",
    promptFa: "تست رسمی مرور زمان‌های درس ۳ (ص ۱۴۲ کتاب، خط ۴۳): ترکیب «three days ago» (قید مشخص گذشته) و «twice since that day» کدام است؟",
    cueHighlight: "three days ago ← گذشتهٔ ساده (wanted) | twice since that day ← حال کامل (have called)",
    options: ["want / have called", "wanted / called", "wanted / have called", "have wanted / called"],
    acceptedAnswers: ["wanted / have called"],
    optionErrorMap: {
      0: "g12-3-1-present-perfect-instead",
      1: "g12-3-1-reversed-before-after",
      3: "g12-3-1-present-perfect-instead",
    },
    correctReasonFa: "قید مشخص «three days ago» گذشتهٔ ساده (wanted) و «twice since that day» تا اکنون حال کامل (have called) می‌طلبد.",
    fullSentenceEn: "I wanted to see him three days ago. I have called him twice since that day.",
  },
];
