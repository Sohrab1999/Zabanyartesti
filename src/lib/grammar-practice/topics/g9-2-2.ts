/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-2-2] — بیان مالکیت انسان و اشیاء (Possession: 's and of).
 * پایه نهم · grade-9 (Prospect 3) · درس ۲ (Travel، صفحات ۴۵ و ۴۶ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_2_2_REINFORCEMENT_ITEMS, G9_2_2_TRANSFER_ITEMS } from "./g9-2-2-extra-items";
import { G9_2_2_ITEMS } from "./g9-2-2-items";
import { G9_2_2_ERROR_RULES, G9_2_2_REMEDIATION } from "./g9-2-2-rules";
import { G9_2_2_SPECIAL_CASE } from "./g9-2-2-special-case";

export const G9_2_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-2-2",
  lessonNumber: 2,
  titleFa: "بیان مالکیت انسان و اشیاء",
  titleEn: "Possession: 's and of",
  prerequisites: [
    { id: "g7-4-2", labelFa: "آشنایی پایه با مالکیت 's از مبحث g7-4-2" },
    { id: "g9-1-4", labelFa: "جمع بستن اسامی با -s از مبحث g9-1-4" },
  ],
  diagnosticItems: [
    {
      id: "g9-2-2-diag-1",
      promptFa: "کدام ترکیب برای «پایه‌های میز» درست‌تر است؟",
      promptEn: "Which phrase is correct for the legs of the table?",
      options: ["The legs of the table", "The table's legs"],
      correctIndex: 0,
      explanationFa: "برای تعلق شیء به شیء بی‌جان (میز و پایه‌هایش) از of استفاده می‌کنیم: The legs of the table.",
    },
    {
      id: "g9-2-2-diag-2",
      promptFa: "تفاوت معنایی Dog's collar و Dogs' collars در چیست؟",
      promptEn: "What is the difference between Dog's collar and Dogs' collars?",
      options: ["اولی یک سگ (مفرد) و دومی چند سگ (جمع)", "اولی شیء بی‌جان و دومی انسان"],
      correctIndex: 0,
      explanationFa: "آپاستروف پیش از s ('s) نشانگر مالک مفرد و آپاستروف پس از s (') نشانگر مالک جمع است.",
    },
  ],
  examples: [
    { en: "Dog's collar / Dogs' collars", fa: "قلادهٔ سگ (مفرد با 's) و قلاده‌های سگ‌ها (جمع فقط با ') (ص ۴۵)", origin: "textbook" },
    { en: "Sister's backpack / Sisters' backpacks", fa: "کوله‌پشتی خواهر (مفرد) و کوله‌پشتی‌های خواهران (جمع) (ص ۴۵)", origin: "textbook" },
    { en: "What is the name of that street?", fa: "اسم آن خیابان چیست؟ — کاربرد of برای اشیاء (ص ۴۶)", origin: "textbook" },
    { en: "I'm on the roof of the house.", fa: "من روی پشت‌بام خانه هستم. (ص ۴۶)", origin: "textbook" },
    { en: "The door of the class / The legs of the table", fa: "تعلق شیء به شیء با ترتیب هم‌جهت فارسی (ص ۴۶)", origin: "textbook" },
    { en: "Charles's book / Charles' book", fa: "اسم مفرد خاص مختوم به s (هر دو شکل پذیرفتنی است) (ص ۴۵)", origin: "textbook" },
    { en: "Ali's brother / Ali's book", fa: "مالکیت انسان همیشه با 's، نه of (مثال تکمیلی)", origin: "supplementary" },
    { en: "The students' books", fa: "کتاب‌های دانش‌آموزان — جمع مختوم به s فقط با آپاستروف (مثال تکمیلی)", origin: "supplementary" },
    { en: "The windows of the room / Iran's history", fa: "تقابل شیء بی‌جان (of) و کشور ('s) (مثال تکمیلی)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. دو سؤال بپرسید: (۱) مالک انسان/حیوان است ('s) یا شیء بی‌جان (of)؟ (۲) اگر جاندار است، مفرد است ('s) یا جمعِ مختوم به s (')؟",
  errorTaxonomy: G9_2_2_ERROR_RULES,
  specialCase: G9_2_2_SPECIAL_CASE,
  remediation: G9_2_2_REMEDIATION,
  items: G9_2_2_ITEMS,
  transferItems: G9_2_2_TRANSFER_ITEMS,
  reinforcementItems: G9_2_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: مالکیت جاندار ('s و ') در برابر شیء بی‌جان (of)",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) یک ترکیب مالکیتی برای انسان/حیوان مفرد ('s) و یک ترکیب برای اسم جمعِ -s-دار فقط با آپاستروف (') بنویسید؛ (۲) یک ترکیب مالکیتی شیء به شیء با الگوی the + جزء + of + the/that + کل بسازید.",
    prompts: [
      {
        id: "g9-2-2-ret-gen",
        labelFa: "۱. ترکیب مالکیتی مفرد ('s) و جمعِ -s-دار (فقط '):",
        placeholderEn: "Ali's brother and the students' books",
        requiredCues: [],
        targetTense: "g9-2-2-genitive-pair",
      },
      {
        id: "g9-2-2-ret-of",
        labelFa: "۲. ترکیب مالکیتی شیء به شیء با of:",
        placeholderEn: "the windows of the room",
        requiredCues: [],
        targetTense: "g9-2-2-of-object",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
