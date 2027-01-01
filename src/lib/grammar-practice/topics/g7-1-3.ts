/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-1-3]` — القاب احترام (`Titles of Respect`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۱ (صفحه ۵۰).
 * ششمین مبحث پایه هفتم (`۶ / ۲۱`) و سی‌وپنجمین مبحث ثبت‌شده در رجیستری سراسری.
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_1_3_REINFORCEMENT_ITEMS, G7_1_3_TRANSFER_ITEMS } from "./g7-1-3-extra-items";
import { G7_1_3_ITEMS } from "./g7-1-3-items";
import { G7_1_3_ERROR_RULES, G7_1_3_REMEDIATION } from "./g7-1-3-rules";
import { G7_1_3_SPECIAL_CASE } from "./g7-1-3-special-case";

export const G7_1_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-1-3",
  lessonNumber: 1,
  titleFa: "القاب احترام (Titles of Respect)",
  titleEn: "Titles of Respect",
  prerequisites: [
    {
      id: "g7-1-1",
      labelFa: "تفکیک نام کوچک (first name) و نام خانوادگی (last name) از مبحث g7-1-1",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-1-3-diag-1",
      promptFa: "برای خطاب محترمانه به «آقای حسینی» کدام لقب (Mr. / Mrs. / Ms.) مناسب است؟",
      promptEn: "Which title (Mr. / Mrs. / Ms.) is accurate to respectfully address Mr. Hosseini?",
      options: ["Mr.", "Mrs.", "Ms.", "Miss."],
      correctIndex: 0,
      explanationFa: "برای همهٔ آقایان (چه مجرد و چه متأهل) پیش از نام خانوادگی از لقب Mr. استفاده می‌کنیم.",
    },
    {
      id: "g7-1-3-diag-2",
      promptFa: "اگر ندانیم خانمی مجرد است یا متأهل، کدام لقب انتخاب می‌شود؟",
      promptEn: "If we do not know whether a woman is single or married, which title should we choose?",
      options: ["Mrs.", "Miss.", "Ms.", "Mr."],
      correctIndex: 2,
      explanationFa: "هنگامی که از مجرد یا متأهل بودن خانمی اطلاعی نداریم، همیشه از لقب Ms. استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "He is my teacher Mr. Kamali.",
      fa: "او (آقا) معلم من آقای کمالی است. (مثال هم‌درس کتاب در g7-2-3: لقب Mr. پیش از نام خانوادگی همراه با He).",
      origin: "textbook",
      noteFa: "لقب Mr. همیشه با حرف بزرگ و دقیقاً پیش از نام خانوادگی آقایان قرار می‌گیرد.",
    },
    {
      en: "She is my teacher Mrs. / Ms Kamali.",
      fa: "او (خانم) معلم من خانم کمالی است. (مثال هم‌درس کتاب در g7-2-3: کاربرد Mrs. یا Ms پیش از نام خانوادگی).",
      origin: "textbook",
      noteFa: "توجه کنید در مثال منبع Ms بدون نقطه نیز آمده است؛ در تمرین‌ها هر دو شکل با نقطه و بدون نقطه پذیرفته می‌شوند.",
    },
    {
      en: "This is Mr. Ahmadi.",
      fa: "این آقای احمدی است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد Mr. پیش از نام خانوادگی آقایان.",
    },
    {
      en: "Mrs. Karimi is married.",
      fa: "خانم کریمی متأهل است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد Mrs. در معرفی خانم‌های متأهل.",
    },
    {
      en: "Miss Rezaei is a single teacher.",
      fa: "دوشیزه رضایی یک معلم مجرد است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد Miss (یا نگارش چاپی کتاب Miss.) برای خانم مجرد.",
    },
    {
      en: "Ms. Mohammadi is our new principal.",
      fa: "خانم محمدی مدیر جدید ما است (وضعیت تأهل نامشخص).",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد Ms. وقتی از مجرد یا متأهل بودن خانم اطلاعی نداریم.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما در فهرست چهار لقب احترام این درس قرار نداشت. بدون نگرانی دوباره جنسیت و وضعیت تأهل شخص جمله را بررسی کنید و از میان چهار لقب Mr. (آقایان)، Mrs. (خانم متأهل)، Miss یا Miss. (خانم مجرد) و Ms. (خانم با تأهل نامشخص) انتخاب کنید.",
  errorTaxonomy: G7_1_3_ERROR_RULES,
  specialCase: G7_1_3_SPECIAL_CASE,
  remediation: G7_1_3_REMEDIATION,
  items: G7_1_3_ITEMS,
  transferItems: G7_1_3_TRANSFER_ITEMS,
  reinforcementItems: G7_1_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: سه کارت معرفی تازه (Mr. / Mrs. / Ms.) + جملهٔ جایگاه لقب پیش از نام خانوادگی",
    instructionsFa:
      "بدون نگاه به صفحه ۵۰ کتاب دو بخش زیر را به انگلیسی بنویسید: (۱) سه کارت معرفی تازه با لقب مناسب: یک پزشک آقا با Mr.، یک خانم متأهل با Mrs.، و یک معلم خانم جدید بدون اطلاعات تأهل با Ms.؛ (۲) یک جملهٔ معرفی کامل با فعل to be که در آن یکی از القاب احترام با حرف بزرگ دقیقاً پیش از نام خانوادگی و با تطابق جنسیت درست به کار رفته باشد.",
    prompts: [
      {
        id: "g7-1-3-ret-cards",
        labelFa: "۱. سه کارت معرفی تازه (پزشک آقا با Mr.، خانم متأهل با Mrs. و معلم خانم جدید با Ms.):",
        placeholderEn: "This is Mr. Ahmadi, a doctor. Mrs. Karimi is married. Ms. Naderi is our new teacher.",
        requiredCues: [],
        targetTense: "g7-1-3-three-intro-cards",
      },
      {
        id: "g7-1-3-ret-pos",
        labelFa: "۲. جملهٔ معرفی با قرار دادن لقب احترام پیش از نام خانوادگی و تطابق جنسیت:",
        placeholderEn: "She is my teacher Ms. Kamali.",
        requiredCues: [],
        targetTense: "g7-1-3-title-position-sentence",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};
