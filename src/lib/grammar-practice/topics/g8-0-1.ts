/**
 * ماژول کامل تمرین تطبیقی مبحث `[g8-0-1]` — ضمائم: اعداد، رنگ‌ها، روزها و ماه‌ها.
 * پایه هشتم · `grade-8` (Prospect 2 — جزوهٔ دکتر حسن لطفی) · درس ۰ (صفحات ۹۵ تا ۹۷).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_0_1_REINFORCEMENT_ITEMS, G8_0_1_TRANSFER_ITEMS } from "./g8-0-1-extra-items";
import { G8_0_1_ITEMS } from "./g8-0-1-items";
import { G8_0_1_ERROR_RULES, G8_0_1_REMEDIATION } from "./g8-0-1-rules";
import { G8_0_1_SPECIAL_CASE } from "./g8-0-1-special-case";

export const G8_0_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-0-1",
  lessonNumber: 0,
  titleFa: "ضمائم — اعداد، رنگ‌ها، روزها و ماه‌ها",
  titleEn: "Appendix Review: Numbers, Colors, Days & Months",
  prerequisites: [
    { id: "g7-0-2", labelFa: "شناخت حروف ترکیبی (ch, sh, th, ph, wh) از مبحث g7-0-2" },
    { id: "g7-3-1", labelFa: "اعداد اصلی ۱ تا ۱۰۰ از مبحث g7-3-1" },
    { id: "g7-3-3", labelFa: "روزهای هفته، ماه‌ها و on/in از مبحث g7-3-3" },
    { id: "g7-5-3", labelFa: "نام رنگ‌ها پیش از اسم از مبحث g7-5-3" },
  ],
  diagnosticItems: [
    {
      id: "g8-0-1-diag-1",
      promptFa: "کدام عبارت از نظر حروف بزرگ و حرف اضافهٔ روز هفته درست است؟",
      promptEn: "Choose the correct preposition and capitalization:",
      options: ["on Monday", "in Monday"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ صفحهٔ ۹۶، نام روزهای هفته همیشه با حرف بزرگ و همراه با حرف اضافهٔ on می‌آید.",
    },
    {
      id: "g8-0-1-diag-2",
      promptFa: "در تقویم بین‌المللی کتاب (ص ۹۶)، کدام دو روز «weekend» محسوب می‌شوند؟",
      promptEn: "Which two days are weekends in English?",
      options: ["Saturday and Sunday", "Thursday and Friday"],
      correctIndex: 0,
      explanationFa: "در متن انگلیسی کتاب، دوشنبه تا جمعه weekdays و دو روز Saturday و Sunday آخر هفته (weekends) هستند.",
    },
  ],
  examples: [
    {
      en: "forty / ninety / one hundred / Teacher - chair / Mechanic - technology / When - who",
      fa: "واژه‌های جدول‌های منبع (صفحهٔ ۹۵): اعداد ۴۰ و ۹۰ و ۱۰۰ و دو صدای ch و wh.",
      origin: "textbook",
      noteFa: "در مبحث g8-0-1 کتاب فقط جدول‌های واژگانی آمده‌اند و مثال جمله‌ای ندارد.",
    },
    {
      en: "I go to school on Monday.",
      fa: "من دوشنبه به مدرسه می‌روم. (مثال جمله‌ای تکمیلی: on + حرف بزرگ روز)",
      origin: "supplementary",
    },
    {
      en: "We stay home on weekends.",
      fa: "ما آخر هفته‌ها (شنبه و یکشنبه) در خانه می‌مانیم. (مثال تکمیلی: تقویم بین‌المللی)",
      origin: "supplementary",
    },
    {
      en: "My birthday is in March. / She has a purple bag.",
      fa: "تولد من در ماه مارس است. / او یک کیف بنفش دارد. (مثال تکمیلی: ماه و رنگ)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. سه نکتهٔ صفحات ۹۵ تا ۹۷ را بررسی کنید: (۱) املای صحیح عدد ۴۰ بدون u یعنی forty؛ (۲) حرف بزرگ در ابتدای روز هفته و ماه میلادی؛ (۳) حرف اضافهٔ on پیش از روزهای هفته.",
  errorTaxonomy: G8_0_1_ERROR_RULES,
  specialCase: G8_0_1_SPECIAL_CASE,
  remediation: G8_0_1_REMEDIATION,
  items: G8_0_1_ITEMS,
  transferItems: G8_0_1_TRANSFER_ITEMS,
  reinforcementItems: G8_0_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: برنامهٔ یک روز کاری هفته و یک روز آخر هفته",
    instructionsFa:
      "بدون نگاه به صفحات ۹۵ تا ۹۷ کتاب، دو جملهٔ کوتاه تازه بنویسید: (۱) برنامهٔ یک روز کاری هفته (Monday تا Friday) با حرف اضافهٔ on و حرف بزرگ؛ (۲) برنامهٔ آخر هفتهٔ بین‌المللی با on weekends یا on Saturday / on Sunday.",
    prompts: [
      {
        id: "g8-0-1-ret-weekday",
        labelFa: "۱. جمله دربارهٔ برنامهٔ یک روز کاری هفته (Monday تا Friday) با on:",
        placeholderEn: "I go to school on Monday.",
        requiredCues: [],
        targetTense: "g8-0-1-weekday-sentence",
      },
      {
        id: "g8-0-1-ret-weekend",
        labelFa: "۲. جمله دربارهٔ برنامهٔ آخر هفته (on weekends یا on Saturday / on Sunday):",
        placeholderEn: "We stay home on weekends.",
        requiredCues: [],
        targetTense: "g8-0-1-weekend-sentence",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
