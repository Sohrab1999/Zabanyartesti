/**
 * ماژول کامل تمرین تطبیقی مبحث [colloc-g-1] — افعال پایه‌ای در کالوکیشن‌ها
 * (Delexicalized Verbs: Make, Do, Take & Have).
 * کتاب ۱۰۰۰ کالوکیشن کاربردی (collocations) — درس ۱.
 * توجه شفاف‌سازی: درسنامهٔ اصلی فاقد متن استاتیک است و بر پایهٔ خلاصهٔ سنتزشده + محتوای تکمیلی ارائه می‌شود.
 */

import type { GrammarPracticeTopic } from "../types";
import { COLLOC_G_1_REINFORCEMENT_ITEMS, COLLOC_G_1_TRANSFER_ITEMS } from "./colloc-g-1-extra-items";
import { COLLOC_G_1_ITEMS } from "./colloc-g-1-items";
import { COLLOC_G_1_ERROR_RULES, COLLOC_G_1_REMEDIATION } from "./colloc-g-1-rules";
import { COLLOC_G_1_SPECIAL_CASE } from "./colloc-g-1-special-case";

export const COLLOC_G_1_TOPIC: GrammarPracticeTopic = {
  bookId: "collocations",
  lessonId: "colloc-g-1",
  lessonNumber: 1,
  titleFa: "افعال پایه‌ای در کالوکیشن‌ها (Make, Do, Take, Have)",
  titleEn: "Delexicalized Verbs: Make, Do, Take & Have",
  prerequisites: [
    { id: "g9-5-1", labelFa: "صرف زمان گذشتهٔ افعال بی‌قاعده (make/made, do/did, take/took, have/had)" },
    { id: "g12-1-3", labelFa: "آشنایی هم‌افزا با کالوکیشن‌های پایه دبیرستان (مبحث g12-1-3)" },
  ],
  diagnosticItems: [
    {
      id: "colloc-g-1-diag-1",
      promptFa: "کدام فعل با progress و کدام با a favor هم‌نشین است؟",
      promptEn: "Choose the natural English collocation pair:",
      options: ["make progress / do a favor", "do progress / make a favor"],
      correctIndex: 0,
      explanationFa: "make با progress (نتیجه) و do با a favor (لطف) می‌آید.",
    },
    {
      id: "colloc-g-1-diag-2",
      promptFa: "جای‌خالی را پر کنید: You have been working for three hours; let's ___ a break.",
      promptEn: "Which verb goes with a break?",
      options: ["take", "make", "do"],
      correctIndex: 0,
      explanationFa: "معیار درس برای استراحت کردن take a break است (و have a break نیز مجاز است).",
    },
    {
      id: "colloc-g-1-diag-3",
      promptFa: "در جملهٔ Good teachers ___ a positive impact on students. کدام فعل جدول درس درست است؟",
      promptEn: "Which verb goes with an impact?",
      options: ["have", "do", "take"],
      correctIndex: 0,
      explanationFa: "برای بیان «تأثیر داشتن» از کالوکیشن have an impact استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "She made significant progress in speaking fluent English.",
      fa: "او پیشرفت چشمگیری در صحبت کردنِ روان انگلیسی کرد.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ کتاب کالوکیشن‌ها (make progress).",
    },
    {
      en: "Could you do me a favor and check this report?",
      fa: "می‌شود لطفی در حقم بکنی و این گزارش را بررسی کنی؟",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ کتاب کالوکیشن‌ها (do someone a favor).",
    },
    {
      en: "We should take a short break before starting the next chapter.",
      fa: "باید پیش از شروع فصل بعدی استراحت کوتاهی بکنیم (تکمیلی: take a break).",
      origin: "supplementary",
    },
    {
      en: "Every team member must take responsibility for their own work.",
      fa: "هر عضو تیم باید مسئولیت کار خودش را بپذیرد (تکمیلی: take responsibility).",
      origin: "supplementary",
    },
    {
      en: "Let's sit down and have a chat about your plans.",
      fa: "بیایید بنشینیم و دربارهٔ برنامه‌هایت گپ بزنیم (تکمیلی: have a chat).",
      origin: "supplementary",
    },
    {
      en: "Reading daily can have a huge impact on your vocabulary.",
      fa: "مطالعهٔ روزانه می‌تواند تأثیر بزرگی بر دایرهٔ واژگان تو داشته باشد (تکمیلی: have an impact).",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. دو بررسی انجام دهید: (۱) اسم بعد از جای‌خالی با کدام فعل هم‌نشین است (make / do / take / have)؟ (۲) آیا فعل را در زمان درست جمله صرف کرده‌اید؟",
  errorTaxonomy: COLLOC_G_1_ERROR_RULES,
  specialCase: COLLOC_G_1_SPECIAL_CASE,
  remediation: COLLOC_G_1_REMEDIATION,
  items: COLLOC_G_1_ITEMS,
  transferItems: COLLOC_G_1_TRANSFER_ITEMS,
  reinforcementItems: COLLOC_G_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: make/do و take/have",
    instructionsFa:
      "بدون نگاه به درس: (۱) یک جمله یا دو جمله با کالوکیشن make و do بنویسید؛ (۲) یک جمله یا دو جمله با کالوکیشن take و have بسازید.",
    prompts: [
      {
        id: "colloc-g-1-ret-md",
        labelFa: "۱. کالوکیشن‌های make و do (مثل make progress / do homework):",
        placeholderEn: "She made significant progress. Could you do me a favor?",
        requiredCues: [],
        targetTense: "colloc-g-1-make-do",
      },
      {
        id: "colloc-g-1-ret-th",
        labelFa: "۲. کالوکیشن‌های take و have (مثل take a break / have a chat):",
        placeholderEn: "We should take a short break and have a chat.",
        requiredCues: [],
        targetTense: "colloc-g-1-take-have",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
