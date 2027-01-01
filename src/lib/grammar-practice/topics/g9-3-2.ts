/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-3-2] — صفات ملکی (Possessive Adjectives).
 * پایه نهم · grade-9 (Prospect 3) · درس ۳ (Festivals and Ceremonies، صفحات ۵۹ و ۶۰ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_3_2_REINFORCEMENT_ITEMS, G9_3_2_TRANSFER_ITEMS } from "./g9-3-2-extra-items";
import { G9_3_2_ITEMS } from "./g9-3-2-items";
import { G9_3_2_ERROR_RULES, G9_3_2_REMEDIATION } from "./g9-3-2-rules";
import { G9_3_2_SPECIAL_CASE } from "./g9-3-2-special-case";

export const G9_3_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-3-2",
  lessonNumber: 3,
  titleFa: "صفات ملکی",
  titleEn: "Possessive Adjectives",
  prerequisites: [
    { id: "g8-3-1", labelFa: "آشنایی پایه با صفات ملکی از مبحث g8-3-1" },
    { id: "g9-1-1", labelFa: "ضمایر فاعلی از مبحث g9-1-1" },
  ],
  diagnosticItems: [
    {
      id: "g9-3-2-diag-1",
      promptFa: "در جملهٔ Look at that fox. ___ tail is short. کدام گزینه درست است؟",
      promptEn: "Look at that fox. ___ tail is short.",
      options: ["Its", "It's"],
      correctIndex: 0,
      explanationFa: "پیش از اسم tail صفت ملکی Its (بدون آپاستروف) به کار می‌رود؛ It's مخفف It is است.",
    },
    {
      id: "g9-3-2-diag-2",
      promptFa: "در سؤال Whose wallet is this? بلافاصله بعد از Whose چه کلمه‌ای می‌آید؟",
      promptEn: "What comes immediately after Whose in Whose wallet is this?",
      options: ["اسم (wallet)", "فعل کمکی (is)"],
      correctIndex: 0,
      explanationFa: "در پرسش مالکیت، اسم مورد نظر بلافاصله بعد از Whose قرار می‌گیرد: Whose wallet is this?",
    },
  ],
  examples: [
    { en: "My car is in the yard.", fa: "ماشین من در حیاط است.", origin: "textbook" },
    { en: "Your book is so boring.", fa: "کتاب تو خیلی کسل‌کننده است.", origin: "textbook" },
    { en: "His cat is very quiet.", fa: "گربه او (مذکر) خیلی آرام است.", origin: "textbook" },
    { en: "Her dog is small.", fa: "سگ او (مؤنث) کوچک است.", origin: "textbook" },
    { en: "Look at that fox. Its tail is short.", fa: "آن روباه را نگاه کن. دم آن کوتاه است.", origin: "textbook" },
    { en: "Their room is clean.", fa: "اتاق آنها تمیز است.", origin: "textbook" },
    { en: "Whose wallet is this?", fa: "این کیف کیه؟", origin: "textbook" },
    { en: "Our school is near the park.", fa: "مدرسهٔ ما نزدیک پارک است (پوشش ردیف our — مثال تکمیلی).", origin: "supplementary" },
    { en: "Whose wallet is this? - It's his wallet.", fa: "پاسخ پرسش مالکیت با صفت ملکی پیش از اسم (مثال تکمیلی).", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. آزمون جایگزینی را انجام دهید: اگر به جای کلمه توانستید it is یا who is بگذارید آپاستروف دارد (it's / who's)؛ وگرنه صفت ملکی/مالکیت است و آپاستروف ندارد (its / whose).",
  errorTaxonomy: G9_3_2_ERROR_RULES,
  specialCase: G9_3_2_SPECIAL_CASE,
  remediation: G9_3_2_REMEDIATION,
  items: G9_3_2_ITEMS,
  transferItems: G9_3_2_TRANSFER_ITEMS,
  reinforcementItems: G9_3_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: پرسش Whose و جمله با صفت ملکی its",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) یک پرسش با Whose + اسم بنویسید و با یک صفت ملکی پیش از اسم به آن پاسخ دهید؛ (۲) یک جمله دربارهٔ یک حیوان یا شیء با its (بدون آپاستروف) پیش از اسم بسازید.",
    prompts: [
      {
        id: "g9-3-2-ret-whose",
        labelFa: "۱. پرسش با Whose و پاسخ با صفت ملکی:",
        placeholderEn: "Whose wallet is this? It's his wallet.",
        requiredCues: [],
        targetTense: "g9-3-2-whose-qa",
      },
      {
        id: "g9-3-2-ret-its",
        labelFa: "۲. جمله دربارهٔ حیوان/شیء با its بدون آپاستروف:",
        placeholderEn: "Look at that cat. Its tail is long.",
        requiredCues: [],
        targetTense: "g9-3-2-its-sentence",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
