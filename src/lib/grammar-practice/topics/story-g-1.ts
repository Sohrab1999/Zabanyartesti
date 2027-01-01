/**
 * ماژول کامل تمرین تطبیقی مبحث [story-g-1] — زمان‌های روایت داستان
 * (Past Simple, Past Continuous & Past Perfect).
 * کتاب‌های داستان کوتاه (hill-intro, hill-elem, hill-inter, hill-adv) — درس ۱.
 * توجه شفاف‌سازی: درسنامهٔ اصلی فاقد متن استاتیک است و بر پایهٔ خلاصهٔ سنتزشده + محتوای تکمیلی ارائه می‌شود.
 */

import type { GrammarPracticeTopic } from "../types";
import { STORY_G_1_REINFORCEMENT_ITEMS, STORY_G_1_TRANSFER_ITEMS } from "./story-g-1-extra-items";
import { STORY_G_1_ITEMS } from "./story-g-1-items";
import { STORY_G_1_ERROR_RULES, STORY_G_1_REMEDIATION } from "./story-g-1-rules";
import { STORY_G_1_SPECIAL_CASE } from "./story-g-1-special-case";

export const STORY_G_1_TOPIC: GrammarPracticeTopic = {
  bookId: "hill-intro",
  lessonId: "story-g-1",
  lessonNumber: 1,
  titleFa: "زمان‌های روایت داستان (گذشتهٔ ساده، استمراری و ماضی بعید)",
  titleEn: "Narrative Tenses: Past Simple, Continuous & Perfect",
  prerequisites: [
    { id: "g9-5-1", labelFa: "گذشتهٔ ساده و افعال بی‌قاعده (مبحث g9-5-1)" },
    { id: "l3-g1", labelFa: "گذشتهٔ استمراری و when / while (مبحث l3-g1)" },
    { id: "g12-3-1", labelFa: "گذشتهٔ کامل had + P.P. (مبحث g12-3-1)" },
  ],
  diagnosticItems: [
    {
      id: "story-g-1-diag-1",
      promptFa: "در جملهٔ While the old man ___ through the park, he found a small key. کدام عمل پس‌زمینه (طولانی) است؟",
      promptEn: "Which action is the longer background scene?",
      options: ["walking through the park (Past Continuous)", "finding a small key (Past Simple)"],
      correctIndex: 0,
      explanationFa: "قدم زدن در پارک عمل در حال ادامه (پس‌زمینه) است و با was walking بیان می‌شود.",
    },
    {
      id: "story-g-1-diag-2",
      promptFa: "در جملهٔ When they arrived at the station, the train had already left. کدام اتفاق اول افتاد؟",
      promptEn: "Which event happened first?",
      options: ["حرکت قطار (had already left)", "رسیدن آن‌ها به ایستگاه (arrived)"],
      correctIndex: 0,
      explanationFa: "گذشتهٔ کامل (had already left) اتفاقی را نشان می‌دهد که پیش از رسیدن آن‌ها تمام شده بود.",
    },
    {
      id: "story-g-1-diag-3",
      promptFa: "کدام زمان معمولاً خط اصلی رویدادهای پشت‌سرهم داستان را جلو می‌برد؟",
      promptEn: "Which tense moves the main sequence of events forward?",
      options: ["Past Simple (V2)", "Past Continuous (was/were + V-ing)", "Past Perfect (had + P.P.)"],
      correctIndex: 0,
      explanationFa: "گذشتهٔ ساده (V2) خط اصلی وقایع داستان را پیش می‌برد.",
    },
  ],
  examples: [
    {
      en: "While the old man was walking through the park, he found a small key.",
      fa: "وقتی پیرمرد داشت در پارک قدم می‌زد، کلید کوچکی پیدا کرد.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ داستان‌ها (پس‌زمینه + رویداد اصلی).",
    },
    {
      en: "When they arrived at the station, the train had already left.",
      fa: "وقتی آن‌ها به ایستگاه رسیدند، قطار قبلاً حرکت کرده بود.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ داستان‌ها (رویداد اصلی + فلاش‌بک).",
    },
    {
      en: "It was raining heavily when Mina reached the bus stop. Suddenly, she realized that she had left her umbrella at home.",
      fa: "وقتی مینا به ایستگاه اتوبوس رسید باران شدید می‌بارید. ناگهان متوجه شد چترش را در خانه جا گذاشته بود.",
      origin: "supplementary",
    },
    {
      en: "After the traveler had rested for an hour, he continued his journey.",
      fa: "پس از اینکه مسافر یک ساعت استراحت کرده بود، به سفرش ادامه داد.",
      origin: "supplementary",
    },
    {
      en: "He opened the door, looked around, and found a small box.",
      fa: "در را باز کرد، به اطراف نگاه کرد و جعبهٔ کوچکی پیدا کرد.",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. نقش فعل را در خط زمان داستان بررسی کنید: (۱) رویداد اصلی پیاپی → Past Simple؛ (۲) پس‌زمینهٔ در حال انجام → Past Continuous؛ (۳) اتفاق قبلی / فلاش‌بک → had + P.P.",
  errorTaxonomy: STORY_G_1_ERROR_RULES,
  specialCase: STORY_G_1_SPECIAL_CASE,
  remediation: STORY_G_1_REMEDIATION,
  items: STORY_G_1_ITEMS,
  transferItems: STORY_G_1_TRANSFER_ITEMS,
  reinforcementItems: STORY_G_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: صحنه‌سازی داستانی و فلاش‌بک",
    instructionsFa:
      "بدون نگاه به درس: (۱) یک جملهٔ داستانی با پس‌زمینه (was/were + V-ing) و رویداد ناگهانی (V2) همراه while/when بنویسید؛ (۲) یک جملهٔ فلاش‌بک با گذشتهٔ کامل (had + P.P.) همراه گذشتهٔ ساده بسازید.",
    prompts: [
      {
        id: "story-g-1-ret-bg",
        labelFa: "۱. پس‌زمینه (Past Continuous) + رویداد اصلی (Past Simple):",
        placeholderEn: "While the old man was walking through the park, he found a small key.",
        requiredCues: [],
        targetTense: "story-g-1-background-interrupted",
      },
      {
        id: "story-g-1-ret-fb",
        labelFa: "۲. فلاش‌بک (had + P.P.) + نقطهٔ اصلی داستان (Past Simple):",
        placeholderEn: "When they arrived at the station, the train had already left.",
        requiredCues: [],
        targetTense: "story-g-1-flashback-perfect",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
