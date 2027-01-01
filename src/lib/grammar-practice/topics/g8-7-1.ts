/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-7-1] — سرگرمی‌ها و وقت آزاد (Hobbies & Free Time).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۷ (صفحات ۶۶ تا ۷۰).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_7_1_REINFORCEMENT_ITEMS, G8_7_1_TRANSFER_ITEMS } from "./g8-7-1-extra-items";
import { G8_7_1_ITEMS } from "./g8-7-1-items";
import { G8_7_1_ERROR_RULES, G8_7_1_REMEDIATION } from "./g8-7-1-rules";
import { G8_7_1_SPECIAL_CASE } from "./g8-7-1-special-case";

export const G8_7_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-7-1",
  lessonNumber: 7,
  titleFa: "سرگرمی‌ها و وقت آزاد",
  titleEn: "Hobbies & Free Time",
  prerequisites: [
    { id: "g8-2-2", labelFa: "ساخت پرسش بله/خیر با Do you...? برای پرسش Do you have any hobbies? از مبحث g8-2-2" },
    { id: "g8-3-2", labelFa: "آشنایی با افزودن -ing به فعل‌ها برای ساخت Verb-ing از مبحث g8-3-2" },
    { id: "g8-6-1", labelFa: "استفاده از عبارت جایگزین How about ...? برای پرسش برگشتی از مبحث g8-6-1" },
  ],
  diagnosticItems: [
    {
      id: "g8-7-1-diag-1",
      promptFa: "در جملهٔ «I enjoy ___ the web.» کدام شکل فعل درست است؟",
      promptEn: "Which verb form is correct in 'I enjoy ___ the web.'?",
      options: ["searching (شکل -ingدار پس از enjoy)", "search یا to search"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ صفحهٔ ۷۰ کتاب، بعد از enjoy و love فعل بعدی به شکل Verb-ing می‌آید: I enjoy searching the web.",
    },
    {
      id: "g8-7-1-diag-2",
      promptFa: "در جملهٔ روش اول «I ___ movies as a hobby.» کدام شکل فعل درست است؟",
      promptEn: "Which verb form is correct in 'I ___ movies as a hobby.'?",
      options: ["watch (فعل سادهٔ حال ساده)", "watching (فعل -ingدار بدون enjoy/love)"],
      correctIndex: 0,
      explanationFa: "در الگوی روش اول (as a hobby) بدون enjoy یا love از فعل سادهٔ زمان حال استفاده می‌کنیم: I watch movies as a hobby.",
    },
  ],
  examples: [
    { en: "What do you do in your free time?", fa: "در وقت آزادت چه کاری انجام می‌دهی؟ (ص ۶۶)", origin: "textbook" },
    { en: "What do you like to do in your free time?", fa: "در وقت آزادت دوست داری چه کاری انجام بدهی؟ (ص ۶۶)", origin: "textbook" },
    { en: "I watch movies as a hobby.", fa: "من به عنوان سرگرمی فیلم می‌بینم. (روش اول — ص ۶۷)", origin: "textbook" },
    { en: "I play football as a hobby.", fa: "من به عنوان سرگرمی فوتبال بازی می‌کنم. (روش اول — ص ۶۷)", origin: "textbook" },
    { en: "I take photos as a hobby.", fa: "من به عنوان سرگرمی عکس می‌گیرم. (روش اول — ص ۶۷)", origin: "textbook" },
    { en: "I love reading.", fa: "من عاشق خواندن هستم. (روش دوم — ص ۶۹)", origin: "textbook" },
    { en: "I love riding a bicycle.", fa: "من عاشق دوچرخه‌سواری هستم. (حذف e در riding — ص ۶۹)", origin: "textbook" },
    { en: "I love running.", fa: "من عاشق دویدن هستم. (تشدید n در running — ص ۶۹)", origin: "textbook" },
    { en: "Do you have any hobbies? — Yes, listening to stories on the radio.", fa: "آیا سرگرمی‌هایی دارید؟ — بله، گوش دادن به داستان‌های رادیو. (ص ۷۰)", origin: "textbook" },
    { en: "What's your hobby? — I enjoy searching the web.", fa: "سرگرمی شما چیست؟ — من از جستجو در اینترنت لذت می‌برم. (ص ۷۰)", origin: "textbook" },
    { en: "Do you like reading? — Yes, very much.", fa: "آیا خواندن را دوست دارید؟ — بله، خیلی زیاد. (ص ۷۰)", origin: "textbook" },
    { en: "He enjoys playing tennis.", fa: "او از تنیس بازی کردن لذت می‌برد. (مثال تکمیلی)", origin: "supplementary" },
    { en: "She loves working in the garden.", fa: "او عاشق کار کردن در باغ است. (مثال تکمیلی از جدول ۱۸ فعالیت)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. بررسی کنید آیا در جمله فعل enjoy یا love هست (نیاز به Verb-ing) یا ساختار as a hobby به کار رفته است (نیاز به فعل سادهٔ حال ساده).",
  errorTaxonomy: G8_7_1_ERROR_RULES,
  specialCase: G8_7_1_SPECIAL_CASE,
  remediation: G8_7_1_REMEDIATION,
  items: G8_7_1_ITEMS,
  transferItems: G8_7_1_TRANSFER_ITEMS,
  reinforcementItems: G8_7_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: گفت‌وگوی کوتاه سرگرمی با I enjoy ... و پرسش برگشتی How about you?",
    instructionsFa:
      "بدون نگاه به صفحات ۶۶ تا ۷۰ کتاب، سرگرمی خودتان را در ۲ بخش بنویسید: (۱) یک جمله با الگوی I enjoy + Verb-ing؛ (۲) پرسش برگشتی استاندارد از مخاطب با عبارت How about you?",
    prompts: [
      {
        id: "g8-7-1-ret-enjoy",
        labelFa: "۱. بیان سرگرمی خودتان با ساختار I enjoy + Verb-ing:",
        placeholderEn: "I enjoy reading books and playing tennis.",
        requiredCues: [],
        targetTense: "g8-7-1-enjoy-hobby",
      },
      {
        id: "g8-7-1-ret-how-about",
        labelFa: "۲. برگرداندن سؤال به طرف مقابل با How about you?:",
        placeholderEn: "How about you?",
        requiredCues: [],
        targetTense: "g8-7-1-how-about-you",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
