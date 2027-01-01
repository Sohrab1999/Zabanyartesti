/**
 * تمرین‌های تثبیت و انتقال بافت مبحث [colloc-g-2]
 * (ساختارهای صفت + اسم و قید + صفت در بیان طبیعی).
 * کاملاً تکمیلی، خالص و بدون بک‌تیک خام.
 */

import type { PracticeItem } from "../types";

export const COLLOC_G_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "colloc-g-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Taking photos inside the museum is ___ forbidden.",
    promptFa: "تثبیت ۱: کدام قید با forbidden («اکیداً ممنوع») هم‌نشین است؟",
    cueHighlight: "قوانین و ممنوعیت‌ها → strictly",
    options: ["strictly", "deeply", "strict"],
    acceptedAnswers: ["strictly"],
    optionErrorMap: {
      1: "colloc-g-2-wrong-intensifier-adv",
      2: "colloc-g-2-adj-instead-of-adv",
    },
    correctReasonFa: "برای قوانین و ممنوعیت‌ها از قید تشدیدکنندهٔ strictly استفاده می‌شود: strictly forbidden.",
    fullSentenceEn: "Taking photos inside the museum is strictly forbidden.",
  },
  {
    id: "colloc-g-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "The hikers waited in the ___ cold until sunrise.",
    promptFa: "تثبیت ۲: صفت هم‌نشین مناسب برای cold («سرمای سوزان») را بنویسید:",
    cueHighlight: "cold → bitter",
    acceptedAnswers: ["bitter"],
    itemErrorRules: [
      { errorCode: "colloc-g-2-adj-noun-literal-swap", exactWrong: ["strong", "sour", "heavy"], pattern: /^(?:strong|sour|heavy)$/i },
    ],
    correctReasonFa: "برای توصیف سرمای بسیار شدید و سوزان از کالوکیشن bitter cold استفاده می‌کنیم.",
    fullSentenceEn: "The hikers waited in the bitter cold until sunrise.",
  },
];

export const COLLOC_G_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "colloc-g-2-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Due to ___ snow, the trip is canceled and passengers are ___ disappointed.",
    promptFa: "انتقال بافت: کدام گزینه هر دو کالوکیشن را کاملاً طبیعی کامل می‌کند؟",
    cueHighlight: "snow → heavy | disappointed → deeply",
    options: [
      "heavy / deeply",
      "strong / deeply",
      "heavy / deep",
      "heavy / strictly",
    ],
    acceptedAnswers: ["heavy / deeply"],
    optionErrorMap: {
      1: "colloc-g-2-adj-noun-literal-swap",
      2: "colloc-g-2-adj-instead-of-adv",
      3: "colloc-g-2-wrong-intensifier-adv",
    },
    correctReasonFa: "برف سنگین با heavy snow و ناامیدی عمیق با deeply disappointed بیان می‌شود.",
    fullSentenceEn: "Due to heavy snow, the trip is canceled and passengers are deeply disappointed.",
  },
];
