/**
 * ماژول کامل تمرین تطبیقی مبحث [colloc-g-2] — ساختارهای صفت + اسم و قید + صفت
 * (Adjective + Noun & Adverb + Adjective Collocations).
 * کتاب ۱۰۰۰ کالوکیشن کاربردی (collocations) — درس ۲.
 * توجه شفاف‌سازی: درسنامهٔ اصلی فاقد متن استاتیک است و بر پایهٔ خلاصهٔ سنتزشده + محتوای تکمیلی ارائه می‌شود.
 */

import type { GrammarPracticeTopic } from "../types";
import { COLLOC_G_2_REINFORCEMENT_ITEMS, COLLOC_G_2_TRANSFER_ITEMS } from "./colloc-g-2-extra-items";
import { COLLOC_G_2_ITEMS } from "./colloc-g-2-items";
import { COLLOC_G_2_ERROR_RULES, COLLOC_G_2_REMEDIATION } from "./colloc-g-2-rules";
import { COLLOC_G_2_SPECIAL_CASE } from "./colloc-g-2-special-case";

export const COLLOC_G_2_TOPIC: GrammarPracticeTopic = {
  bookId: "collocations",
  lessonId: "colloc-g-2",
  lessonNumber: 2,
  titleFa: "ساختارهای صفت + اسم و قید + صفت در بیان طبیعی",
  titleEn: "Adjective + Noun & Adverb + Adjective Collocations",
  prerequisites: [
    { id: "colloc-g-1", labelFa: "آشنایی با مفهوم هم‌نشینی ثابت (Chunk) در مبحث افعال پایه‌ای" },
    { id: "v1-l1-g2", labelFa: "تشخیص نقش صفت پیش از اسم و قید تشدیدکننده پیش از صفت" },
  ],
  diagnosticItems: [
    {
      id: "colloc-g-2-diag-1",
      promptFa: "کدام ترکیب برای «باران شدید» طبیعی‌تر و استاندارد است؟",
      promptEn: "Choose the natural collocation for severe rain:",
      options: ["heavy rain", "strong rain"],
      correctIndex: 0,
      explanationFa: "در انگلیسی باران شدید با صفت ثابت heavy rain بیان می‌شود، نه strong rain.",
    },
    {
      id: "colloc-g-2-diag-2",
      promptFa: "جای خالی را با قید تشدیدکنندهٔ درست پر کنید: It is ___ unlikely that the flight will be canceled.",
      promptEn: "Which adverb goes with unlikely?",
      options: ["highly", "strongly", "heavily"],
      correctIndex: 0,
      explanationFa: "برای صفات احتمال مانند unlikely از قید تشدیدکنندهٔ highly استفاده می‌کنیم.",
    },
    {
      id: "colloc-g-2-diag-3",
      promptFa: "در جملهٔ We were caught in ___ traffic. کدام صفت درست است؟",
      promptEn: "Which adjective goes with traffic?",
      options: ["heavy", "big", "strong"],
      correctIndex: 0,
      explanationFa: "ترکیب استاندارد برای ترافیک سنگین heavy traffic است.",
    },
  ],
  examples: [
    {
      en: "We were caught in heavy traffic on our way to the airport.",
      fa: "در راه فرودگاه در ترافیک سنگین گیر افتادیم.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ کتاب کالوکیشن‌ها (heavy traffic).",
    },
    {
      en: "It is highly unlikely that the flight will be canceled.",
      fa: "بسیار بعید است که پرواز لغو شود.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ کتاب کالوکیشن‌ها (highly unlikely).",
    },
    {
      en: "They stayed indoors because of the heavy rain.",
      fa: "آن‌ها به‌خاطر باران شدید در خانه ماندند (تکمیلی: heavy rain).",
      origin: "supplementary",
    },
    {
      en: "Parents are deeply concerned about their children's screen time.",
      fa: "والدین به‌شدت نگران زمان استفادهٔ فرزندانشان از صفحه‌نمایش هستند (تکمیلی: deeply concerned).",
      origin: "supplementary",
    },
    {
      en: "Smoking is strictly forbidden inside the building.",
      fa: "کشیدن سیگار داخل ساختمان اکیداً ممنوع است (تکمیلی: strictly forbidden).",
      origin: "supplementary",
    },
    {
      en: "They walked through the bitter cold without warm coats.",
      fa: "آن‌ها بدون پالتوهای گرم در سرمای سوزان قدم زدند (تکمیلی: bitter cold).",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. دو بررسی انجام دهید: (۱) کلمهٔ بعدی اسم است (صفت ثابت مثل heavy/bitter) یا صفت (قید -ly مثل deeply/highly/strictly)؟ (۲) آیا از ترجمهٔ لفظی فارسی پرهیز کرده‌اید؟",
  errorTaxonomy: COLLOC_G_2_ERROR_RULES,
  specialCase: COLLOC_G_2_SPECIAL_CASE,
  remediation: COLLOC_G_2_REMEDIATION,
  items: COLLOC_G_2_ITEMS,
  transferItems: COLLOC_G_2_TRANSFER_ITEMS,
  reinforcementItems: COLLOC_G_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: صفت + اسم و قید + صفت",
    instructionsFa:
      "بدون نگاه به درس: (۱) یک جملهٔ کامل با ترکیب صفت قوی + اسم بنویسید (مثل heavy rain / heavy traffic / bitter cold / strong wind)؛ (۲) یک جملهٔ کامل با قید تشدیدکننده + صفت بسازید (مثل deeply concerned / highly unlikely / strictly forbidden).",
    prompts: [
      {
        id: "colloc-g-2-ret-an",
        labelFa: "۱. کالوکیشن صفت + اسم (مثل heavy traffic / heavy rain / bitter cold / strong wind):",
        placeholderEn: "We were caught in heavy traffic on our way home.",
        requiredCues: [],
        targetTense: "colloc-g-2-adj-noun",
      },
      {
        id: "colloc-g-2-ret-aa",
        labelFa: "۲. کالوکیشن قید + صفت (مثل deeply concerned / highly unlikely / strictly forbidden):",
        placeholderEn: "It is highly unlikely that smoking is allowed; it is strictly forbidden.",
        requiredCues: [],
        targetTense: "colloc-g-2-adv-adj",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
