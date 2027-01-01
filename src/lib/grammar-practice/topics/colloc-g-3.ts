/**
 * ماژول کامل تمرین تطبیقی مبحث [colloc-g-3] — حروف اضافهٔ وابسته در کالوکیشن‌ها
 * (Prepositional Collocations: Noun/Adj/Verb + Preposition).
 * کتاب ۱۰۰۰ کالوکیشن کاربردی (collocations) — درس ۳.
 * توجه شفاف‌سازی: درسنامهٔ اصلی فاقد متن استاتیک است و بخش Noun + Preposition به‌صورت تکمیلی پوشش داده می‌شود.
 */

import type { GrammarPracticeTopic } from "../types";
import { COLLOC_G_3_REINFORCEMENT_ITEMS, COLLOC_G_3_TRANSFER_ITEMS } from "./colloc-g-3-extra-items";
import { COLLOC_G_3_ITEMS } from "./colloc-g-3-items";
import { COLLOC_G_3_ERROR_RULES, COLLOC_G_3_REMEDIATION } from "./colloc-g-3-rules";
import { COLLOC_G_3_SPECIAL_CASE } from "./colloc-g-3-special-case";

export const COLLOC_G_3_TOPIC: GrammarPracticeTopic = {
  bookId: "collocations",
  lessonId: "colloc-g-3",
  lessonNumber: 3,
  titleFa: "حروف اضافهٔ وابسته در کالوکیشن‌های کاربردی",
  titleEn: "Prepositional Collocations (Noun/Adj/Verb + Preposition)",
  prerequisites: [
    { id: "colloc-g-2", labelFa: "آشنایی با مفهوم بستهٔ هم‌نشینی ثابت (Chunk) در درس‌های پیشین کالوکیشن" },
    { id: "g11-2-2", labelFa: "آشنایی هم‌افزا با حروف اضافهٔ جدانشدنی و اسم مصدر پس از حرف اضافه (g11-2-2 / g11-2-3)" },
  ],
  diagnosticItems: [
    {
      id: "colloc-g-3-diag-1",
      promptFa: "جای خالی را با حرف اضافهٔ درست پر کنید: Success depends ___ daily practice.",
      promptEn: "Which preposition goes with depend?",
      options: ["on", "to", "of"],
      correctIndex: 0,
      explanationFa: "فعل depend همیشه با حرف اضافهٔ ثابت on می‌آید: depend on.",
    },
    {
      id: "colloc-g-3-diag-2",
      promptFa: "کدام گزینه درست است؟ He is interested ___ ___ new idioms.",
      promptEn: "Choose the correct preposition and verb form:",
      options: ["in learning", "in to learn", "to learning"],
      correctIndex: 0,
      explanationFa: "interested با in می‌آید و پس از حرف اضافه فعل باید V-ing (learning) باشد.",
    },
    {
      id: "colloc-g-3-diag-3",
      promptFa: "در جملهٔ Her parents are very proud ___ her. کدام حرف اضافه درست است؟",
      promptEn: "Which preposition goes with proud?",
      options: ["of", "for", "about"],
      correctIndex: 0,
      explanationFa: "صفت proud با حرف اضافهٔ ثابت of می‌آید: proud of her.",
    },
  ],
  examples: [
    {
      en: "Success depends on daily practice.",
      fa: "موفقیت به تمرین روزانه بستگی دارد.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از جدول سنتزشدهٔ کتاب کالوکیشن‌ها (depend on).",
    },
    {
      en: "Her parents are very proud of her.",
      fa: "والدینش بسیار به او افتخار می‌کنند.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از جدول سنتزشدهٔ کتاب کالوکیشن‌ها (proud of).",
    },
    {
      en: "He is interested in learning new idioms.",
      fa: "او به یادگیری اصطلاحات جدید علاقه‌مند است.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از جدول سنتزشدهٔ کتاب کالوکیشن‌ها (interested in + V-ing).",
    },
    {
      en: "Your health depends on eating a balanced diet.",
      fa: "سلامتی تو به خوردنِ یک رژیم غذایی متعادل بستگی دارد (تکمیلی: depend on + V-ing).",
      origin: "supplementary",
    },
    {
      en: "She is proud of winning the first prize.",
      fa: "او به بردنِ جایزهٔ اول افتخار می‌کند (تکمیلی: proud of + V-ing).",
      origin: "supplementary",
    },
    {
      en: "Scientists are searching for a solution to air pollution.",
      fa: "دانشمندان به دنبال راه‌حلی برای آلودگی هوا هستند (تکمیلی: Noun + Preposition).",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. دو بررسی انجام دهید: (۱) حرف اضافهٔ ثابت عبارت چیست (depend on / proud of / interested in / solution to)؟ (۲) آیا بعد از حرف اضافه اسم، ضمیر مفعولی یا فعل با -ing آورده‌اید؟",
  errorTaxonomy: COLLOC_G_3_ERROR_RULES,
  specialCase: COLLOC_G_3_SPECIAL_CASE,
  remediation: COLLOC_G_3_REMEDIATION,
  items: COLLOC_G_3_ITEMS,
  transferItems: COLLOC_G_3_TRANSFER_ITEMS,
  reinforcementItems: COLLOC_G_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: حروف اضافهٔ ثابت و V-ing",
    instructionsFa:
      "بدون نگاه به درس: (۱) یک جملهٔ کامل با فعل یا صفت + حرف اضافهٔ ثابت بنویسید (depend on / proud of / interested in)؛ (۲) یک جمله با ترکیب اسم + حرف اضافه (مثل solution to / access to / emphasis on) و یک ساختار حرف اضافه + V-ing بسازید.",
    prompts: [
      {
        id: "colloc-g-3-ret-va",
        labelFa: "۱. ترکیب فعل/صفت + حرف اضافهٔ ثابت (مثل depend on / proud of / interested in):",
        placeholderEn: "Success depends on daily practice and her parents are proud of her.",
        requiredCues: [],
        targetTense: "colloc-g-3-verb-adj-prep",
      },
      {
        id: "colloc-g-3-ret-ng",
        labelFa: "۲. ترکیب اسم + حرف اضافه (solution to / access to / emphasis on) و حرف اضافه + V-ing:",
        placeholderEn: "He is interested in learning how to find a solution to air pollution.",
        requiredCues: [],
        targetTense: "colloc-g-3-noun-prep-gerund",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
