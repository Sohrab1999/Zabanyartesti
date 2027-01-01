/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-2-1]` — صفات اشاره (`Demonstratives`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۲ (صفحه ۵۵).
 * هفتمین مبحث پایه هفتم (`۷ / ۲۱`) و سی‌وششمین مبحث ثبت‌شده در رجیستری سراسری.
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_2_1_REINFORCEMENT_ITEMS, G7_2_1_TRANSFER_ITEMS } from "./g7-2-1-extra-items";
import { G7_2_1_ITEMS } from "./g7-2-1-items";
import { G7_2_1_ERROR_RULES, G7_2_1_REMEDIATION } from "./g7-2-1-rules";
import { G7_2_1_SPECIAL_CASE } from "./g7-2-1-special-case";

export const G7_2_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-2-1",
  lessonNumber: 2,
  titleFa: "صفات اشاره (Demonstratives)",
  titleEn: "Demonstratives",
  prerequisites: [
    {
      id: "g7-1-2",
      labelFa: "تشخیص فعل مفرد is و فعل جمع are در زمان حال از مبحث g7-1-2",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-2-1-diag-1",
      promptFa: "اسم «books» مفرد است یا جمع؟",
      promptEn: "Is the noun «books» singular or plural?",
      options: ["جمع (بیش از یک کتاب — با are می‌آید)", "مفرد (یک کتاب — با is می‌آید)"],
      correctIndex: 0,
      explanationFa: "نشانهٔ -s در پایان books نشان می‌دهد این اسم جمع است و با فعل are و صفت اشارهٔ جمع (These / Those) می‌آید.",
    },
    {
      id: "g7-2-1-diag-2",
      promptFa: "برای اشاره به یک خودکار که در دست ماست (نزدیک)، «این» می‌گوییم یا «آن»؟",
      promptEn: "To point to one pen in your hand (near), do you say «This» or «That»?",
      options: ["این (This — مفرد نزدیک)", "آن (That — مفرد دور)"],
      correctIndex: 0,
      explanationFa: "برای یک شیء مفرد و نزدیک در دست خود، از «این» یعنی This استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "This is my sister.",
      fa: "این خواهر من است. (مثال هم‌کتاب از تست امتحانی درس ۲: صفت اشارهٔ مفرد نزدیک This همراه با فعل is).",
      origin: "textbook",
      noteFa: "در معرفی حضوری یک فرد نزدیک، This با فعل مفرد is می‌آید.",
    },
    {
      en: "That is your father.",
      fa: "آن پدر توست. (مثال هم‌کتاب کتاب در g7-4-2: صفت اشارهٔ مفرد دور That همراه با فعل is).",
      origin: "textbook",
      noteFa: "برای اشاره به یک نفر در فاصلهٔ دور از That همراه با فعل مفرد is استفاده می‌کنیم.",
    },
    {
      en: "This is my friend Ali.",
      fa: "این دوست من علی است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای معرفی حضوری یک دوست کنار ما با This is.",
    },
    {
      en: "That is a tree over there.",
      fa: "آن یک درخت در آن طرف است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای مفرد دور همراه با قید فاصلهٔ over there.",
    },
    {
      en: "These are my books here.",
      fa: "این‌ها کتاب‌های من همین‌جا هستند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای جمع نزدیک (These + are + books + here).",
    },
    {
      en: "Those boys are my classmates.",
      fa: "آن پسرها هم‌کلاسی‌های من هستند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد Those پیش از اسم جمع (boys) در فاصلهٔ دور.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما در میان چهار صفت اشارهٔ این درس قرار نداشت. بدون نگرانی ابتدا بررسی کنید مورد جمله مفرد است یا جمع (فعل is یا are؟)، سپس نزدیک یا دور بودن آن را بسنجید و از میان This، That، These و Those انتخاب کنید.",
  errorTaxonomy: G7_2_1_ERROR_RULES,
  specialCase: G7_2_1_SPECIAL_CASE,
  remediation: G7_2_1_REMEDIATION,
  items: G7_2_1_ITEMS,
  transferItems: G7_2_1_TRANSFER_ITEMS,
  reinforcementItems: G7_2_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: موقعیت کلاسی با ۴ شیء مختلف + جملهٔ معرفی/جمع با قید فاصله",
    instructionsFa:
      "بدون نگاه به صفحه ۵۵ کتاب دو بخش زیر را به انگلیسی بنویسید: (۱) ۴ جملهٔ کلاسی تازه برای ۴ شیء مختلف که هر چهار صفت اشاره (This is نزدیک مفرد، That is دور مفرد، These are نزدیک جمع، و Those are دور جمع) را با تطابق دقیق به کار ببرد؛ (۲) یک جملهٔ معرفی فرد یا تبدیل مفرد به جمع با نشانهٔ فاصله (here یا over there) و تطابق دقیق صفت اشاره و فعل.",
    prompts: [
      {
        id: "g7-2-1-ret-class",
        labelFa: "۱. چهار جمله برای ۴ شیء کلاسی تازه (This / That / These / Those):",
        placeholderEn: "This is my pen here. That is a board over there. These are my books here. Those are desks over there.",
        requiredCues: [],
        targetTense: "g7-2-1-classroom-four-objects",
      },
      {
        id: "g7-2-1-ret-plural",
        labelFa: "۲. جملهٔ معرفی فرد یا جملهٔ جمع/مفرد با قید فاصله (here / over there):",
        placeholderEn: "These are my bags here.",
        requiredCues: [],
        targetTense: "g7-2-1-plural-transform-sentence",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};
