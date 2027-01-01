/**
 * تمرین‌های تثبیت و انتقال بافت مبحث [story-g-2]
 * (نقل‌قول مستقیم و غیرمستقیم در دیالوگ‌های داستانی).
 * کاملاً تکمیلی، خالص و بدون بک‌تیک خام.
 */

import type { PracticeItem } from "../types";

export const STORY_G_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "story-g-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Sara said, 'I will call you.' -> Sara said that she ___ call me.",
    promptFa: "تثبیت ۱: فعل کمکی درست پس از Sara said چیست؟",
    cueHighlight: "will → would",
    options: ["would", "will", "can"],
    acceptedAnswers: ["would"],
    optionErrorMap: {
      1: "story-g-2-no-backshift",
    },
    correctReasonFa: "بعد از فعل گزارشی گذشته (said)، will به would عقب می‌رود.",
    fullSentenceEn: "Sara said that she would call me.",
  },
  {
    id: "story-g-2-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "He asked, 'Are you tired?' -> Choose the correct indirect question:",
    promptFa: "تثبیت ۲: شکل درست گزارش این سؤال بله/خیر چیست؟",
    cueHighlight: "if + Subject + was (ترتیب خبری و نقطه)",
    options: [
      "He asked if I was tired.",
      "He asked if was I tired?",
      "He asked if I am tired.",
    ],
    acceptedAnswers: ["He asked if I was tired."],
    optionErrorMap: {
      1: "story-g-2-question-word-order-kept",
      2: "story-g-2-no-backshift",
    },
    correctReasonFa: "سؤال بله/خیر با if + ترتیب خبری (I was tired) و عقب‌بردن زمان (are → was) گزارش می‌شود.",
    fullSentenceEn: "He asked if I was tired.",
  },
];

export const STORY_G_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "story-g-2-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "The stranger asked, 'Where do you live?' -> Choose the reported question:",
    promptFa: "انتقال بافت: این پرسش جدید را با ترتیب خبری و عقب‌بردن زمان گزارش کنید:",
    cueHighlight: "حذف do + ترتیب خبری + live → lived",
    options: [
      "The stranger asked where I lived.",
      "The stranger asked where did I live?",
      "The stranger asked where I live.",
      "The stranger asked where lived I.",
    ],
    acceptedAnswers: ["The stranger asked where I lived."],
    optionErrorMap: {
      1: "story-g-2-question-word-order-kept",
      2: "story-g-2-no-backshift",
      3: "story-g-2-question-word-order-kept",
    },
    correctReasonFa: "فعل کمکی do حذف می‌شود، ترتیب خبری (I lived) می‌آید و زمان حال ساده به گذشتهٔ ساده می‌رود.",
    fullSentenceEn: "The stranger asked where I lived.",
  },
];
