/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-4-1] — سؤال پرسیدن با کلمات پرسشی (Wh Questions).
 * پایه نهم · grade-9 (Prospect 3) · درس ۴ (Services، صفحات ۷۰ و ۷۱ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_4_1_REINFORCEMENT_ITEMS, G9_4_1_TRANSFER_ITEMS } from "./g9-4-1-extra-items";
import { G9_4_1_ITEMS } from "./g9-4-1-items";
import { G9_4_1_ERROR_RULES, G9_4_1_REMEDIATION } from "./g9-4-1-rules";
import { G9_4_1_SPECIAL_CASE } from "./g9-4-1-special-case";

export const G9_4_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-4-1",
  lessonNumber: 4,
  titleFa: "سؤال پرسیدن با کلمات پرسشی",
  titleEn: "Wh Questions",
  prerequisites: [
    { id: "g7-6-1", labelFa: "پرسش با Where و What از مبحث g7-6-1" },
    { id: "g9-1-2", labelFa: "سؤالی کردن فعل to be از مبحث g9-1-2" },
    { id: "g9-3-1", labelFa: "سؤالی کردن حال ساده با do/does از مبحث g9-3-1" },
  ],
  diagnosticItems: [
    {
      id: "g9-4-1-diag-1",
      promptFa: "کدام جملهٔ سؤالی با How many درست است؟",
      promptEn: "Which question with How many is correct?",
      options: ["How many books do you have?", "How many do you have books?"],
      correctIndex: 0,
      explanationFa: "کلمهٔ How many جزء دسته اول (اسم‌گیر) است؛ پس اسم books بلافاصله بعد از آن می‌آید.",
    },
    {
      id: "g9-4-1-diag-2",
      promptFa: "در تبدیل They saw him yesterday. به سؤال با When، چه اتفاقی برای saw و yesterday می‌افتد؟",
      promptEn: "In converting They saw him yesterday. to a When question, what happens to saw and yesterday?",
      options: ["saw به see ساده تبدیل و yesterday حذف می‌شود", "saw و yesterday هر دو بدون تغییر باقی می‌مانند"],
      correctIndex: 0,
      explanationFa: "پس از فعل کمکی did فعل اصلی ساده می‌شود (see) و بخش پاسخ (yesterday) حذف می‌گردد.",
    },
  ],
  examples: [
    { en: "There is a book on the table. -> What is there on the table?", fa: "چه چیزی روی میز است؟ (دسته دوم — شیء)", origin: "textbook" },
    { en: "They saw him yesterday. -> When did they see him?", fa: "او را کی دیدند؟ (دسته دوم — زمان و گذشته با did)", origin: "textbook" },
    { en: "My father is at home. -> Where is he?", fa: "او کجاست؟ (دسته دوم — مکان)", origin: "textbook" },
    { en: "He is Mr Irani. -> Who is he?", fa: "او کیست؟ (دسته دوم — شخص)", origin: "textbook" },
    { en: "She has two sisters. -> How many sisters does she have?", fa: "او چند خواهر دارد؟ (دسته اول اسم‌گیر — مثال تکمیلی)", origin: "supplementary" },
    { en: "He drinks a little milk. -> How much milk does he drink?", fa: "او چقدر شیر می‌نوشد؟ (دسته اول — غیرقابل‌شمارش، تکمیلی)", origin: "supplementary" },
    { en: "This is Ali's bag. -> Whose bag is this?", fa: "این کیف مال کیست؟ (دسته اول — مالکیت، تکمیلی)", origin: "supplementary" },
    { en: "The clever boy won the prize. -> Which boy won the prize?", fa: "کدام پسر جایزه را برد؟ (دسته اول — صفت حذفی، تکمیلی)", origin: "supplementary" },
    { en: "He drives slowly. -> How does he drive?", fa: "او چگونه رانندگی می‌کند؟ (دسته دوم — قید حالت، تکمیلی)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. این ۴ گام را چک کنید: (۱) کلمهٔ پرسشی متناسب، (۲) اگر از دسته اول (How many / How much / Whose / Which) بود آوردن اسم بلافاصله پس از آن، (۳) فعل کمکی پیش از فاعل و ساده کردن فعل پس از do/does/did، (۴) حذف بخش پاسخ.",
  errorTaxonomy: G9_4_1_ERROR_RULES,
  specialCase: G9_4_1_SPECIAL_CASE,
  remediation: G9_4_1_REMEDIATION,
  items: G9_4_1_ITEMS,
  transferItems: G9_4_1_TRANSFER_ITEMS,
  reinforcementItems: G9_4_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: ساخت سؤال از دسته اول و دسته دوم",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) یک سؤال تازه از دسته اول اسم‌گیر (با How many، How much، Whose یا Which + اسم) بسازید؛ (۲) یک سؤال از دسته دوم (با What، When، Where، Who یا How + فعل کمکی) بنویسید.",
    prompts: [
      {
        id: "g9-4-1-ret-g1",
        labelFa: "۱. سؤال دسته اول (How many / How much / Whose / Which + اسم):",
        placeholderEn: "How many books do you have?",
        requiredCues: [],
        targetTense: "g9-4-1-group1-question",
      },
      {
        id: "g9-4-1-ret-g2",
        labelFa: "۲. سؤال دسته دوم (What / When / Where / Who / How + فعل کمکی):",
        placeholderEn: "When did they see him?",
        requiredCues: [],
        targetTense: "g9-4-1-group2-question",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 2, requireSpecialCase: true },
};
