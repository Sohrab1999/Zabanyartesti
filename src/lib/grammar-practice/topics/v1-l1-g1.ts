/**
 * بستهٔ کامل مبحث [l1-g1] پایه دهم Vision 1:
 * «آینده ساده — will / be going to و استثنای جدول زمانی رسمی (Simple Future Tense)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۷۷–۱۲۰) و ۱۶ تست اختصاصی درس ۱ (بدون تغییر فایل‌های منبع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L1_G1_REINFORCEMENT_ITEMS, V1_L1_G1_TRANSFER_ITEMS } from "./v1-l1-g1-extra-items";
import { V1_L1_G1_ITEMS } from "./v1-l1-g1-items";
import { V1_L1_G1_ERROR_RULES, V1_L1_G1_REMEDIATION } from "./v1-l1-g1-rules";
import { V1_L1_G1_SPECIAL_CASES } from "./v1-l1-g1-special-cases";

export const V1_L1_G1_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l1-g1",
  lessonNumber: 1,
  titleFa: "زمان آینده ساده (will / be going to)",
  titleEn: "Simple Future Tense — will / be going to",
  prerequisites: [
    { id: "r1", labelFa: "مرور حال ساده و صرف am / is / are (پایه دهم، درس ۰)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این ۳ گام را بررسی کنید: (۱) آیا ساعت رسمی حرکت پرواز/قطار/فیلم است (حال ساده)؟ (۲) آیا برنامهٔ ازپیش‌تعیین‌شده یا شاهد عینی است (am/is/are + going to + V1)؟ (۳) آیا تصمیم لحظه‌ای یا حدس شخصی است (will + V1)؟ سپس شکل سادهٔ فعل را بررسی کنید.",
  diagnosticItems: [
    {
      id: "v1-l1-g1-diag-1",
      promptFa: "در گفت‌وگوی «نامه را پست کردی؟ — اوه، کاملاً یادم رفت! الان انجامش می‌دهم»، کدام ساختار درست است؟",
      promptEn: "A: Did you mail that letter? B: Sorry, I completely forgot. I ___ do it soon.",
      options: [
        "will (تصمیم لحظه‌ای در پی فراموشی)",
        "am going to (برنامهٔ از پیش تعیین‌شده)",
        "حال ساده (جدول زمانی رسمی)",
      ],
      correctIndex: 0,
      explanationFa:
        "کلیدواژهٔ I completely forgot نشان می‌دهد گوینده تازه یادش افتاده و همین لحظه تصمیم گرفته؛ بنابراین will دقیق است.",
    },
    {
      id: "v1-l1-g1-diag-2",
      promptFa: "در جملهٔ زیر، با وجود قید tomorrow کدام زمان برای ساعت رسمی پرواز دقیق‌تر است؟",
      promptEn: "My flight ___ (leave) at 9:30 tomorrow.",
      options: [
        "حال ساده (leaves) — استثنای جدول زمانی رسمی",
        "آینده با will (will leave)",
        "آینده با be going to (is going to leave)",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق نکتهٔ ویژهٔ کتاب، برای ساعت رسمی پرواز، قطار و فیلم سینما حتی در حضور tomorrow از زمان حال ساده (leaves) استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "He'll visit his grandparents tomorrow.",
      fa: "او فردا از پدربزرگ و مادربزرگش دیدن خواهد کرد.",
      origin: "textbook",
    },
    {
      en: "My parents are going to buy a big house in Yazd next month.",
      fa: "والدینم قصد دارند ماه آینده در یزد خانهٔ بزرگی بخرند.",
      origin: "textbook",
    },
    {
      en: "There are a lot of dark clouds in the sky! It is going to rain.",
      fa: "ابرهای تیرهٔ زیادی در آسمان است! قرار است باران ببارد.",
      origin: "textbook",
      noteFa: "پیش‌بینی بر پایهٔ شاهد عینی و دیداری (ابرهای تیره) ← be going to.",
    },
    {
      en: "A: Did you mail that letter? B: Sorry, I completely forgot. I will do it soon.",
      fa: "الف: آن نامه را پست کردی؟ ب: متأسفانه کاملاً فراموش کردم. به‌زودی انجامش می‌دهم.",
      origin: "textbook",
      noteFa: "تصمیم لحظه‌ای همراه کلیدواژهٔ I completely forgot ← will.",
    },
    {
      en: "My flight leaves at 9:30 tomorrow.",
      fa: "پرواز من فردا ساعت ۹:۳۰ حرکت می‌کند.",
      origin: "textbook",
      noteFa: "استثنای جدول زمانی رسمی (پرواز، قطار، سینما) ← حال ساده حتی با tomorrow.",
    },
    {
      en: "I think our team will win the match.",
      fa: "فکر می‌کنم تیم ما مسابقه را خواهد برد.",
      origin: "supplementary",
    },
    {
      en: "Look at the icy road! That car is going to slip.",
      fa: "به جادهٔ یخ‌زده نگاه کن! آن ماشین الان سر می‌خورد.",
      origin: "supplementary",
    },
    {
      en: "The train leaves at 7:00 tomorrow morning.",
      fa: "قطار فردا صبح ساعت ۷:۰۰ حرکت می‌کند.",
      origin: "supplementary",
    },
  ],
  errorTaxonomy: V1_L1_G1_ERROR_RULES,
  specialCases: V1_L1_G1_SPECIAL_CASES,
  remediation: V1_L1_G1_REMEDIATION,
  items: V1_L1_G1_ITEMS,
  transferItems: V1_L1_G1_TRANSFER_ITEMS,
  reinforcementItems: V1_L1_G1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: ۳ جمله دربارهٔ هفتهٔ آینده",
    instructionsFa:
      "۳ جملهٔ تازه دربارهٔ هفتهٔ آینده بنویسید: (۱) یک تصمیم لحظه‌ای یا حدس با will، (۲) یک برنامهٔ قطعی با be going to، و (۳) یک ساعت رسمی حرکت قطار، پرواز، فیلم یا کلاس با حال ساده.",
    prompts: [
      {
        id: "l1g1-ret-will",
        labelFa: "جملهٔ ۱ — تصمیم لحظه‌ای یا حدس شخصی (will / 'll / won't + V1):",
        placeholderEn: "Maybe I will visit my cousin next week.",
        requiredCues: ["maybe", "i think", "tomorrow", "next week", "soon", "probably"],
        targetTense: "future-will",
      },
      {
        id: "l1g1-ret-going-to",
        labelFa: "جملهٔ ۲ — برنامهٔ قطعی ازپیش‌تعیین‌شده (am/is/are + going to + V1):",
        placeholderEn: "We are going to buy new books next week.",
        requiredCues: ["next week", "tomorrow", "tonight", "next friday", "this weekend"],
        targetTense: "future-going-to",
      },
      {
        id: "l1g1-ret-timetable",
        labelFa: "جملهٔ ۳ — ساعت رسمی قطار، پرواز، فیلم یا کلاس (زمان حال ساده):",
        placeholderEn: "My English class starts at 8:00 tomorrow morning.",
        requiredCues: ["tomorrow", "tonight", "next week", "at"],
        targetTense: "future-timetable",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 2,
    requireSpecialCase: true,
  },
};
