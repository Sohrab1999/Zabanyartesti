/**
 * بستهٔ کامل مبحث [l1-g2] پایه دهم Vision 1:
 * «اسم، جمع بستن، معرف‌ها و ترتیب صفات — جمرساک (Nouns, Plurals & Determiners)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۱۲۲–۱۷۰) و تست‌های درس ۱ و جمرساک درس ۲ (بدون تغییر فایل‌های منبع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L1_G2_REINFORCEMENT_ITEMS, V1_L1_G2_TRANSFER_ITEMS } from "./v1-l1-g2-extra-items";
import { V1_L1_G2_ITEMS } from "./v1-l1-g2-items";
import { V1_L1_G2_ERROR_RULES, V1_L1_G2_REMEDIATION } from "./v1-l1-g2-rules";
import { V1_L1_G2_SPECIAL_CASES } from "./v1-l1-g2-special-cases";

export const V1_L1_G2_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l1-g2",
  lessonNumber: 1,
  titleFa: "اسم، جمع بستن، معرف‌ها و ترتیب صفات (جمرساک)",
  titleEn: "Nouns, Plurals & Determiners (Jamersak)",
  prerequisites: [
    { id: "g9-1-3", labelFa: "حروف تعریف a / an / the و معرف‌های پایه (پایه نهم، درس ۱)" },
    { id: "g9-1-4", labelFa: "جمع بستن اسامی و کاربرد صفات پیش از اسم (پایه نهم، درس ۱)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این ۳ نکته را بررسی کنید: (۱) برای a/an تلفظ اولین صدا را بسنجید (an hour ↔ a unit)، (۲) جدول استثناهای جمع منبع (roofs, beliefs, pianos, sheep, species, men, children, mice) را چک کنید، و (۳) رمز جمرساک را از سمت اسم به عقب بخوانید (جنس ← ملیت ← رنگ ← سن ← اندازه ← کیفیت).",
  diagnosticItems: [
    {
      id: "v1-l1-g2-diag-1",
      promptFa: "کدام جفت ترکیب بر پایهٔ آوای آغازین واژه درست است؟",
      promptEn: "___ hour  /  ___ unit",
      options: [
        "an hour / a unit (ملاک اولین صدای تلفظ‌شده است نه حرف نوشتاری)",
        "a hour / an unit (ملاک حرف نوشتاری اول h و u است)",
        "an hour / an unit (هر دو با حرف یا صدای صدادار می‌آیند)",
      ],
      correctIndex: 0,
      explanationFa:
        "در hour حرف h خاموش است و با صدای /aʊ/ شروع می‌شود (an hour)، اما unit با صدای بی‌صدای /j/ تلفظ می‌شود (a unit).",
    },
    {
      id: "v1-l1-g2-diag-2",
      promptFa: "شکل جمع درست {knife, roof, piano, sheep} و ترتیب درست در «a ___ ___ box» میان wooden و small کدام است؟",
      promptEn: "Plurals + a ___ ___ box (wooden / small)",
      options: [
        "knives, roofs, pianos, sheep · و ترتیب: a small wooden box",
        "knives, rooves, pianoes, sheeps · و ترتیب: a wooden small box",
        "knifes, roofs, pianoes, sheep · و ترتیب: a small wooden box",
      ],
      correctIndex: 0,
      explanationFa:
        "در جدول منبع roofs و pianos فقط -s می‌گیرند و sheep تغییر نمی‌کند؛ همچنین در جمرساک جنس (wooden) از اندازه (small) به اسم نزدیک‌تر است.",
    },
  ],
  examples: [
    {
      en: "I bought a nice big new blue Italian cotton shirt.",
      fa: "من یک پیراهن پنبه‌ای ایتالیایی آبی تازه بزرگ قشنگ خریدم. (معرف + کیفیت + اندازه + سن + رنگ + ملیت + جنس + اسم)",
      origin: "textbook",
      noteFa: "تنها مثال رسمی جمرساک در بخش آموزش درس ۱ (پیوند مستقیم با ۶ تست جمرساک درس ۲ / l2-g1).",
    },
    {
      en: "He saw a cat in the yard. The cat was white.",
      fa: "او گربه‌ای در حیاط دید. آن گربه سفید بود.",
      origin: "supplementary",
      noteFa: "اشارهٔ اول به اسم مفرد نکره (a cat) و اشارهٔ دوم به همان اسم شناخته‌شده (The cat).",
    },
    {
      en: "She has a nice small old wooden box.",
      fa: "او یک جعبهٔ چوبی قدیمی کوچک زیبا دارد.",
      origin: "supplementary",
      noteFa: "ترتیب جمرساک: معرف (a) + کیفیت (nice) + اندازه (small) + سن (old) + جنس (wooden) + اسم (box).",
    },
    {
      en: "There are five sheep on the farm.",
      fa: "پنج گوسفند در مزرعه هستند.",
      origin: "supplementary",
      noteFa: "sheep از اسامی با مفرد و جمع یکسان در جدول منبع است و هرگز -s نمی‌گیرد.",
    },
    {
      en: "He is an honest man.",
      fa: "او مرد صادقی است.",
      origin: "supplementary",
      noteFa: "حرف h در honest خوانده نمی‌شود؛ به دلیل شروع با آوای صدادار از an استفاده می‌کنیم.",
    },
    {
      en: "She studies at a university.",
      fa: "او در یک دانشگاه تحصیل می‌کند.",
      origin: "supplementary",
      noteFa: "واژهٔ university با صدای بی‌صدای /j/ تلفظ می‌شود؛ بنابراین پیش از آن a می‌آید.",
    },
  ],
  errorTaxonomy: V1_L1_G2_ERROR_RULES,
  specialCases: V1_L1_G2_SPECIAL_CASES,
  remediation: V1_L1_G2_REMEDIATION,
  items: V1_L1_G2_ITEMS,
  transferItems: V1_L1_G2_TRANSFER_ITEMS,
  reinforcementItems: V1_L1_G2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: عبارت جمرساک و جملهٔ جمع استثنا",
    instructionsFa:
      "۲ بخش کوتاه و تازه بنویسید: (۱) یک عبارت اسمی با معرف + حداقل ۳ صفت از رده‌های مختلف جمرساک + اسم، و (۲) یک جمله با یکی از جمع‌های استثنا یا بی‌قاعدهٔ جدول منبع.",
    prompts: [
      {
        id: "l1g2-ret-jamersak",
        labelFa: "بخش ۱ — عبارت اسمی جمرساک (معرف + حداقل ۳ صفت از رده‌های مختلف + اسم):",
        placeholderEn: "a nice small old wooden box",
        requiredCues: [],
        targetTense: "nouns-jamersak-phrase",
      },
      {
        id: "l1g2-ret-plural",
        labelFa: "بخش ۲ — جمله با یکی از جمع‌های استثنای منبع (roofs / beliefs / pianos / sheep / series / species / children / mice):",
        placeholderEn: "There are five sheep on the farm.",
        requiredCues: [],
        targetTense: "nouns-exception-plural",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 3,
    requireSpecialCase: true,
  },
};
