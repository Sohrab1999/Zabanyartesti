/**
 * تمرین‌های تقویتی (پس از بازآموزی) و انتقالی (تثبیت در بافت تازه) مبحث `[g7-3-2]`.
 * پوشش 2.14، 25%، 5/6 (با پذیرش دوگانهٔ five sixth / five sixths) و 100% / 400%.
 */

import type { PracticeItem } from "../types";

export const G7_3_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-3-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct English reading for the decimal 2.14:",
    promptFa: "خوانش درست عدد اعشاری 2.14 کدام است؟",
    cueHighlight: "پس از point هر رقم را جداگانه بخوان ← one four",
    options: [
      "two point one four",
      "two point fourteen",
      "two comma one four",
      "two dot fourteen",
    ],
    acceptedAnswers: ["two point one four"],
    optionErrorMap: {
      1: "g7-3-2-decimal-as-whole-number",
      2: "g7-3-2-decimal-as-whole-number",
      3: "g7-3-2-decimal-as-whole-number",
    },
    correctReasonFa: "برای 2.14 ممیز با point و دو رقم بعد از آن تک‌به‌تک خوانده می‌شوند: two point one four.",
    fullSentenceEn: "2.14 = two point one four",
  },
  {
    id: "g7-3-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "25% = twenty-five ___",
    promptFa: "واژهٔ مناسب برای تکمیل خوانش 25% را بنویسید:",
    cueHighlight: "واژهٔ مفرد «درصد» در پایان عبارت ← percent",
    acceptedAnswers: ["percent"],
    itemErrorRules: [
      {
        errorCode: "g7-3-2-percent-before-number",
        exactWrong: ["percents", "percent twenty-five"],
        pattern: /^(?:percents|percent\s+twenty-five)$/i,
      },
      {
        errorCode: "g7-3-2-decimal-as-whole-number",
        exactWrong: ["point", "comma"],
        pattern: /^(?:point|comma)$/i,
      },
    ],
    correctReasonFa: "در انگلیسی پس از عدد ۲۵ واژهٔ مفرد percent می‌آید: twenty-five percent.",
    fullSentenceEn: "25% = twenty-five percent",
  },
];

export const G7_3_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-3-2-tr-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Write the English reading for the fraction 5/6:",
    promptFa: "خوانش انگلیسی کسر 5/6 (پنج‌ششم) را بنویسید (صورت کتاب یا استاندارد هر دو پذیرفته است):",
    cueHighlight: "صورت عدد اصلی (five) + مخرج ترتیبی (sixth یا sixths)",
    acceptedAnswers: ["five sixth", "five sixths"],
    itemErrorRules: [
      {
        errorCode: "g7-3-2-fraction-both-cardinal",
        exactWrong: ["five six", "fifth six", "fifth sixth", "five-six"],
        pattern: /^(?:five[-\s]six|fifth\s+(?:six|sixths?))$/i,
      },
    ],
    correctReasonFa: "کسر 5/6 در کتاب five sixth و در انگلیسی استاندارد five sixths خوانده می‌شود؛ مخرج باید عدد ترتیبی باشد نه six.",
    fullSentenceEn: "5/6 = five sixth / five sixths",
  },
  {
    id: "g7-3-2-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct readings for 100% and 400% from Lesson 3:",
    promptFa: "خوانش درست 100% و 400% مطابق جدول صفحه ۶۲ کتاب کدام است؟",
    cueHighlight: "عدد کامل (one hundred / four hundred) + واژهٔ مفرد percent در پایان",
    options: [
      "one hundred percent / four hundred percent",
      "percent one hundred / percent four hundred",
      "one hundred percents / four hundred percents",
      "one hundreds percent / four hundreds percent",
    ],
    acceptedAnswers: ["one hundred percent / four hundred percent"],
    optionErrorMap: {
      1: "g7-3-2-percent-before-number",
      2: "g7-3-2-percent-before-number",
      3: "g7-3-2-percent-before-number",
    },
    correctReasonFa: "در جدول صفحه ۶۲ کتاب، 100% برابر با one hundred percent و 400% برابر با four hundred percent است (بدون s جمع روی hundred و percent).",
    fullSentenceEn: "100% = one hundred percent, 400% = four hundred percent",
  },
];
