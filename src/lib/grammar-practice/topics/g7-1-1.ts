/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-1-1]` — معرفی خود (`Introducing Yourself`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۱ (صفحات ۴۹ و ۵۰).
 * چهارمین مبحث پایه هفتم (`۴ / ۲۱`) و سی‌وسومین مبحث ثبت‌شده در رجیستری سراسری.
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_1_1_REINFORCEMENT_ITEMS, G7_1_1_TRANSFER_ITEMS } from "./g7-1-1-extra-items";
import { G7_1_1_ITEMS } from "./g7-1-1-items";
import { G7_1_1_ERROR_RULES, G7_1_1_REMEDIATION } from "./g7-1-1-rules";
import { G7_1_1_SPECIAL_CASE } from "./g7-1-1-special-case";

export const G7_1_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-1-1",
  lessonNumber: 1,
  titleFa: "معرفی خود (Introducing Yourself)",
  titleEn: "Introducing Yourself",
  prerequisites: [
    {
      id: "g7-0-1",
      labelFa: "بزرگ‌نویسی حروف اول اسامی خاص (نام و نام خانوادگی) و ضمیر I از مبحث g7-0-1",
    },
    {
      id: "g7-0-3",
      labelFa: "تفکیک ضمیر فاعلی I و صفات ملکی My و Your پیش از اسم از مبحث g7-0-3",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-1-1-diag-1",
      promptFa: "در نام «Hassan Lotfi» کدام بخش first name (نام کوچک) و کدام بخش last name (نام خانوادگی) است؟",
      promptEn: "In «Hassan Lotfi», which part is the first name and which part is the last name?",
      options: [
        "Hassan نام کوچک و Lotfi نام خانوادگی است",
        "Lotfi نام کوچک و Hassan نام خانوادگی است",
        "هر دو بخش نام خانوادگی هستند",
      ],
      correctIndex: 0,
      explanationFa: "در انگلیسی نام کوچک (first name) اول و نام خانوادگی (last name / family name / surname) دوم می‌آید.",
    },
    {
      id: "g7-1-1-diag-2",
      promptFa: "شکل مخفف درست عبارت «What is» کدام است؟",
      promptEn: "Which is the accurate contraction of «What is»?",
      options: ["What's", "Whats'", "What'is", "Whats"],
      correctIndex: 0,
      explanationFa: "حرف i در فعل is حذف می‌شود و آپاستروف دقیقاً قبل از s قرار می‌گیرد: What's.",
    },
  ],
  examples: [
    {
      en: "What is your first name?",
      fa: "اسم شما چیست؟ (مثال عینی بلوک مثال‌های صفحه ۴۹ کتاب).",
      origin: "textbook",
      noteFa: "برای پرسیدن فقط نام کوچک از first name و فعل is استفاده می‌کنیم.",
    },
    {
      en: "What is your last name?",
      fa: "فامیلی شما چیست؟ (مثال عینی بلوک مثال‌های صفحه ۴۹ کتاب).",
      origin: "textbook",
      noteFa: "برای پرسیدن فقط نام خانوادگی می‌توان از last name یا family name یا surname استفاده کرد.",
    },
    {
      en: "I am Hassan Lotfi.",
      fa: "من حسن لطفی هستم. (مثال صریح بلوک متن صفحه ۴۹: Hassan = first name و Lotfi = last name).",
      origin: "textbook",
      noteFa: "الگوی معرفی کامل خود با I am و نام و نام خانوادگی.",
    },
    {
      en: "What is your name? / What's your name?",
      fa: "اسم و فامیل شما چیست؟ (نکتهٔ صفحه ۴۹ کتاب دربارهٔ شکل کامل و مخفف What's).",
      origin: "textbook",
      noteFa: "What's مخفف دقیق What is است و هر دو صورت کاملاً صحیح‌اند.",
    },
    {
      en: "My first name is Reza and my last name is Karimi.",
      fa: "نام کوچک من رضا و نام خانوادگی من کریمی است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای تفکیک روشن نام کوچک و نام خانوادگی در پاسخ با My.",
    },
    {
      en: "What's your family name? — It's Ahmadi.",
      fa: "نام خانوادگی شما چیست؟ — احمدی است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای تمرین مترادف family name همراه با شکل مخفف What's.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما در الگوی خطاهای شناخته‌شده قرار نگرفت. بدون نگرانی سه نکتهٔ کلیدی معرفی خود را دوباره چک کنید: (۱) در سؤال بعد از What حتماً فعل is یا مخفف درست 's آمده باشد؛ (۲) بین first name (نام کوچک) و last / family name / surname (نام خانوادگی) هماهنگی وجود داشته باشد؛ (۳) در پاسخ دربارهٔ خودت، your به My تبدیل شده باشد.",
  errorTaxonomy: G7_1_1_ERROR_RULES,
  specialCase: G7_1_1_SPECIAL_CASE,
  remediation: G7_1_1_REMEDIATION,
  items: G7_1_1_ITEMS,
  transferItems: G7_1_1_TRANSFER_ITEMS,
  reinforcementItems: G7_1_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: کارت معرفی همکلاسی جدید + مکالمهٔ پرسش و پاسخ نام و فامیل",
    instructionsFa:
      "بدون نگاه به صفحه ۴۹ کتاب دو بخش زیر را به انگلیسی بنویسید: (۱) کارت معرفی یک همکلاسی جدید با تفکیک دقیق First name و Last name (یا Family name / Surname) در قالب جملهٔ معرفی کامل؛ (۲) یک مکالمهٔ کوتاه شامل پرسش نام یا فامیل با What is یا What's و پاسخ درست با My ... is ... یا I am / I'm.",
    prompts: [
      {
        id: "g7-1-1-ret-card",
        labelFa: "۱. کارت معرفی همکلاسی جدید با تفکیک First name و Last name:",
        placeholderEn: "My first name is Reza and my last name is Karimi.",
        requiredCues: [],
        targetTense: "g7-1-1-classmate-intro-card",
      },
      {
        id: "g7-1-1-ret-dialogue",
        labelFa: "۲. مکالمهٔ کوتاه پرسش و پاسخ نام یا فامیل (با What's/What is و تبدیل your به My):",
        placeholderEn: "What's your last name? My last name is Ahmadi.",
        requiredCues: [],
        targetTense: "g7-1-1-name-dialogue",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true },
};
