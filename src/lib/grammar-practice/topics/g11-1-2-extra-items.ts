/**
 * ۲ تمرین تقویتی (Reinforcement) پس از بازآموزی و ۲ تمرین انتقالی (Transfer)
 * برای مبحث [g11-1-2] صفت‌های شمارش — کمیت‌ها (`grade-11:g11-1-2`)
 * با پوشش عین‌به‌عین تست‌های خط ۶۰ و ۶۲ `QUESTIONS_LESSON_1` و ساختارهای کنکوری `one of / both / every / a lot`.
 */

import type { PracticeItem } from "../types";

export const G11_1_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-1-2-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "There is only ________ water in the glass. Please give me some more.",
    promptFa: "تمرین تقویتی ۱ (تست واقعی درس ۱ — خط ۶۰): با وجود کلیدواژهٔ only و اسم غیرقابل‌شمارش water کدام گزینه درست است؟",
    cueHighlight: "only + a little + water (غیرقابل‌شمارش)",
    options: ["many", "much", "a few", "a little"],
    acceptedAnswers: ["a little"],
    optionErrorMap: {
      0: "g11-1-2-countable-uncountable-quantifier-swap",
      1: "g11-1-2-much-in-positive-or-a-lot-of-years",
      2: "g11-1-2-countable-uncountable-quantifier-swap",
    },
    correctReasonFa: "water غیرقابل‌شمارش است و بعد از only برای مقدار کم و مثبت، a little می‌آید (نه a few و نه much).",
    fullSentenceEn: "There is only a little water in the glass. Please give me some more.",
  },
  {
    id: "g11-1-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "One of my best students ___ (have) many books and studies ___ (a lot / a lot of).",
    promptFa: "تمرین تقویتی ۲ (تطابق one of و قید a lot — خطوط ۲۹۹ و ۳۱۱): دو پاسخ را با « / » جدا کنید (مثلاً has / a lot).",
    cueHighlight: "One of + students → has (مفرد) | studies + a lot (بدون of)",
    acceptedAnswers: ["has / a lot", "has, a lot"],
    itemErrorRules: [
      { errorCode: "g11-1-2-one-of-plural-verb-or-singular-noun", exactWrong: ["have / a lot", "have, a lot", "have / a lot of"] },
      { errorCode: "g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun", exactWrong: ["has / a lot of", "has, a lot of"] },
    ],
    correctReasonFa: "بعد از One of با وجود اسم جمع، فعل مفرد (has) می‌آید و پس از فعل studies چون اسمی نیامده، قید a lot (بدون of) درست است.",
    fullSentenceEn: "One of my best students has many books and studies a lot.",
  },
];

export const G11_1_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-1-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Both of my brothers ___ doctors, and every pencil in his case ___ a different color.",
    promptFa: "تمرین انتقالی ۱ (برگرفته از خطوط ۳۲۳ و ۳۳۵ منبع — تقابل both و every): کدام جفت فعل درست است؟",
    cueHighlight: "Both of my brothers → are (جمع) | every pencil → has (مفرد)",
    options: ["are / has", "is / has", "are / have", "is / have"],
    acceptedAnswers: ["are / has"],
    optionErrorMap: {
      1: "g11-1-2-one-of-plural-verb-or-singular-noun",
      2: "g11-1-2-one-of-plural-verb-or-singular-noun",
      3: "g11-1-2-one-of-plural-verb-or-singular-noun",
    },
    correctReasonFa: "طبق نکات ص ۲۶ کتاب، both با اسم جمع و فعل جمع (are) و each/every با اسم مفرد و فعل مفرد (has) به کار می‌روند.",
    fullSentenceEn: "Both of my brothers are doctors, and every pencil in his case has a different color.",
  },
  {
    id: "g11-1-2-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "I wonder how Jack is. I haven't seen him for ________.",
    promptFa: "تمرین انتقالی ۲ (تست واقعی درس ۱ — خط ۶۲): برای بیان «چند ماه» (معنای مثبت با اسم جمع) کدام گزینه درست است؟",
    cueHighlight: "a few + months (جمع قابل‌شمارش، معنای «چند ماه»)",
    options: ["few month", "a few months", "few months", "a few month"],
    acceptedAnswers: ["a few months"],
    optionErrorMap: {
      0: "g11-1-2-few-vs-a-few-and-only-very-mismatch",
      2: "g11-1-2-few-vs-a-few-and-only-very-mismatch",
      3: "g11-1-2-countable-uncountable-quantifier-swap",
    },
    correctReasonFa: "برای بیان «چند ماه» هم به معنای مثبت (a few) نیاز داریم و هم اسم بعد از a few باید جمع قابل‌شمارش (months) باشد.",
    fullSentenceEn: "I wonder how Jack is. I haven't seen him for a few months.",
  },
];
