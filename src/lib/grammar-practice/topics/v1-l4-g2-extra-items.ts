/**
 * ۲ تمرین تقویتی (Reinforcement) پس از بازآموزی و ۲ تمرین انتقالی (Transfer) از تست‌های واقعی درس ۴
 * برای مبحث [l4-g2] (`vision-one:l4-g2`).
 */

import type { PracticeItem } from "../types";

export const V1_L4_G2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l4-g2-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "She is going to visit Mashhad ___ next Friday.",
    promptFa: "تمرین تقویتی ۱: با توجه به وجود واژهٔ next، گزینهٔ درست را انتخاب کنید.",
    cueHighlight: "next Friday → بدون حرف اضافه (—)",
    options: ["— (بدون حرف اضافه)", "on", "at", "in"],
    acceptedAnswers: ["— (بدون حرف اضافه)"],
    optionErrorMap: {
      1: "l4g2-prep-before-last-next-every",
      2: "l4g2-prep-before-last-next-every",
      3: "l4g2-prep-before-last-next-every",
    },
    correctReasonFa: "طبق استثنای خط ۳۷۶ کتاب، پیش از next Friday هیچ حرف اضافه‌ای نمی‌آید (نه on next Friday).",
    fullSentenceEn: "She is going to visit Mashhad next Friday.",
  },
  {
    id: "v1-l4-g2-ref-2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "The children were ___ home this morning.",
    promptFa: "تمرین تقویتی ۲ — تست واقعی درس ۴ (خط ۸۷): حرف اضافهٔ مکان درست برای home را انتخاب کنید.",
    cueHighlight: "نقطهٔ ثابت (home / school / work) → at",
    options: ["to", "in", "at", "on"],
    acceptedAnswers: ["at"],
    optionErrorMap: {
      0: "l4g2-place-prep-confusion",
      1: "l4g2-place-prep-confusion",
      3: "l4g2-place-prep-confusion",
    },
    correctReasonFa: "در جدول مکان کتاب، برای حضور در خانه از at home استفاده می‌کنیم (نه in home).",
    fullSentenceEn: "The children were at home this morning.",
  },
];

export const V1_L4_G2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l4-g2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "They will visit their cousins ___ the holiday ___ spring.",
    promptFa: "تست واقعی درس ۴ (خط ۸۹): ترکیب درست حروف اضافه برای تعطیلات (the holiday) و فصل (spring) کدام است؟",
    cueHighlight: "تعطیلات (holiday/vacation) → on | فصل (spring) → in",
    options: ["on / in", "in / in", "on / at", "at / in"],
    acceptedAnswers: ["on / in"],
    optionErrorMap: {
      1: "l4g2-time-scale-confusion",
      2: "l4g2-time-scale-confusion",
      3: "l4g2-time-scale-confusion",
    },
    correctReasonFa: "تعطیلات با on (on the holiday) و فصل‌ها با in (in spring) به کار می‌روند.",
    fullSentenceEn: "They will visit their cousins on the holiday in spring.",
  },
  {
    id: "v1-l4-g2-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Next year, we will be ___ Korea ___ holiday.",
    promptFa: "تست واقعی درس ۴ (خط ۹۲): ترکیب درست حروف اضافه برای کشور (Korea) و تعطیلات (holiday) کدام است؟",
    cueHighlight: "کشور (Korea) → in | تعطیلات (holiday) → on",
    options: ["in / in", "in / on", "in / at", "at / in"],
    acceptedAnswers: ["in / on"],
    optionErrorMap: {
      0: "l4g2-time-scale-confusion",
      2: "l4g2-time-scale-confusion",
      3: "l4g2-place-prep-confusion",
    },
    correctReasonFa: "برای نام کشور از in (in Korea) و برای تعطیلات از on (on holiday) استفاده می‌کنیم.",
    fullSentenceEn: "Next year, we will be in Korea on holiday.",
  },
];
