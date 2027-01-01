/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه برای مبحث [g11-1-1] (`grade-11:g11-1-1`):
 * تلهٔ شمارش‌پذیری فارسی/انگلیسی (خط ۹۹) + ۶ اسم به‌ظاهر جمع با فعل مفرد (صفحهٔ ۲۴، خطوط ۱۲۴–۱۳۷).
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_1_1_SPECIAL_CASES: readonly SpecialCaseModule[] = [
  {
    id: "g11-1-1-sc-persian-trap-and-s-nouns",
    titleFa: "مورد ویژه: تلهٔ شمارش‌پذیری فارسی/انگلیسی و ۶ اسم -sدارِ مفرد (news / mathematics / physics)",
    sourceRefFa: "برگرفته از نکتهٔ تفاوت فارسی/انگلیسی (خط ۹۹) و جدول ۶ اسم به‌ظاهر جمع صفحهٔ ۲۴ (خطوط ۱۲۴–۱۳۷) در src/data/grade-11/grammar.ts",
    generalRuleFa:
      "در حالت عمومی، اسامی قابل شمارشِ مختوم به -s جمع هستند و فعل جمع (are / were / have) می‌گیرند؛ مانند books یا pens.",
    specialConditionFa:
      "دو استثنای پرتکرار منبع: (۱) ۶ اسم جدول صفحهٔ ۲۴ (news, mathematics, physics, economics, gymnastics, mumps) با وجود پایان -s غیرقابل‌شمارش و مفردند و همیشه فعل مفرد (is / was / has) می‌گیرند؛ (۲) واژه‌هایی مانند information, advice, furniture, homework, traffic, help, clothing, baggage با اینکه در فارسی جمع بسته می‌شوند، در انگلیسی غیرقابل‌شمارش‌اند و نه a/an می‌گیرند و نه -s جمع.",
    generalLabelFa: "اسم قابل شمارش جمع (فعل جمع):",
    specialLabelFa: "اسم -sدارِ غیرقابل‌شمارش (فعل مفرد):",
    comparisons: [
      {
        generalEn: "There are some books.",
        specialEn: "Sadly, there isn't any good news about your son.",
        noteFa: "مثال رسمی خط ۱۳۶ منبع: news با وجود -s غیرقابل‌شمارش و مفرد است و با فعل مفرد isn't می‌آید.",
        origin: "textbook",
      },
      {
        generalEn: "He has two pens.",
        specialEn: "Mathematics is very useful.",
        noteFa: "مقایسهٔ تکمیلی بر پایهٔ جدول ص ۲۴: نام رشتهٔ Mathematics با -s پایان می‌یابد اما فعل مفرد is می‌گیرد.",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "g11-1-1-sc-diag",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Physics ___ difficult, and he gave me two ___ of ___.",
      promptFa: "گزینهٔ دقیق را با رعایت فعل مفرد برای Physics و جمع بستن واحد شمارش (نه advice) انتخاب کنید:",
      cueHighlight: "Physics → is | two + pieces + of + advice",
      options: [
        "is / pieces / advice",
        "are / pieces / advice",
        "is / piece / advices",
        "are / pieces / advices",
      ],
      acceptedAnswers: ["is / pieces / advice"],
      optionErrorMap: {
        1: "g11-1-1-plural-verb-with-uncountable-or-news",
        2: "g11-1-1-pluralizing-noun-instead-of-measure-unit",
        3: "g11-1-1-pluralizing-uncountable",
      },
      correctReasonFa:
        "Physics از ۶ اسم -sدارِ مفرد ص ۲۴ است و فعل مفرد is می‌گیرد؛ پس از two واحد شمارش جمع می‌شود (pieces) اما اسم غیرقابل‌شمارش advice بدون -s می‌ماند.",
      fullSentenceEn: "Physics is difficult, and he gave me two pieces of advice.",
    },
    focusedHintFa:
      "دقت کنید: Physics از ۶ اسم به‌ظاهر جمع جدول ص ۲۴ است پس فعل مفرد (is) می‌خواهد؛ و بعد از عدد two باید واحد شمارش جمع شود (pieces) در حالی که اسم غیرقابل‌شمارش advice هرگز -s جمع نمی‌گیرد.",
    consolidationItems: [
      {
        id: "g11-1-1-sc-c1",
        difficulty: "hard",
        format: "mcq",
        origin: "supplementary",
        promptEn: "Which sentence correctly fixes: \"There are good news and many furnitures in this room.\"?",
        promptFa: "تثبیت ۱: جملهٔ اصلاح‌شدهٔ دقیق را با رعایت غیرقابل‌شمارش‌بودن news و furniture انتخاب کنید:",
        cueHighlight: "There is good news + a lot of furniture",
        options: [
          "There is good news and a lot of furniture in this room.",
          "There are good news and a lot of furniture in this room.",
          "There is a good news and many furnitures in this room.",
          "There is good news and many furnitures in this room.",
        ],
        acceptedAnswers: ["There is good news and a lot of furniture in this room."],
        optionErrorMap: {
          1: "g11-1-1-plural-verb-with-uncountable-or-news",
          2: "g11-1-1-pluralizing-uncountable",
          3: "g11-1-1-pluralizing-uncountable",
        },
        correctReasonFa:
          "هر دو اسم news و furniture در انگلیسی غیرقابل‌شمارش‌اند؛ بنابراین با فعل مفرد There is و بدون -s جمع یا a/many به کار می‌روند.",
        fullSentenceEn: "There is good news and a lot of furniture in this room.",
      },
      {
        id: "g11-1-1-sc-c2",
        difficulty: "medium",
        format: "mcq",
        origin: "supplementary",
        promptEn: "Economics ___ a very interesting field, and we need more ___ about it.",
        promptFa: "تثبیت ۲: ترکیب اسم -sدارِ مفرد Economics (ص ۲۴) با اسم غیرقابل‌شمارش information:",
        cueHighlight: "Economics + is | more + information (بدون -s)",
        options: [
          "is / information",
          "are / informations",
          "is / informations",
          "are / information",
        ],
        acceptedAnswers: ["is / information"],
        optionErrorMap: {
          1: "g11-1-1-plural-verb-with-uncountable-or-news",
          2: "g11-1-1-pluralizing-uncountable",
          3: "g11-1-1-plural-verb-with-uncountable-or-news",
        },
        correctReasonFa:
          "Economics نام رشتهٔ تحصیلی (مفرد ← is) و information غیرقابل‌شمارش است و هرگز به‌شکل informations جمع بسته نمی‌شود.",
        fullSentenceEn: "Economics is a very interesting field, and we need more information about it.",
      },
      {
        id: "g11-1-1-sc-c3",
        difficulty: "medium",
        format: "mcq",
        origin: "supplementary",
        promptEn: "Before the exam, our teacher gave us ___ useful ___ and some ___ to do.",
        promptFa: "تثبیت ۳: شمارش advice با واحد شمارش (a piece of) و حفظ مفردبودن homework:",
        cueHighlight: "a piece of + advice | some + homework",
        options: [
          "a piece of / advice / homework",
          "an / advice / homeworks",
          "a / advices / homework",
          "pieces / advices / homeworks",
        ],
        acceptedAnswers: ["a piece of / advice / homework"],
        optionErrorMap: {
          1: "g11-1-1-pluralizing-uncountable",
          2: "g11-1-1-pluralizing-uncountable",
          3: "g11-1-1-pluralizing-noun-instead-of-measure-unit",
        },
        correctReasonFa:
          "هر دو کلمهٔ advice و homework غیرقابل‌شمارش‌اند؛ برای شمارش advice از واحد شمارش a piece of استفاده می‌کنیم و homework بدون -s می‌آید.",
        fullSentenceEn: "Before the exam, our teacher gave us a piece of useful advice and some homework to do.",
      },
    ],
  },
];
