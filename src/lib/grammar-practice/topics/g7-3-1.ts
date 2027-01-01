/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-3-1]` — اعداد اصلی و ترتیبی (`Cardinal & Ordinal Numbers`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۳ (صفحات ۶۰ و ۶۱).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_3_1_REINFORCEMENT_ITEMS, G7_3_1_TRANSFER_ITEMS } from "./g7-3-1-extra-items";
import { G7_3_1_ITEMS } from "./g7-3-1-items";
import { G7_3_1_ERROR_RULES, G7_3_1_REMEDIATION } from "./g7-3-1-rules";
import { G7_3_1_SPECIAL_CASE } from "./g7-3-1-special-case";

export const G7_3_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-3-1",
  lessonNumber: 3,
  titleFa: "اعداد اصلی و ترتیبی",
  titleEn: "Cardinal & Ordinal Numbers",
  prerequisites: [
    {
      id: "g7-0-1",
      labelFa: "شناخت الفبای انگلیسی و املای پایهٔ واژه‌ها از مبحث g7-0-1",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-3-1-diag-1",
      promptFa: "برای بیان «تعداد کتاب‌ها» از عدد اصلی (three) استفاده می‌کنیم یا عدد ترتیبی (third)؟",
      promptEn: "To state the number of books (تعداد), do we use 'three' or 'third'?",
      options: ["three (عدد اصلی برای بیان تعداد)", "third (عدد ترتیبی برای بیان رتبه و تاریخ)"],
      correctIndex: 0,
      explanationFa: "برای شمارش تعداد اشیا از اعداد اصلی (Cardinal: one, two, three) و برای رتبه یا تاریخ از اعداد ترتیبی (Ordinal: first, second, third) استفاده می‌کنیم.",
    },
    {
      id: "g7-3-1-diag-2",
      promptFa: "عدد 21 به حروف انگلیسی چگونه نوشته می‌شود؟",
      promptEn: "How is the number 21 written in English words?",
      options: ["twenty-one (با خط‌تیره و بدون کلمهٔ and)", "twenty and one (با کلمهٔ and بین دو رقم)"],
      correctIndex: 0,
      explanationFa: "در انگلیسی بین ده‌تایی و یکان کلمهٔ and نمی‌آوریم و دو بخش را با خط‌تیره به هم وصل می‌کنیم: twenty-one.",
    },
  ],
  examples: [
    {
      en: "21 = twenty-one",
      fa: "بیست و یک",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۶۱ کتاب: اتصال ده‌تایی و یکان با خط‌تیره و بدون کلمهٔ and.",
    },
    {
      en: "22 = twenty-two",
      fa: "بیست و دو",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۶۱ کتاب: الگوی ده‌تایی + خط‌تیره + یکان.",
    },
    {
      en: "23 = twenty-three",
      fa: "بیست و سه",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۶۱ کتاب: نوشتار استاندارد اعداد دورقمی اصلی.",
    },
    {
      en: "1st = first, 2nd = second, 3rd = third",
      fa: "یکم، دوم، سوم",
      origin: "supplementary",
      noteFa: "سه عدد ترتیبی کاملاً بی‌قاعده که پسوند -th نمی‌گیرند.",
    },
    {
      en: "5th = fifth, 12th = twelfth",
      fa: "پنجم، دوازدهم",
      origin: "supplementary",
      noteFa: "در ۵م و ۱۲م پیش از افزودن th، حروف ve به f تبدیل می‌شوند (نه fiveth و نه twelveth).",
    },
    {
      en: "21st = twenty-first",
      fa: "بیست‌ویکم",
      origin: "supplementary",
      noteFa: "در اعداد ترتیبی مرکب (۲۱م به بعد) ده‌تایی ساده می‌ماند و فقط رقم یکان ترتیبی می‌شود.",
    },
    {
      en: "40 = forty",
      fa: "چهل",
      origin: "supplementary",
      noteFa: "املای رسمی عدد ۴۰ بدون حرف u است: forty (در برابر fourteen = ۱۴).",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. بدون نگرانی گام‌به‌گام بررسی کنید: (۱) مشخص کنید به عدد اصلی (تعداد) نیاز دارید یا عدد ترتیبی (رتبه/تاریخ)؛ (۲) ده‌تایی و یکان را جداگانه بررسی کنید و بدون کلمهٔ and با خط‌تیره (-) به هم وصل کنید.",
  errorTaxonomy: G7_3_1_ERROR_RULES,
  specialCase: G7_3_1_SPECIAL_CASE,
  remediation: G7_3_1_REMEDIATION,
  items: G7_3_1_ITEMS,
  transferItems: G7_3_1_TRANSFER_ITEMS,
  reinforcementItems: G7_3_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: نوشتن تاریخ و رتبهٔ جدید با اعداد ترتیبی به حروف انگلیسی",
    instructionsFa:
      "بدون نگاه به صفحات ۶۰ و ۶۱ کتاب دو عبارت انگلیسی (حداقل ۳ واژه) با اعداد ترتیبی به حروف بنویسید: (۱) یک تاریخ یا روز جدید با عدد ترتیبی مرکب (مانند the thirty-first day یا the twenty-first of May)؛ (۲) یک عبارت رتبهٔ جدید با عدد ترتیبی پایه ۱ تا ۱۲ (مانند the fifth student یا the twelfth page).",
    prompts: [
      {
        id: "g7-3-1-ret-date",
        labelFa: "۱. تاریخ یا روز جدید با عدد ترتیبی مرکب به حروف (مانند the thirty-first day):",
        placeholderEn: "the thirty-first day",
        requiredCues: [],
        targetTense: "g7-3-1-compound-ordinal-date",
      },
      {
        id: "g7-3-1-ret-rank",
        labelFa: "۲. عبارت رتبه با عدد ترتیبی پایه ۱ تا ۱۲ به حروف (مانند the fifth student):",
        placeholderEn: "the fifth student",
        requiredCues: [],
        targetTense: "g7-3-1-rank-ordinal-phrase",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};
