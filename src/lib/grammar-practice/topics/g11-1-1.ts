/**
 * بستهٔ کامل مبحث [g11-1-1] پایه یازدهم Vision 2 (نخستین مبحث پایه یازدهم: ۱ / ۹):
 * «اسامی قابل شمارش و غیر قابل شمارش (Countable & Uncountable Nouns)»
 * برگرفته از src/data/grade-11/grammar.ts (خطوط ۲۹–۱۴۰) و ۵ تست واقعی منبع (بدون تغییر منابع).
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_1_1_REINFORCEMENT_ITEMS, G11_1_1_TRANSFER_ITEMS } from "./g11-1-1-extra-items";
import { G11_1_1_ITEMS } from "./g11-1-1-items";
import { G11_1_1_ERROR_RULES, G11_1_1_REMEDIATION } from "./g11-1-1-rules";
import { G11_1_1_SPECIAL_CASES } from "./g11-1-1-special-case";

export const G11_1_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-1-1",
  lessonNumber: 1,
  titleFa: "اسامی قابل شمارش و غیر قابل شمارش",
  titleEn: "Countable & Uncountable Nouns",
  prerequisites: [
    { id: "l1-g2", labelFa: "انواع اسم، جمع بستن و معرف‌ها (درس ۱ پایه دهم)" },
    { id: "g9-1-4", labelFa: "کاربرد There is برای اسامی غیرقابل‌شمارش (پایه نهم)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این ۲ پرسش کلیدی را بررسی کنید: (۱) آیا اسم قابل‌شمارش است یا غیرقابل‌شمارش (به تلهٔ فارسی و ۶ اسم -sدار ص ۲۴ دقت کن)؟ (۲) اگر از واحد شمارش استفاده کرده‌ای، نشانِ جمع (-s / -es / -ves) را روی واحد شمارش گذاشته‌ای نه روی اسم غیرقابل‌شمارش؟",
  diagnosticItems: [
    {
      id: "g11-1-1-diag-1",
      promptFa: "کدام جمله درست است و چرا؟ (به الزام معرف پیش از اسم مفرد قابل‌شمارش دقت کنید)",
      promptEn: "Choose the grammatically correct sentence:",
      options: [
        "I have a pen. (اسم مفرد قابل‌شمارش همیشه معرف می‌خواهد؛ صفتِ تنها مثل red pen جایگزین معرف نیست)",
        "I have pen. (در انگلیسی می‌توان اسم مفرد قابل‌شمارش را بدون معرف آورد)",
        "I have red pen. (آوردن صفتِ red به‌تنهایی جایگزین حرف تعریف a می‌شود)",
      ],
      correctIndex: 0,
      explanationFa:
        "بر پایهٔ نکتهٔ ص ۲۲ کتاب (I have pen. → I have a pen.)، اسم مفرد قابل‌شمارش هرگز بدون معرف نمی‌آید و صفتِ تنها جایگزین معرف نیست (I have a red pen. ✓).",
    },
    {
      id: "g11-1-1-diag-2",
      promptFa: "در جملهٔ «Sadly, there ___ (isn't / aren't) any good news.» کدام فعل درست است؟",
      promptEn: "Sadly, there ___ any good news.",
      options: [
        "isn't (چون news با وجود -s غیرقابل‌شمارش و مفرد است و فعل مفرد می‌گیرد)",
        "aren't (چون کلمهٔ news به حرف s ختم شده و جمع محسوب می‌شود)",
        "هر دو فعل isn't و aren't در انگلیسی معیار درست هستند",
      ],
      correctIndex: 0,
      explanationFa:
        "برگرفته از مثال رسمی خط ۱۳۶ کتاب: news از ۶ اسم به‌ظاهر جمع صفحهٔ ۲۴ است که غیرقابل‌شمارش‌اند و همیشه فعل مفرد می‌گیرند.",
    },
  ],
  examples: [
    {
      en: "I have pen. → I have a pen.",
      fa: "(غلط) → من یک خودکار دارم.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۶۲ منبع: الزام آوردن معرف پیش از اسم مفرد قابل‌شمارش.",
    },
    {
      en: "Raman is drinking a glass of milk now.",
      fa: "رامان الان در حال نوشیدن یک لیوان شیر است. (واحد شمارش مفرد)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۹۰ منبع: واحد شمارش مفرد a glass of پیش از اسم غیرقابل‌شمارش milk.",
    },
    {
      en: "He drank three glasses of milk last night.",
      fa: "او دیشب سه لیوان شیر نوشید. (واحد شمارش جمع)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۹۱ منبع: جمع بستن واحد شمارش (glasses) در حالی که milk مفرد می‌ماند.",
    },
    {
      en: "My father bought one kilo of meat yesterday.",
      fa: "پدرم دیروز یک کیلو گوشت خرید. (واحد شمارش مفرد)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۹۲ منبع: واحد شمارش مفرد one kilo of پیش از meat.",
    },
    {
      en: "He didn't buy two kilos of meat yesterday.",
      fa: "او دیروز دو کیلو گوشت نخرید. (واحد شمارش جمع)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۹۳ منبع: جمع بستن واحد شمارش (two kilos of) در حالی که meat بدون -s است.",
    },
    {
      en: "There is a lot of snow on the street.",
      fa: "برف بسیار زیادی بر روی خیابان وجود دارد.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۲۰ منبع: فعل مفرد There is برای اسم غیرقابل‌شمارش snow.",
    },
    {
      en: "Sadly, there isn't any good news about your son and his terrible car accident.",
      fa: "متأسفانه اخبار خوبی در مورد پسر شما و تصادف وحشتناک ماشینش وجود ندارد. (فعل مفرد)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۳۶ منبع: کاربرد فعل مفرد isn't برای اسم -sدارِ غیرقابل‌شمارش news.",
    },
    {
      en: "She gave me a piece of good advice.",
      fa: "او یک نصیحت خوب به من کرد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: شمارش اسم غیرقابل‌شمارش advice (تلهٔ فارسی) با واحد a piece of.",
    },
    {
      en: "Physics is my favorite subject.",
      fa: "فیزیک درس مورد علاقهٔ من است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: یکی از ۶ اسم به‌ظاهر جمع صفحهٔ ۲۴ با فعل مفرد is.",
    },
    {
      en: "We bought two loaves of bread.",
      fa: "ما دو قرص نان خریدیم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: جمع بی‌قاعدهٔ واحد شمارش loaf → loaves در کنار اسم غیرقابل‌شمارش bread.",
    },
  ],
  errorTaxonomy: G11_1_1_ERROR_RULES,
  specialCases: G11_1_1_SPECIAL_CASES,
  remediation: G11_1_1_REMEDIATION,
  items: G11_1_1_ITEMS,
  transferItems: G11_1_1_TRANSFER_ITEMS,
  reinforcementItems: G11_1_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: ۳ عبارت با واحد شمارش جمع + ۱ جمله با news یا mathematics",
    instructionsFa:
      "دو بخش زیر را بدون نگاه به جدول بنویسید: (۱) ۳ عبارت مختلف با واحد شمارش جمع از جدول ص ۲۲ (بدون جمع بستن اسم غیرقابل‌شمارش)، و (۲) یک جملهٔ کامل انگلیسی با news یا یکی از ۶ اسم ص ۲۴ (mathematics / physics / economics / gymnastics / mumps) همراه با فعل مفرد.",
    prompts: [
      {
        id: "g11-1-1-ret-measures",
        labelFa: "بخش ۱ — سه عبارت با واحد شمارش جمع (مثلاً three glasses of milk, two loaves of bread, ...):",
        placeholderEn: "three glasses of milk, two loaves of bread, two pieces of advice",
        requiredCues: [],
        targetTense: "g11-1-1-measure-units",
      },
      {
        id: "g11-1-1-ret-news",
        labelFa: "بخش ۲ — یک جملهٔ کامل و صحیح با news یا mathematics / physics و فعل مفرد:",
        placeholderEn: "Sadly, there isn't any good news today.",
        requiredCues: [],
        targetTense: "g11-1-1-news-singular-verb",
      },
    ],
  },
  completionRule: {
    minCorrect: 6,
    minDistinctFormats: 3,
    requireSpecialCase: true,
  },
};
