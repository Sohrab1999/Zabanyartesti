/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-0-1]` — الفبای انگلیسی (`The Alphabet`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۰ (مرور شروع، صفحات ۵ تا ۸).
 * نخستین مبحث پایه هفتم (`۱ / ۲۱`) و سی‌امین مبحث ثبت‌شده در رجیستری سراسری.
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_0_1_REINFORCEMENT_ITEMS, G7_0_1_TRANSFER_ITEMS } from "./g7-0-1-extra-items";
import { G7_0_1_ITEMS } from "./g7-0-1-items";
import { G7_0_1_ERROR_RULES, G7_0_1_REMEDIATION } from "./g7-0-1-rules";
import { G7_0_1_SPECIAL_CASE } from "./g7-0-1-special-case";

export const G7_0_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-0-1",
  lessonNumber: 0,
  titleFa: "الفبای انگلیسی (The Alphabet)",
  titleEn: "The Alphabet",
  prerequisites: [
    {
      id: "g7-entry",
      labelFa: "آشنایی مقدماتی با جهت نوشتار چپ‌به‌راست و بالا‌به‌پایین در خط لاتین (سطح ورود پایه هفتم)",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-0-1-diag-1",
      promptFa: "از میان حروف «a, b, e, m, o» کدام‌ها حرف صدادار (vowel) هستند؟",
      promptEn: "Which letters from 'a, b, e, m, o' are vowels?",
      options: ["a, e, o", "b, m, o"],
      correctIndex: 0,
      explanationFa:
        "پنج حرف صدادار انگلیسی دقیقاً «a, e, i, o, u» هستند؛ پس از میان این فهرست، «a, e, o» صدادار و «b, m» بی‌صدا هستند.",
    },
    {
      id: "g7-0-1-diag-2",
      promptFa: "در جملهٔ «ali is from iran.» کدام دو حرف باید با شکل بزرگ (Capital) نوشته شوند؟",
      promptEn: "Which two letters must be capitalized in 'ali is from iran.'?",
      options: ["A در Ali و I در Iran", "فقط A در ابتدای جمله (Ali)"],
      correctIndex: 0,
      explanationFa:
        "هم حرف اول جمله و نام شخص (Ali) و هم نام کشور (Iran) در انتهای جمله باید با حرف بزرگ نوشته شوند: Ali is from Iran.",
    },
  ],
  examples: [
    {
      en: "How are you?",
      fa: "همیشه اولین حرف جمله را با شکل بزرگ می‌نویسیم: H (مثال ۱ کتاب — ص ۵ تا ۸).",
      origin: "textbook",
      noteFa: "قاعدهٔ بزرگ‌نویسی حرف اول جمله در الفبای ۲۶حرفی.",
    },
    {
      en: "Ali / Hassan",
      fa: "علی / حسن — اسامی انسان‌ها با حرف بزرگ (مثال ۲ کتاب).",
      origin: "textbook",
      noteFa: "دستهٔ ۱ اسامی خاص منبع: نام اشخاص حتی در وسط جمله بزرگ نوشته می‌شود.",
    },
    {
      en: "Iran / Khorasan / Asia",
      fa: "ایران / خراسان / آسیا — کشور، شهر/استان و قاره با حرف بزرگ (مثال ۳ کتاب).",
      origin: "textbook",
      noteFa: "دستهٔ ۲ اسامی خاص منبع: نام مکان‌های جغرافیایی.",
    },
    {
      en: "Persian / Mehr",
      fa: "فارسی / مهر — نام زبان و نام ماه با حرف بزرگ (مثال ۴ کتاب).",
      origin: "textbook",
      noteFa: "دسته‌های ۳ و ۴ اسامی خاص منبع: زبان‌ها و ماه‌ها.",
    },
    {
      en: "My name is Sara.",
      fa: "اسم من سارا است. (مثال تکمیلی همسو با درس ۰ و ۱ پایه هفتم).",
      origin: "supplementary",
      noteFa: "ترکیب بزرگ‌نویسی ابتدای جمله (My) و نام شخص در انتهای جمله (Sara).",
    },
    {
      en: "We live in Shiraz.",
      fa: "ما در شیراز زندگی می‌کنیم. (مثال تکمیلی).",
      origin: "supplementary",
      noteFa: "بزرگ‌نویسی ابتدای جمله (We) و نام شهر (Shiraz).",
    },
    {
      en: "I speak English.",
      fa: "من انگلیسی صحبت می‌کنم. (مثال تکمیلی).",
      origin: "supplementary",
      noteFa: "بزرگ‌نویسی ضمیر اول‌شخص و ابتدای جمله (I) همراه با نام زبان (English).",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای شناخته‌شده تطبیق نداشت. بدون نگرانی دو نکته را دوباره چک کنید: (۱) آیا اولین حرف جمله با شکل بزرگ (Capital) نوشته شده است؟ (۲) آیا تمام اسامی خاص داخل جمله (نام شخص، کشور/شهر/قاره، زبان و ماه) با حرف بزرگ آغاز شده‌اند؟ یادآوری شفاف: در بانک تست کتاب پایه هفتم سؤالی برای درس ۰ وجود ندارد و این تمرین‌ها بر پایهٔ متن و مثال‌های صفحات ۵ تا ۸ درسنامه طراحی تکمیلی شده‌اند.",
  errorTaxonomy: G7_0_1_ERROR_RULES,
  specialCase: G7_0_1_SPECIAL_CASE,
  remediation: G7_0_1_REMEDIATION,
  items: G7_0_1_ITEMS,
  transferItems: G7_0_1_TRANSFER_ITEMS,
  reinforcementItems: G7_0_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی الفبا و بزرگ‌نویسی: اصلاح جملهٔ تازه + نوشتن جملهٔ کوتاه با اسم خاص",
    instructionsFa:
      "بدون نگاه به درسنامه دو مورد زیر را بنویسید: (۱) جملهٔ «sara was born in mehr in mashhad.» را با بزرگ‌نویسی دقیق حرف اول جمله، نام ماه و نام شهر بازنویسی کنید؛ (۲) یک جملهٔ کوتاه انگلیسی (حداقل ۳ کلمه) با حرف بزرگ ابتدا و حداقل یک اسم خاص از ۴ دستهٔ منبع بنویسید.",
    prompts: [
      {
        id: "g7-0-1-ret-fix",
        labelFa: "۱. بازنویسی صحیح جملهٔ «sara was born in mehr in mashhad.» با حروف بزرگ دقیق:",
        placeholderEn: "Sara was born in Mehr in Mashhad.",
        requiredCues: [],
        targetTense: "g7-0-1-fix-proper-sentence",
      },
      {
        id: "g7-0-1-ret-own",
        labelFa: "۲. یک جملهٔ کوتاه انگلیسی با حرف بزرگ ابتدا و حداقل یک اسم خاص (شخص، مکان، زبان یا ماه):",
        placeholderEn: "My name is Ali from Iran.",
        requiredCues: [],
        targetTense: "g7-0-1-capital-sentence",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true },
};
