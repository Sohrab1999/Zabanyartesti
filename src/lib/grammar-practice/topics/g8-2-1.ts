/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-2-1] — زمان حال ساده (Simple Present Tense).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۲ (صفحهٔ ۲۴).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_2_1_REINFORCEMENT_ITEMS, G8_2_1_TRANSFER_ITEMS } from "./g8-2-1-extra-items";
import { G8_2_1_ITEMS } from "./g8-2-1-items";
import { G8_2_1_ERROR_RULES, G8_2_1_REMEDIATION } from "./g8-2-1-rules";
import { G8_2_1_SPECIAL_CASE } from "./g8-2-1-special-case";

export const G8_2_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-2-1",
  lessonNumber: 2,
  titleFa: "زمان حال ساده",
  titleEn: "Simple Present Tense",
  prerequisites: [
    { id: "g7-5-2", labelFa: "ساختار جملهٔ حال ساده و پسوند -s/-es سوم شخص مفرد از مبحث g7-5-2" },
    { id: "g8-1-1", labelFa: "تطابق فاعل و فعل در جملات پایه از مبحث g8-1-1" },
  ],
  diagnosticItems: [
    {
      id: "g8-2-1-diag-1",
      promptFa: "جملهٔ «Birds fly.» کدام کاربرد زمان حال ساده را نشان می‌دهد؟",
      promptEn: "What does 'Birds fly.' express?",
      options: ["حقیقت طبیعی (general statement of fact)", "عادت روزانهٔ شخصی"],
      correctIndex: 0,
      explanationFa: "طبق صفحهٔ ۲۴ کتاب، پرواز پرنده‌ها یک حقیقت طبیعی و عمومی (کاربرد ب) است.",
    },
    {
      id: "g8-2-1-diag-2",
      promptFa: "در جملهٔ «Ali ___ a shower every day.» کدام شکل فعل درست است و چرا؟",
      promptEn: "Choose the correct verb form:",
      options: ["takes (فاعل مفرد سوم شخص است)", "take (برای اسم‌ها پسوند ندارد)"],
      correctIndex: 0,
      explanationFa: "چون Ali سوم شخص مفرد است و جمله عادت روزانه (every day) را بیان می‌کند، فعل به شکل takes می‌آید.",
    },
  ],
  examples: [
    {
      en: "Ali takes a shower every day.",
      fa: "علی هر روز دوش می‌گیرد. (فعالیت معمول و عادت روزانه — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "I usually read the newspaper in the morning.",
      fa: "من معمولاً در صبح روزنامه می‌خونم. (عادت روزانه با قید usually پیش از فعل — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "Babies cry.",
      fa: "بچه‌ها گریه می‌کنند. (حقیقت طبیعی با فاعل جمع — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "Birds fly.",
      fa: "پرنده‌ها پرواز می‌کنند. (حقیقت طبیعی با فاعل جمع — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "The sun rises in the east. / Cats drink milk.",
      fa: "خورشید از شرق طلوع می‌کند. / گربه‌ها شیر می‌نوشند. (مثال تکمیلی مفرد در برابر جمع)",
      origin: "supplementary",
    },
    {
      en: "Sara usually studies in the evening.",
      fa: "سارا معمولاً عصرها درس می‌خواند. (مثال تکمیلی: جایگاه usually و تبدیل y به ies)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. سه نکتهٔ صفحهٔ ۲۴ را بررسی کنید: (۱) مفرد یا جمع بودن فاعل برای افزودن یا حذف -s/-ies؛ (۲) پرهیز از حال استمراری برای عادات روزانه (every day / usually)؛ (۳) قرار گرفتن usually پیش از فعل اصلی.",
  errorTaxonomy: G8_2_1_ERROR_RULES,
  specialCase: G8_2_1_SPECIAL_CASE,
  remediation: G8_2_1_REMEDIATION,
  items: G8_2_1_ITEMS,
  transferItems: G8_2_1_TRANSFER_ITEMS,
  reinforcementItems: G8_2_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: عادت روزانهٔ خود (با usually) و عادت یک دوست (سوم شخص مفرد)",
    instructionsFa:
      "بدون نگاه به صفحهٔ ۲۴ کتاب، دو جملهٔ حال ساده بنویسید: (۱) یک عادت روزانهٔ خود با ساختار I usually و فعل ساده؛ (۲) یک عادت روزانه دربارهٔ دوست یا یک شخص (مانند My friend / Ali / Sara) با فعل -s/-es/-ies دار و نشانهٔ تکرار مانند every day.",
    prompts: [
      {
        id: "g8-2-1-ret-self",
        labelFa: "۱. جملهٔ عادت روزانهٔ خود با I usually پیش از فعل ساده:",
        placeholderEn: "I usually read books in the morning.",
        requiredCues: [],
        targetTense: "g8-2-1-self-habit-usually",
      },
      {
        id: "g8-2-1-ret-friend",
        labelFa: "۲. جملهٔ عادت روزانه دربارهٔ یک دوست یا نام مفرد با every day / usually:",
        placeholderEn: "My friend studies English every day.",
        requiredCues: [],
        targetTense: "g8-2-1-third-person-habit",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
