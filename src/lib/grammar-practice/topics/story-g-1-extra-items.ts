/**
 * تمرین‌های تثبیت و انتقال بافت مبحث [story-g-1] (زمان‌های روایت داستان).
 * کاملاً تکمیلی، خالص و بدون بک‌تیک خام.
 */

import type { PracticeItem } from "../types";

export const STORY_G_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "story-g-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "While the children ___ in the yard, it started to snow.",
    promptFa: "تثبیت ۱: زمان مناسب برای عمل پس‌زمینهٔ جمع (the children) چیست؟",
    cueHighlight: "فاعل جمع + while → were + V-ing",
    options: ["were playing", "played", "had played"],
    acceptedAnswers: ["were playing"],
    optionErrorMap: {
      1: "story-g-1-simple-past-for-background-while",
    },
    correctReasonFa: "بازی کردن بچه‌ها عمل پس‌زمینه است و با شروع بارش برف قطع می‌شود؛ پس were playing درست است.",
    fullSentenceEn: "While the children were playing in the yard, it started to snow.",
  },
  {
    id: "story-g-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "By the time we reached the cinema, the film ___ (already / start).",
    promptFa: "تثبیت ۲: شکل درست فلاش‌بک فعل start را بنویسید:",
    cueHighlight: "By the time + already → had + P.P.",
    acceptedAnswers: ["had already started", "had started already"],
    itemErrorRules: [
      { errorCode: "story-g-1-continuous-or-simple-for-flashback", exactWrong: ["already started", "started"], pattern: /^(?:already\s+)?started$/i },
    ],
    correctReasonFa: "فیلم پیش از رسیدن آن‌ها شروع شده بود؛ بنابراین had already started درست است.",
    fullSentenceEn: "By the time we reached the cinema, the film had already started.",
  },
];

export const STORY_G_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "story-g-1-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "While the guard was checking the hall, he noticed that a painting ___.",
    promptFa: "انتقال بافت: کدام گزینه فلاش‌بک درستِ داستان را کامل می‌کند؟",
    cueHighlight: "noticed (V2) ← اتفاق پیش از آن باید had + P.P. باشد",
    options: [
      "had disappeared",
      "was disappearing",
      "had already went",
      "was knowing",
    ],
    acceptedAnswers: ["had disappeared"],
    optionErrorMap: {
      1: "story-g-1-continuous-or-simple-for-flashback",
      2: "story-g-1-v2-after-had",
      3: "story-g-1-stative-in-past-continuous",
    },
    correctReasonFa: "ناپدید شدن تابلو پیش از لحظهٔ متوجه شدن نگهبان رخ داده بود؛ پس had disappeared درست است.",
    fullSentenceEn: "While the guard was checking the hall, he noticed that a painting had disappeared.",
  },
];
