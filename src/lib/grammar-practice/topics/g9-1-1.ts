/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-1-1] — ترتیب اجزای جمله و ضمایر فاعلی (Word Order & Subject Pronouns).
 * پایه نهم · grade-9 (Prospect 3) · درس ۱ (Personality · صفحات ۱۶ و ۱۷ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_1_1_REINFORCEMENT_ITEMS, G9_1_1_TRANSFER_ITEMS } from "./g9-1-1-extra-items";
import { G9_1_1_ITEMS } from "./g9-1-1-items";
import { G9_1_1_ERROR_RULES, G9_1_1_REMEDIATION } from "./g9-1-1-rules";
import { G9_1_1_SPECIAL_CASE } from "./g9-1-1-special-case";

export const G9_1_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-1-1",
  lessonNumber: 1,
  titleFa: "ترتیب اجزای جمله و ضمایر فاعلی",
  titleEn: "Word Order & Subject Pronouns",
  prerequisites: [
    { id: "g7-1-1", labelFa: "آشنایی پایه با ضمایر فاعلی مفرد و جمع از مبحث g7-1-1" },
    { id: "g7-5-2", labelFa: "ساختار پایهٔ جملهٔ خبری در زمان حال ساده از مبحث g7-5-2" },
  ],
  diagnosticItems: [
    {
      id: "g9-1-1-diag-1",
      promptFa: "اگر در پایان جملهٔ انگلیسی هر سه قید «حالت، مکان و زمان» بیایند، ترتیب درست آن‌ها کدام است؟",
      promptEn: "What is the correct order of adverbs at the end of an English sentence?",
      options: ["حالت -> مکان -> زمان (Manner + Place + Time)", "زمان -> مکان -> حالت (Time + Place + Manner)"],
      correctIndex: 0,
      explanationFa: "طبق فرمول ۷جزئی صفحهٔ ۱۶ کتاب، ترتیب اجزا در پایان جمله همواره حالت ← مکان ← زمان است.",
    },
    {
      id: "g9-1-1-diag-2",
      promptFa: "برای جای‌خالی «There's a dog in the yard. ___ is very big.» کدام ضمیر درست است؟",
      promptEn: "Which pronoun completes 'There's a dog in the yard. ___ is very big.'?",
      options: ["It (برای حیوان با جنسیت نامشخص)", "He (برای حیوان)"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ صفحهٔ ۱۷ کتاب، برای اشیا و حیواناتی که جنسیتشان مشخص نیست از ضمیر It استفاده می‌شود.",
    },
  ],
  examples: [
    { en: "I study English every night.", fa: "من هر شب انگلیسی مطالعه می‌کنم. (ص ۱۷)", origin: "textbook" },
    { en: "You are very beautiful.", fa: "تو خیلی زیبا هستی. (ص ۱۷)", origin: "textbook" },
    { en: "Alex is my classmate. He is very clever.", fa: "الکس همکلاسی من است. او خیلی باهوش است. (ص ۱۷)", origin: "textbook" },
    { en: "Sara is absent today. I think she is sick.", fa: "سارا امروز غایب است. فکر کنم او مریض است. (ص ۱۷)", origin: "textbook" },
    { en: "There's a dog in the yard. It is very big.", fa: "یک سگ در حیاط است. آن خیلی بزرگ است. (ص ۱۷)", origin: "textbook" },
    { en: "We are going to cinema tonight. Do you like to come?", fa: "ما امشب قصد داریم به سینما برویم. شما هم دوست دارید بیایید؟ (ص ۱۷)", origin: "textbook" },
    { en: "Reza and Mahdi are wealthy. They work for a famous company.", fa: "رضا و مهدی ثروتمند هستند. آنها برای یک شرکت معروف کار می‌کنند. (ص ۱۷)", origin: "textbook" },
    { en: "He drives carefully in the city every morning.", fa: "او هر صبح با دقت در شهر رانندگی می‌کند. (ترکیب کامل حالت + مکان + زمان)", origin: "supplementary" },
    { en: "It is cold today.", fa: "امروز هوا سرد است. (کاربرد It برای آب‌وهوا و دما)", origin: "supplementary" },
    { en: "It is 8 o'clock.", fa: "ساعت ۸ است. (کاربرد It برای زمان)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. نوار ترتیب ۷جزئی (Subject + Aux + Verb + Object + Manner + Place + Time) و جدول ضمایر فاعلی را بررسی کنید.",
  errorTaxonomy: G9_1_1_ERROR_RULES,
  specialCase: G9_1_1_SPECIAL_CASE,
  remediation: G9_1_1_REMEDIATION,
  items: G9_1_1_ITEMS,
  transferItems: G9_1_1_TRANSFER_ITEMS,
  reinforcementItems: G9_1_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: جملهٔ دارای قید حالت + مکان + زمان و تبدیل آن به شکل سؤالی",
    instructionsFa:
      "بدون نگاه به صفحات ۱۶ و ۱۷ کتاب: (۱) یک جملهٔ خبری با ترتیب دقیق حالت -> مکان -> زمان بنویسید؛ (۲) جمله را با جابه‌جایی فعل کمکی و فاعل به پرسش بله/خیر تبدیل کنید.",
    prompts: [
      {
        id: "g9-1-1-ret-mpt",
        labelFa: "۱. جملهٔ خبری دارای قید حالت، مکان و زمان (Manner -> Place -> Time):",
        placeholderEn: "He drives carefully in the city every morning.",
        requiredCues: [],
        targetTense: "g9-1-1-mpt-sentence",
      },
      {
        id: "g9-1-1-ret-aux",
        labelFa: "۲. تبدیل جمله به پرسش با جابه‌جایی فعل کمکی و فاعل (Aux + Subject ... ?):",
        placeholderEn: "Can he drive carefully in the city every morning?",
        requiredCues: [],
        targetTense: "g9-1-1-aux-question",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
