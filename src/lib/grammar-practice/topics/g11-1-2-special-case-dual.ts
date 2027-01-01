/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ ۲ برای مبحث [g11-1-2] (`grade-11:g11-1-2`):
 * ۱۲ اسم دارای معنای دوگانهٔ قابل‌شمارش/غیرقابل‌شمارش در جدول صفحهٔ ۲۸ (خطوط ۳۵۴–۳۷۵):
 * work, food, time, room, play, chicken, light, glass, hair, iron, paper, wood.
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_1_2_SC_DUAL_NOUNS: SpecialCaseModule = {
  id: "g11-1-2-sc-dual-meaning-nouns",
  titleFa: "مورد ویژه ۲: ۱۲ اسم با معنای دوگانه (time / room / paper / glass / hair / work — ص ۲۸)",
  sourceRefFa: "برگرفته از نکتهٔ مهم ۴ و جدول ۱۲ اسم با معانی دوگانه صفحهٔ ۲۸ (خطوط ۳۵۴–۳۷۵) در src/data/grade-11/grammar.ts",
  generalRuleFa:
    "در معنای کلی یا ماده، واژه‌هایی مانند time (وقت)، room (فضا)، paper (کاغذ)، glass (شیشه)، hair (موی سر) و work (کار) غیرقابل‌شمارش‌اند و با much / some / a little می‌آیند.",
  specialConditionFa:
    "طبق جدول صفحهٔ ۲۸ منبع، همین ۱۲ اسم در معنای دوم خود قابل‌شمارش می‌شوند و می‌توانند a/an یا -s جمع و کمیت‌سنج‌هایی مانند many / a few بگیرند: time (دفعه)، room (اتاق)، paper (روزنامه)، glass (لیوان)، hair (تار مو)، work (اثر هنری)، play (نمایشنامه)، chicken (مرغ زنده)، light (چراغ)، iron (اتو)، wood (جنگل) و food (خوراک).",
  generalLabelFa: "معنای غیرقابل‌شمارش (ماده / مفهوم کلی):",
  specialLabelFa: "معنای قابل‌شمارش (شیء / واحد مشخص):",
  comparisons: [
    {
      generalEn: "I don't have much time. / This table is made of glass.",
      specialEn: "I visited Shiraz three times. / He drank a glass of water.",
      noteFa: "time در معنای «وقت» غیرشمارشی (much time) و در معنای «دفعه» شمارشی جمع (times) است؛ glass در معنای «شیشه» غیرشمارشی و در معنای «لیوان» شمارشی است.",
      origin: "supplementary",
    },
    {
      generalEn: "Her hair is black. / There isn't much room in the car.",
      specialEn: "I found two hairs in my soup. / There are three rooms in this house.",
      noteFa: "مثال‌های تکمیلی معانی دوگانهٔ ص ۲۸: hair (موی سر ↔ تار مو) و room (فضا ↔ اتاق).",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g11-1-2-sc2-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "How ___ times did you call him, and how ___ time do we have now?",
    promptFa: "تست تشخیص معنای دوگانهٔ time / times (جدول ص ۲۸): کدام جفت کمیت‌سنج دقیق است؟",
    cueHighlight: "times (دفعه — جمع قابل‌شمارش) → many | time (وقت — غیرشمارشی) → much",
    options: ["many / much", "much / many", "many / many", "much / much"],
    acceptedAnswers: ["many / much"],
    optionErrorMap: {
      1: "g11-1-2-countable-uncountable-quantifier-swap",
      2: "g11-1-2-countable-uncountable-quantifier-swap",
      3: "g11-1-2-countable-uncountable-quantifier-swap",
    },
    correctReasonFa:
      "در بخش اول times جمع است و معنی «دفعه/بار» می‌دهد پس How many times درست است؛ در بخش دوم time مفرد غیرقابل‌شمارش به معنی «وقت» است پس How much time می‌آید.",
    fullSentenceEn: "How many times did you call him, and how much time do we have now?",
  },
  focusedHintFa:
    "به شکل و معنای اسم دقت کنید: times (جمع = دفعه) قابل‌شمارش است و many می‌گیرد؛ اما time (مفرد = وقت) غیرقابل‌شمارش است و much می‌گیرد.",
  consolidationItems: [
    {
      id: "g11-1-2-sc2-c1",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "There isn't ___ room in this small car, though the house has three big ___.",
      promptFa: "تثبیت ۱ (تفکیک room در معنای «فضا» در برابر «اتاق» — ص ۲۸):",
      cueHighlight: "room (فضا، غیرشمارشی) → much | three big rooms (اتاق، شمارشی جمع)",
      options: ["much / rooms", "many / room", "much / room", "many / rooms"],
      acceptedAnswers: ["much / rooms"],
      optionErrorMap: {
        1: "g11-1-2-countable-uncountable-quantifier-swap",
        2: "g11-1-2-countable-uncountable-quantifier-swap",
        3: "g11-1-2-countable-uncountable-quantifier-swap",
      },
      correctReasonFa:
        "در بخش اول room به معنی «فضا/جا» غیرقابل‌شمارش است (isn't much room) و در بخش دوم پس از three به معنی «اتاق» قابل‌شمارش جمع (three big rooms) است.",
      fullSentenceEn: "There isn't much room in this small car, though the house has three big rooms.",
    },
    {
      id: "g11-1-2-sc2-c2",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "I need some ___ to write on, and he bought two ___ and found a ___ on his jacket.",
      promptFa: "تثبیت ۲ (تفکیک paper کاغذ/روزنامه و hair تار مو — ص ۲۸):",
      cueHighlight: "some paper (کاغذ) | two papers (روزنامه) | a hair (یک تار مو)",
      options: ["paper / papers / hair", "papers / paper / hairs", "paper / paper / hairs", "a paper / papers / hair"],
      acceptedAnswers: ["paper / papers / hair"],
      optionErrorMap: {
        1: "g11-1-2-countable-uncountable-quantifier-swap",
        2: "g11-1-2-countable-uncountable-quantifier-swap",
        3: "g11-1-2-countable-uncountable-quantifier-swap",
      },
      correctReasonFa:
        "paper در معنای «کاغذ» غیرقابل‌شمارش (some paper)، در معنای «روزنامه» قابل‌شمارش (two papers) و hair در معنای «یک تار مو» قابل‌شمارش مفرد (a hair) است.",
      fullSentenceEn: "I need some paper to write on, and he bought two papers and found a hair on his jacket.",
    },
  ],
};
