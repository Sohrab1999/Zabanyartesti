/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-5-1] — زمان گذشته ساده (Simple Past Tense).
 * پایه نهم · grade-9 (Prospect 3) · درس ۵ (Media، صفحات ۸۳ و ۸۴ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_5_1_REINFORCEMENT_ITEMS, G9_5_1_TRANSFER_ITEMS } from "./g9-5-1-extra-items";
import { G9_5_1_ITEMS } from "./g9-5-1-items";
import { G9_5_1_ERROR_RULES, G9_5_1_REMEDIATION } from "./g9-5-1-rules";
import { G9_5_1_SPECIAL_CASE } from "./g9-5-1-special-case";

export const G9_5_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-5-1",
  lessonNumber: 5,
  titleFa: "زمان گذشته ساده",
  titleEn: "Simple Past Tense",
  prerequisites: [
    { id: "g9-1-2", labelFa: "صرف was و were از مبحث g9-1-2" },
    { id: "g9-3-1", labelFa: "منطق فعل کمکی do/does در قیاس با did از مبحث g9-3-1" },
  ],
  diagnosticItems: [
    {
      id: "g9-5-1-diag-1",
      promptFa: "در جملهٔ Did he ___ English yesterday? کدام شکل فعل درست است؟",
      promptEn: "Which verb form completes: Did he ___ English yesterday?",
      options: ["speak (شکل ساده)", "spoke (شکل گذشته)"],
      correctIndex: 0,
      explanationFa: "به محض آمدن did، فعل اصلی از شکل گذشته به شکل ساده (V1) برمی‌گردد: Did he speak?",
    },
    {
      id: "g9-5-1-diag-2",
      promptFa: "کدام جمله برای منفی کردن He was at home. درست است؟",
      promptEn: "Which sentence correctly negates: He was at home.?",
      options: ["He wasn't at home.", "He didn't was at home."],
      correctIndex: 0,
      explanationFa: "فعل be مستقل است و برای منفی کردن آن هرگز از did استفاده نمی‌کنیم: He wasn't at home.",
    },
  ],
  examples: [
    { en: "I played / I did not play / Did I play?", fa: "فعل باقاعده در سه حالت مثبت، منفی و سؤالی.", origin: "textbook" },
    { en: "I spoke / I did not speak / Did I speak?", fa: "فعل بی‌قاعده در سه حالت مثبت، منفی و سؤالی.", origin: "textbook" },
    { en: "She met Sarah three weeks ago.", fa: "کار تمام‌شده در زمان مشخص گذشته (ago).", origin: "textbook" },
    { en: "I got up early in the morning, washed my face, ate breakfast, got dressed, and went to school.", fa: "کارهای پشت‌سرهم در گذشته.", origin: "textbook" },
    { en: "Mina lived in Japan for seven years.", fa: "کاری که مدتی در گذشته طول کشیده و تمام شده است.", origin: "textbook" },
    { en: "My father always listened to classical music.", fa: "عادت گذشته که اکنون انجام نمی‌شود.", origin: "textbook" },
    { en: "I was not at home. / Was I? / You were not. / Were you?", fa: "فعل be در گذشته بدون نیاز به فعل کمکی did.", origin: "textbook" },
    { en: "She didn't meet Sarah yesterday.", fa: "مثال تکمیلی منفی‌سازی با didn't + شکل ساده.", origin: "supplementary" },
    { en: "Did Mina live in Japan?", fa: "مثال تکمیلی سؤالی‌سازی فعل اصلی با Did + V1.", origin: "supplementary" },
    { en: "Were they at home last night?", fa: "مثال تکمیلی سؤالی‌سازی فعل be با Were بدون did.", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. بررسی کنید: (۱) اگر فعل کار دارید: مثبت V2، منفی و سؤالی did(n't) + V1؛ (۲) اگر صفت، اسم یا مکان بدون فعل کار دارید: was / were.",
  errorTaxonomy: G9_5_1_ERROR_RULES,
  specialCase: G9_5_1_SPECIAL_CASE,
  remediation: G9_5_1_REMEDIATION,
  items: G9_5_1_ITEMS,
  transferItems: G9_5_1_TRANSFER_ITEMS,
  reinforcementItems: G9_5_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: جمله‌سازی دربارهٔ دیروز",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) یک جملهٔ مثبت با فعل گذشته (مثل met, spoke, went, played) و یک جملهٔ منفی با didn't + V1 بنویسید؛ (۲) یک جمله یا سؤال با was/were دربارهٔ دیروز (بدون did) بسازید.",
    prompts: [
      {
        id: "g9-5-1-ret-action",
        labelFa: "۱. جملهٔ مثبت با فعل گذشته + جملهٔ منفی با didn't + V1:",
        placeholderEn: "She met Sarah yesterday. I didn't play football.",
        requiredCues: [],
        targetTense: "g9-5-1-irregular-negative",
      },
      {
        id: "g9-5-1-ret-be",
        labelFa: "۲. جمله یا سؤال دربارهٔ گذشته با was/were (بدون did):",
        placeholderEn: "I was at home yesterday. Were you tired?",
        requiredCues: [],
        targetTense: "g9-5-1-was-were",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 2, requireSpecialCase: true },
};
