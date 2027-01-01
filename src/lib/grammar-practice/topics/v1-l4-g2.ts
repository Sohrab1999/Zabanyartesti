/**
 * بستهٔ کامل مبحث [l4-g2] پایه دهم Vision 1:
 * «حروف اضافه زمان و مکان (Prepositions of Time & Place)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۳۵۷–۳۹۴) و تمام ۸ تست درس ۴ (خطوط ۸۵–۹۲، بدون تغییر منابع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L4_G2_REINFORCEMENT_ITEMS, V1_L4_G2_TRANSFER_ITEMS } from "./v1-l4-g2-extra-items";
import { V1_L4_G2_ITEMS } from "./v1-l4-g2-items";
import { V1_L4_G2_ERROR_RULES, V1_L4_G2_REMEDIATION } from "./v1-l4-g2-rules";
import { V1_L4_G2_SPECIAL_CASE } from "./v1-l4-g2-special-case";

export const V1_L4_G2_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l4-g2",
  lessonNumber: 4,
  titleFa: "حروف اضافه زمان و مکان",
  titleEn: "Prepositions of Time & Place",
  prerequisites: [
    { id: "g8-2-3", labelFa: "حروف اضافهٔ on / in برای روزها و بخش‌های روز (پایه هشتم)" },
    { id: "g8-6-1", labelFa: "حرف اضافهٔ in برای فصل‌ها (پایه هشتم)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این چک ۲مرحله‌ای سریع را بررسی کنید: (۱) آیا یکی از کلمات last / next / every / yesterday / tomorrow / today / tonight در عبارت هست؟ (در این صورت حرف اضافه حذف می‌شود)؛ (۲) در هرم زمان/مکان، عبارت بازهٔ بزرگ/فضای بسته (in)، روز/تاریخ/سطح (on) یا ساعت/نقطهٔ دقیق (at) است؟",
  diagnosticItems: [
    {
      id: "v1-l4-g2-diag-1",
      promptFa: "کدام عبارت از نظر دستوری درست است: last night یا at last night؟ و چرا؟",
      promptEn: "last night   VS   at last night",
      options: [
        "last night (چون پیش از last / next / every / yesterday / tomorrow هیچ حرف اضافه‌ای نمی‌آید)",
        "at last night (چون کلمهٔ night همیشه و در همه حال با at می‌آید)",
        "هر دو عبارت به یک اندازه درست و قابل جایگزینی‌اند",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق نکتهٔ «استثنای بسیار مهم» کتاب (خط ۳۷۶)، پیش از واژه‌های last / next / every / today / yesterday / tomorrow / tonight / nowadays هیچ حرف اضافه‌ای نمی‌آید: last night ✓.",
    },
    {
      id: "v1-l4-g2-diag-2",
      promptFa: "کدام ترکیب از in / on / at برای Friday evening، sunset و 1984 به‌ترتیب درست است؟",
      promptEn: "___ Friday evening   /   ___ sunset   /   ___ 1984",
      options: [
        "on / at / in",
        "in / at / in",
        "on / in / at",
      ],
      correctIndex: 0,
      explanationFa:
        "ترکیب «نام روز + بخش روز» با on (on Friday evening)، لحظهٔ غروب با at (at sunset) و سال با in (in 1984) می‌آید.",
    },
  ],
  examples: [
    {
      en: "in April / in summer / in 1984 / in the morning",
      fa: "در آوریل / در تابستان / در سال ۱۹۸۴ / در صبح",
      origin: "textbook",
      noteFa: "نمونهٔ رسمی جدول زمان کتاب (خط ۳۶۸): بازه‌های بزرگ (ماه، فصل، سال و بخش‌های روز) با in.",
    },
    {
      en: "on Monday / on 18th of June / on Friday evening / on vacation",
      fa: "در دوشنبه / در ۱۸ ژوئن / در عصر جمعه / در تعطیلات",
      origin: "textbook",
      noteFa: "نمونهٔ رسمی جدول زمان کتاب (خط ۳۶۹): روز هفته، تاریخ کامل، روز+بخش روز و تعطیلات با on.",
    },
    {
      en: "at 8 o'clock / at noon / at night / at the age of 26 · last night (NOT: at last night)",
      fa: "ساعت ۸ / ظهر / شب / در ۲۶ سالگی · دیشب (بدون حرف اضافه)",
      origin: "textbook",
      noteFa: "نمونهٔ رسمی جدول و استثنای کتاب (خطوط ۳۷۰ و ۳۷۶): ساعت و لحظهٔ دقیق با at؛ حذف کامل حرف اضافه پیش از last.",
    },
    {
      en: "in Tehran / on the bus / at 159 Main Street · by car · from Tehran to Bukan · between / among",
      fa: "در تهران / در اتوبوس / در پلاک ۱۵۹ خیابان اصلی · با ماشین · از تهران تا بوکان · بین دو / چند چیز",
      origin: "textbook",
      noteFa: "نمونهٔ رسمی جدول مکان و نکات کتاب (خطوط ۳۸۴–۳۹۱): هرم مکان، وسیله نقلیه (by)، مسیر (from...to) و between/among.",
    },
    {
      en: "My uncle arrived from Shiraz last night.",
      fa: "عمویم دیشب از شیراز رسید.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی: حذف کامل حرف اضافه پیش از last night.",
    },
    {
      en: "She goes to school by bus in the morning.",
      fa: "او صبح‌ها با اتوبوس به مدرسه می‌رود.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی: وسیلهٔ نقلیه بدون معرف (by bus) + بخش روز (in the morning).",
    },
    {
      en: "Our house is between the bank and the park.",
      fa: "خانهٔ ما بین بانک و پارک است.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی: کاربرد between برای فاصلهٔ میان ۲ مکان مشخص.",
    },
    {
      en: "He lives at 159 Main Street in Tehran.",
      fa: "او در پلاک ۱۵۹ خیابان اصلی در تهران زندگی می‌کند.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی: آدرس دقیق با پلاک (at) همراه با نام شهر (in).",
    },
  ],
  errorTaxonomy: V1_L4_G2_ERROR_RULES,
  specialCase: V1_L4_G2_SPECIAL_CASE,
  remediation: V1_L4_G2_REMEDIATION,
  items: V1_L4_G2_ITEMS,
  transferItems: V1_L4_G2_TRANSFER_ITEMS,
  reinforcementItems: V1_L4_G2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: ۳ جمله دربارهٔ یک برنامهٔ سفر (زمان، مسیر/وسیله نقلیه و عبارت بدون حرف اضافه)",
    instructionsFa:
      "دربارهٔ یک سفر واقعی یا فرضی ۳ جمله بنویسید: (۱) زمان سفر با in / on / at، (۲) مسیر و وسیلهٔ نقلیه با from ... to یا by، و (۳) جمله‌ای با یک عبارت بدون حرف اضافه (مانند next week / last year / tomorrow).",
    prompts: [
      {
        id: "l4g2-ret-time",
        labelFa: "جملهٔ ۱ — زمان سفر با حروف اضافهٔ in / on / at:",
        placeholderEn: "We are going to Shiraz in spring on Friday evening.",
        requiredCues: [],
        targetTense: "prepositions-time-scale",
      },
      {
        id: "l4g2-ret-route",
        labelFa: "جملهٔ ۲ — مسیر (from ... to) و وسیلهٔ نقلیه (by bus/car/train):",
        placeholderEn: "We travel from Tehran to Bukan by bus.",
        requiredCues: [],
        targetTense: "prepositions-place-route",
      },
      {
        id: "l4g2-ret-zero",
        labelFa: "جملهٔ ۳ — جملهٔ سفر با عبارت بدون حرف اضافه (next week / last year / tomorrow):",
        placeholderEn: "My family will visit Mashhad next week.",
        requiredCues: [],
        targetTense: "prepositions-zero-time",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 2,
    requireSpecialCase: true,
  },
};
