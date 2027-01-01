/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-7-2]` — شماره تلفن و آدرس (`Phone Numbers & Addresses`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۷ (صفحه ۹۶).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_7_2_REINFORCEMENT_ITEMS, G7_7_2_TRANSFER_ITEMS } from "./g7-7-2-extra-items";
import { G7_7_2_ITEMS } from "./g7-7-2-items";
import { G7_7_2_ERROR_RULES, G7_7_2_REMEDIATION } from "./g7-7-2-rules";
import { G7_7_2_SPECIAL_CASE } from "./g7-7-2-special-case";

export const G7_7_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-7-2",
  lessonNumber: 7,
  titleFa: "شماره تلفن و آدرس",
  titleEn: "Phone Numbers & Addresses",
  prerequisites: [
    { id: "g7-3-1", labelFa: "شناخت اعداد اصلی ۰ تا ۹ برای خواندن تک‌رقمی شماره تلفن از مبحث g7-3-1" },
  ],
  diagnosticItems: [
    {
      id: "g7-7-2-diag-1",
      promptFa: "در انگلیسی عدد 43 در شماره تلفن را forty-three می‌خوانیم یا four – three؟",
      promptEn: "In an English phone number, how is 43 read?",
      options: [
        "four – three (ارقام شماره تلفن تک‌به‌تک خوانده می‌شوند)",
        "forty-three (شماره تلفن به‌صورت عدد دورقمی خوانده می‌شود)",
      ],
      correctIndex: 0,
      explanationFa: "در شماره تلفن انگلیسی همهٔ ارقام یک‌به‌یک خوانده می‌شوند و برای صفر به‌جای zero از O («اُ») استفاده می‌کنیم.",
    },
    {
      id: "g7-7-2-diag-2",
      promptFa: "در آدرس انگلیسی کدام واحد اول می‌آید: نام محله یا شماره پلاک؟",
      promptEn: "In an English address, which unit comes first?",
      options: [
        "شماره پلاک (از کوچک‌ترین واحد به بزرگ‌ترین واحد)",
        "نام محله و شهر (از کل به جزء مانند فارسی)",
      ],
      correctIndex: 0,
      explanationFa: "آدرس انگلیسی برعکس فارسی از کوچک‌ترین واحد (شماره پلاک) آغاز شده و به نام خیابان + Street و در پایان محله یا شهر می‌رسد.",
    },
  ],
  examples: [
    {
      en: "433-7851 -> four - three - three - seven - eight - five - one",
      fa: "۴۳۳-۷۸۵۱ — هر رقم شماره تلفن جداگانه و یک‌به‌یک خوانده می‌شود.",
      origin: "textbook",
      noteFa: "مثال صریح صفحه ۹۶ کتاب؛ هیچ عددی جفت یا ده‌گان خوانده نمی‌شود.",
    },
    {
      en: "6503-86074 -> six - five - O - three - eight - six - O - seven - four",
      fa: "۶۵۰۳-۸۶۰۷۴ — اگر در شماره تلفن عدد صفر باشد، به جای تلفظ zero از O («اُ») استفاده می‌کنیم.",
      origin: "textbook",
      noteFa: "مثال صریح صفحه ۹۶ کتاب (با دو صفر در جایگاه ۳ و ۷).",
    },
    {
      en: "15 Shahid Hakim Street, Manzarieh.",
      fa: "پلاک ۱۵، خیابان شهید حکیم، منظریه — ترتیب معکوس فارسی: از کوچک‌ترین واحد (پلاک) تا محله.",
      origin: "textbook",
      noteFa: "مثال صریح صفحه ۹۶ کتاب با الگوی پلاک + نام خیابان + Street + محله/شهر.",
    },
    {
      en: "804-2901 -> eight - O - four - two - nine - O - one",
      fa: "۸۰۴-۲۹۰۱ — مثال تکمیلی شماره تلفن ۷رقمی دارای صفر (خواندن صفر با O).",
      origin: "supplementary",
      noteFa: "هر دو صفر به‌صورت O خوانده شده و همهٔ ۷ رقم تک‌به‌تک بیان می‌شوند.",
    },
    {
      en: "24 Azadi Street, Tehran.",
      fa: "تهران، خیابان آزادی، پلاک ۲۴ — مثال تکمیلی آدرس انگلیسی (پلاک اول و Street بعد از نام خیابان).",
      origin: "supplementary",
      noteFa: "دقیقاً مطابق الگوی کتاب: [پلاک] + [نام خیابان] + Street, [شهر].",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای این تمرین منطبق نبود. دو اصل سادهٔ صفحه ۹۶ را بررسی کنید: (۱) در شماره تلفن همهٔ ارقام را یک‌به‌یک بنویسید و صفر را با O بیان کنید؛ (۲) در آدرس انگلیسی ابتدا شماره پلاک، سپس نام خیابان + Street و در پایان محله یا شهر را بیاورید.",
  errorTaxonomy: G7_7_2_ERROR_RULES,
  specialCase: G7_7_2_SPECIAL_CASE,
  remediation: G7_7_2_REMEDIATION,
  items: G7_7_2_ITEMS,
  transferItems: G7_7_2_TRANSFER_ITEMS,
  reinforcementItems: G7_7_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: نوشتن آدرس انگلیسی و خوانش شماره تلفن ۷رقمی با صفر",
    instructionsFa:
      "بدون نگاه به صفحه ۹۶ کتاب، یک آدرس خیالی تازه به ترتیب انگلیسی (مانند 24 Azadi Street, Tehran.) و خوانش تک‌رقمی یک شماره تلفن ۷رقمی شامل صفر (مانند eight - O - four - two - nine - O - one) بنویسید:",
    prompts: [
      {
        id: "g7-7-2-ret-address",
        labelFa: "۱. نوشتن یک آدرس خیالی تازه به سبک انگلیسی (پلاک + نام خیابان + Street + محله/شهر):",
        placeholderEn: "24 Azadi Street, Tehran.",
        requiredCues: [],
        targetTense: "g7-7-2-english-address-order",
      },
      {
        id: "g7-7-2-ret-phone",
        labelFa: "۲. خوانش تک‌رقمی یک شماره تلفن ۷رقمی دارای صفر (ترجیحاً با O):",
        placeholderEn: "eight - O - four - two - nine - O - one",
        requiredCues: [],
        targetTense: "g7-7-2-seven-digit-phone-with-zero",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};
