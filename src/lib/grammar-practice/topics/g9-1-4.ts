/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-1-4] — There is/are، صفات اشاره و جمع بستن اسامی.
 * پایه نهم · grade-9 (Prospect 3) · درس ۱ (صفحات ۲۷ تا ۳۰ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_1_4_REINFORCEMENT_ITEMS, G9_1_4_TRANSFER_ITEMS } from "./g9-1-4-extra-items";
import { G9_1_4_ITEMS } from "./g9-1-4-items";
import { G9_1_4_ERROR_RULES, G9_1_4_REMEDIATION } from "./g9-1-4-rules";
import { G9_1_4_SPECIAL_CASE } from "./g9-1-4-special-case";

export const G9_1_4_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-1-4",
  lessonNumber: 1,
  titleFa: "There is/are، صفات اشاره و جمع بستن اسامی",
  titleEn: "There is / There are, Demonstratives & Plurals",
  prerequisites: [
    { id: "g7-2-1", labelFa: "آشنایی پایه با صفات اشاره (This/That/These/Those) از مبحث g7-2-1" },
    { id: "g7-5-3", labelFa: "جایگاه صفت از مبحث g7-5-3" },
    { id: "g8-5-1", labelFa: "پرسش با Is/Are there...? از مبحث g8-5-1" },
  ],
  diagnosticItems: [
    {
      id: "g9-1-4-diag-1",
      promptFa: "برای اسم غیرقابل‌شمارش water کدام جمله درست است؟",
      promptEn: "Which sentence is correct for the uncountable noun water?",
      options: ["Is there any water in the jug?", "Are there any water in the jug?"],
      correctIndex: 0,
      explanationFa: "اسم‌های غیرقابل‌شمارش (مثل water و money) همیشه مفرد محسوب می‌شوند و با Is there می‌آیند.",
    },
    {
      id: "g9-1-4-diag-2",
      promptFa: "شکل جمع کلمات box، watch و radio به ترتیب کدام است؟",
      promptEn: "Which plural sequence is correct for box, watch, and radio?",
      options: ["boxes / watches / radios", "boxs / watchs / radioes"],
      correctIndex: 0,
      explanationFa: "پس از x و ch پسوند -es می‌آید (boxes, watches)، اما radio استثناست و فقط -s می‌گیرد (radios).",
    },
  ],
  examples: [
    { en: "There is an eraser / a computer in the classroom.", fa: "یک پاک‌کن/کامپیوتر در کلاس هست. (ص ۲۷)", origin: "textbook" },
    { en: "Are there fifty books in your library?", fa: "آیا پنجاه کتاب در کتابخانه‌ات هست؟ (ص ۲۷)", origin: "textbook" },
    { en: "Is there any water in the jug?", fa: "آیا آب در کوزه هست؟ — غیرقابل‌شمارش با فعل مفرد (ص ۲۷)", origin: "textbook" },
    { en: "This is a toy car. / That money is in my pocket.", fa: "مثال صفات اشارهٔ نزدیک و دور مفرد (ص ۲۸)", origin: "textbook" },
    { en: "These boys are my brothers. / Those men play ping pong very well.", fa: "مثال صفات اشارهٔ نزدیک و دور جمع (ص ۲۸)", origin: "textbook" },
    { en: "He is polite. / He is a kind boy.", fa: "دو جایگاه اصلی صفت؛ صفت هرگز جمع بسته نمی‌شود. (ص ۲۹)", origin: "textbook" },
    { en: "There isn't any milk in the glass.", fa: "هیچ شیری در لیوان نیست. (مثال تکمیلی)", origin: "supplementary" },
    { en: "These boxes are heavy.", fa: "این جعبه‌ها سنگین هستند. (مثال تکمیلی)", origin: "supplementary" },
    { en: "apples (/z/) / dishes (/iz/) / radios (/z/)", fa: "تکمیل تلفظ ردیف آخر جدول کتاب و استثنای radios (مثال تکمیلی)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. ابتدا مفرد/جمع و قابل‌شمارش/غیرقابل‌شمارش بودن اسم را مشخص کنید، سپس حروف پایانی اسم جمع (ch/sh/x/s/o) و استثنای radios را بررسی کنید.",
  errorTaxonomy: G9_1_4_ERROR_RULES,
  specialCase: G9_1_4_SPECIAL_CASE,
  remediation: G9_1_4_REMEDIATION,
  items: G9_1_4_ITEMS,
  transferItems: G9_1_4_TRANSFER_ITEMS,
  reinforcementItems: G9_1_4_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: جفت There is/are و تشخیص سه تلفظ جمع (-s/-es)",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) دو جمله با There is/are بنویسید (یکی با اسم غیرقابل‌شمارش مثل water یا milk و یکی با اسم جمع قابل‌شمارش)؛ (۲) حداقل دو اسم جمع معتبر (مثل books, pens, boxes, dishes, radios) همراه با تلفظ پایانی (/s/، /z/ یا /iz/) بنویسید.",
    prompts: [
      {
        id: "g9-1-4-ret-there",
        labelFa: "۱. جمله با There is (غیرقابل‌شمارش) و جمله با There are (جمع):",
        placeholderEn: "There isn't any milk in the glass. There are two radios on the table.",
        requiredCues: [],
        targetTense: "g9-1-4-there-pair",
      },
      {
        id: "g9-1-4-ret-sounds",
        labelFa: "۲. نوشتن اسامی جمع و تشخیص تلفظ پایانی (/s/، /z/، /iz/):",
        placeholderEn: "maps /s/, teachers /z/, dishes /iz/",
        requiredCues: [],
        targetTense: "g9-1-4-plural-sounds",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 2, requireSpecialCase: true },
};
