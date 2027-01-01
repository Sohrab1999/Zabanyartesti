/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-1-3] — حروف تعریف: a/an، some/any و the (Articles & Determiners).
 * پایه نهم · grade-9 (Prospect 3) · درس ۱ (صفحات ۱۹ تا ۲۶ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_1_3_REINFORCEMENT_ITEMS, G9_1_3_TRANSFER_ITEMS } from "./g9-1-3-extra-items";
import { G9_1_3_ITEMS } from "./g9-1-3-items";
import { G9_1_3_ERROR_RULES, G9_1_3_REMEDIATION } from "./g9-1-3-rules";
import { G9_1_3_SPECIAL_CASE } from "./g9-1-3-special-case";

export const G9_1_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-1-3",
  lessonNumber: 1,
  titleFa: "حروف تعریف: a/an، some/any و the",
  titleEn: "Articles & Determiners",
  prerequisites: [
    { id: "g7-4-1", labelFa: "کاربرد پایهٔ a و an پیش از اسم مفرد قابل‌شمارش از مبحث g7-4-1" },
    { id: "g7-8-1", labelFa: "کاربرد مقدماتی some از مبحث g7-8-1" },
    { id: "g8-5-1", labelFa: "پرسش با Are there any...? از مبحث g8-5-1" },
  ],
  diagnosticItems: [
    {
      id: "g9-1-3-diag-1",
      promptFa: "کدام جمله در زمان منفی درست است؟",
      promptEn: "Which negative sentence is correct?",
      options: ["He doesn't have any money.", "He doesn't have some money."],
      correctIndex: 0,
      explanationFa: "در جملات منفی (doesn't) به جای some از any استفاده می‌کنیم.",
    },
    {
      id: "g9-1-3-diag-2",
      promptFa: "کدام دو نام جغرافیایی باید همراه حرف تعریف the بیایند؟",
      promptEn: "Which two geographical names require 'the'?",
      options: ["the Nile و the United States", "the Iran و the Mount Damavand"],
      correctIndex: 0,
      explanationFa: "نام رودها (the Nile) و کشورهای دارای States (the United States) با the می‌آیند؛ اما Iran و Mount Damavand بدون the هستند.",
    },
  ],
  examples: [
    { en: "We have a big classroom.", fa: "ما یک کلاس بزرگ داریم. (ص ۱۹)", origin: "textbook" },
    { en: "My mother is a doctor.", fa: "مادر من یک دکتر است — کاربرد طبقه‌بندی شغلی a/an (ص ۲۰)", origin: "textbook" },
    { en: "He doesn't have any money.", fa: "او هیچ پولی ندارد — any در جملهٔ منفی (ص ۲۱)", origin: "textbook" },
    { en: "I think you are hungry. Do you want some food?", fa: "فکر می‌کنم گرسنه‌ای. غذا می‌خواهی؟ — استثنای some در انتظار پاسخ مثبت (ص ۲۱)", origin: "textbook" },
    { en: "The Nile is the longest river in the world. / They work in the United States.", fa: "نمونهٔ کاربرد الزامی the برای رود و کشور با States (ص ۲۳)", origin: "textbook" },
    { en: "Iran is a beautiful country. / Mount Damavand is the highest mountain of Iran.", fa: "نمونهٔ عدم کاربرد the برای کشور ساده و تک‌کوه با Mount (ص ۲۵ و ۲۶)", origin: "textbook" },
    { en: "Would you like some tea?", fa: "آیا کمی چای میل دارید؟ — سؤال پیشنهاد با انتظار مثبت (مثال تکمیلی)", origin: "supplementary" },
    { en: "She doesn't have any brothers.", fa: "او هیچ برادری ندارد. (مثال تکمیلی)", origin: "supplementary" },
    { en: "I saw a boy. The boy was kind.", fa: "پسری را دیدم. آن پسر مهربان بود. — اشارهٔ اول و دوم (مثال تکمیلی)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. با درخت تصمیم سه‌مرحله‌ای بررسی کنید: (۱) مفرد قابل‌شمارش نامعین یا شغل -> a/an؛ (۲) مقدار مثبت/پیشنهاد یا منفی -> some/any؛ (۳) معین/استثنا -> the یا Ø.",
  errorTaxonomy: G9_1_3_ERROR_RULES,
  specialCase: G9_1_3_SPECIAL_CASE,
  remediation: G9_1_3_REMEDIATION,
  items: G9_1_3_ITEMS,
  transferItems: G9_1_3_TRANSFER_ITEMS,
  reinforcementItems: G9_1_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: جفت some/any و تقابل the در برابر نبود حرف تعریف (Ø)",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) یک جملهٔ منفی با any و یک سؤال پیشنهاد/انتظار مثبت با some بنویسید؛ (۲) یک مورد نیازمند the (مانند the United States / the Nile / the sun) و یک مورد بدون the (مانند Iran / English / lunch / Mount Damavand) را در جمله بیاورید.",
    prompts: [
      {
        id: "g9-1-3-ret-sa",
        labelFa: "۱. جملهٔ منفی با any و سؤال پیشنهاد با some:",
        placeholderEn: "She doesn't have any pens. Would you like some tea?",
        requiredCues: [],
        targetTense: "g9-1-3-some-any-pair",
      },
      {
        id: "g9-1-3-ret-tz",
        labelFa: "۲. تقابل the (الزامی) و نبود the (ممنوع):",
        placeholderEn: "The Nile is in Africa, and Mount Damavand is in Iran.",
        requiredCues: [],
        targetTense: "g9-1-3-the-zero-article",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 2, requireSpecialCase: true },
};
