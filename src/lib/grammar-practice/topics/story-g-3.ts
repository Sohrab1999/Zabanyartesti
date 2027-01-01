/**
 * ماژول کامل تمرین تطبیقی مبحث [story-g-3] — جمله‌واره‌های موصولی و ربط‌دهنده‌های داستان
 * (Relative Clauses & Story Connectors).
 * کتاب‌های داستان کوتاه (hill-intro, hill-elem, hill-inter, hill-adv) — درس ۳ (ایستگاه پایانی داستان‌ها).
 * توجه شفاف‌سازی: درسنامهٔ اصلی فاقد متن استاتیک است و بر پایهٔ خلاصهٔ سنتزشده + محتوای تکمیلی ارائه می‌شود.
 */

import type { GrammarPracticeTopic } from "../types";
import { STORY_G_3_REINFORCEMENT_ITEMS, STORY_G_3_TRANSFER_ITEMS } from "./story-g-3-extra-items";
import { STORY_G_3_ITEMS } from "./story-g-3-items";
import { STORY_G_3_ERROR_RULES, STORY_G_3_REMEDIATION } from "./story-g-3-rules";
import { STORY_G_3_SPECIAL_CASE } from "./story-g-3-special-case";

export const STORY_G_3_TOPIC: GrammarPracticeTopic = {
  bookId: "hill-intro",
  lessonId: "story-g-3",
  lessonNumber: 3,
  titleFa: "جمله‌واره‌های موصولی (who, which, that) و ربط‌دهنده‌های داستان",
  titleEn: "Relative Clauses & Story Connectors",
  prerequisites: [
    { id: "story-g-1", labelFa: "زمان‌های روایت داستان (مبحث story-g-1)" },
    { id: "story-g-2", labelFa: "نقل‌قول در دیالوگ‌های داستانی (مبحث story-g-2)" },
    { id: "g12-2-1", labelFa: "ضمایر موصولی (مبحث g12-2-1)" },
  ],
  diagnosticItems: [
    {
      id: "story-g-3-diag-1",
      promptFa: "در جملهٔ The shopkeeper ___ sold him the coat smiled politely. کدام ضمیر درست است؟",
      promptEn: "Choose the correct relative pronoun for a person:",
      options: ["who", "which", "where"],
      correctIndex: 0,
      explanationFa: "برای معرفی شخصیت داستان (انسان) از who یا that استفاده می‌شود.",
    },
    {
      id: "story-g-3-diag-2",
      promptFa: "کدام جمله برای پیوند دو جملهٔ داستانی بدون تکرار ضمیر درست است؟",
      promptEn: "Which sentence correctly avoids a repeated pronoun?",
      options: [
        "The coat which he bought was warm.",
        "The coat which he bought it was warm.",
      ],
      correctIndex: 0,
      explanationFa: "خودِ which جای ضمیر it را می‌گیرد و نباید it را در جمله تکرار کرد.",
    },
    {
      id: "story-g-3-diag-3",
      promptFa: "کلمهٔ Suddenly, در ابتدای جملهٔ داستانی چه نقشی دارد و چه نشانه‌ای پس از آن می‌آید؟",
      promptEn: "What comes right after Suddenly at the start of a story sentence?",
      options: ["اتفاق ناگهانی را نشان می‌دهد و کاما می‌گیرد", "پایان داستان است و علامت سؤال می‌گیرد"],
      correctIndex: 0,
      explanationFa: "ربط‌دهندهٔ Suddenly, برای اتفاق ناگهانی میانهٔ داستان به کار می‌رود و بلافاصله بعدش کاما می‌آید.",
    },
  ],
  examples: [
    {
      en: "The shopkeeper who sold him the coat smiled politely.",
      fa: "مغازه‌داری که کت را به او فروخت با ادب لبخند زد.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ داستان‌ها (ضمیر موصولی who برای شخصیت داستان).",
    },
    {
      en: "Suddenly, the door opened and a stranger stepped inside.",
      fa: "ناگهان در باز شد و غریبه‌ای به داخل قدم گذاشت.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ داستان‌ها (ربط‌دهندهٔ داستانی Suddenly,).",
    },
    {
      en: "He showed me the small key which he had found in the park.",
      fa: "کلید کوچکی را که در پارک پیدا کرده بود به من نشان داد (تکمیلی: which برای شیء).",
      origin: "supplementary",
    },
    {
      en: "This is the quiet cafe where the two friends met every evening.",
      fa: "این همان کافهٔ آرامی است که دو دوست هر عصر در آن ملاقات می‌کردند (تکمیلی: where برای مکان).",
      origin: "supplementary",
    },
    {
      en: "First, he knocked on the door. Suddenly, the lights went out. Finally, an old man opened the door.",
      fa: "اول در زد. ناگهان چراغ‌ها خاموش شدند. سرانجام پیرمردی در را باز کرد (تکمیلی: توالی ربط‌دهنده‌ها).",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. دو مورد را بررسی کنید: (۱) انسان → who/that، شیء یا مکانِ فاعل → which/that، مکانِ وقوع عمل → where؛ (۲) در ربط‌دهندهٔ ابتدای جمله کاما بگذارید و هم‌ترازی با جریان داستان را چک کنید.",
  errorTaxonomy: STORY_G_3_ERROR_RULES,
  specialCase: STORY_G_3_SPECIAL_CASE,
  remediation: STORY_G_3_REMEDIATION,
  items: STORY_G_3_ITEMS,
  transferItems: STORY_G_3_TRANSFER_ITEMS,
  reinforcementItems: STORY_G_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: پیوند موصولی و ربط‌دهندهٔ داستانی",
    instructionsFa:
      "بدون نگاه به درس: (۱) یک جملهٔ داستانی با who / which / that / where بدون ضمیر تکراری بسازید؛ (۲) یک جملهٔ داستانی با ربط‌دهندهٔ روایی (First, / Then, / Suddenly, / Finally,) همراه کاما بنویسید.",
    prompts: [
      {
        id: "story-g-3-ret-rel",
        labelFa: "۱. جملهٔ دارای ضمیر موصولی (who / which / that / where):",
        placeholderEn: "The shopkeeper who sold him the coat smiled politely.",
        requiredCues: [],
        targetTense: "story-g-3-relative-clause",
      },
      {
        id: "story-g-3-ret-conn",
        labelFa: "۲. جمله با ربط‌دهندهٔ داستانی در ابتدا همراه کاما:",
        placeholderEn: "Suddenly, the door opened and a stranger stepped inside.",
        requiredCues: [],
        targetTense: "story-g-3-story-connector",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
