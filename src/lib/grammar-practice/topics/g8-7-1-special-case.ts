/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-7-1] (صفحات ۶۶ تا ۷۰ کتاب):
 * انحصار Verb-ing پس از enjoy در برابر دوصورتی بودن like + تقابل روش اول (as a hobby) و روش دوم (enjoy/love + -ing).
 */

import type { SpecialCaseModule } from "../types";

export const G8_7_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-7-1-sc-enjoy-ing-vs-like-and-as-a-hobby",
  titleFa: "مورد ویژه: انحصار enjoy + -ing در برابر like و تقابل روش ۱ با روش ۲",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۷، صفحات ۶۶ و ۷۰: دو روش بیان سرگرمی و مثال‌های like)",
  generalRuleFa:
    "در روش دوم بیان سرگرمی، فعل‌های enjoy و love به دنبال خود فعل با پسوند -ing می‌گیرند؛ اما در روش اول از فعل ساده همراه با as a hobby استفاده می‌کنیم.",
  specialConditionFa:
    "شرط ویژهٔ کتاب: (۱) پس از enjoy منحصراً شکل Verb-ing مجاز است (enjoy searching ✓، enjoy to search ✗)؛ (۲) فعل like در خود کتاب هم با Verb-ing آمده (Do you like reading?) و هم با to + فعل ساده (What do you like to do in your free time?)؛ (۳) بدون enjoy/love/like، در ساختار as a hobby فعل اصلی ساده می‌ماند.",
  generalLabelFa: "روش اول (فعل ساده + as a hobby) و دوصورتی بودن like:",
  specialLabelFa: "انحصار enjoy + Verb-ing در روش دوم:",
  comparisons: [
    {
      generalEn: "I watch movies as a hobby.",
      specialEn: "I enjoy searching the web. (NOT enjoy to search)",
      noteFa: "در جدول صفحهٔ ۷۰ کتاب، روش اول با فعل ساده (watch) و روش دوم با enjoy/love + Verb-ing (searching / reading) آمده است.",
      origin: "textbook",
    },
    {
      generalEn: "What do you like to do? / Do you like reading?",
      specialEn: "I enjoy reading. (only -ing after enjoy)",
      noteFa: "در کتاب، like هم با to do (صفحه ۶۶) و هم با reading (صفحه ۷۰) دیده می‌شود، اما enjoy همیشه فقط Verb-ing می‌گیرد.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g8-7-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the sentence that uses 'enjoy' accurately according to Lesson 7:",
    promptFa: "مطابق جدول صفحهٔ ۷۰ کتاب، کدام جمله با فعل enjoy از نظر دستوری کاملاً درست است؟",
    cueHighlight: "به یاد داشته باشید enjoy فقط با Verb-ing می‌آید و هرگز to نمی‌گیرد",
    options: [
      "I enjoy reading.",
      "I enjoy to read.",
      "I enjoy read.",
      "I reading as a hobby.",
    ],
    acceptedAnswers: ["I enjoy reading."],
    optionErrorMap: {
      1: "g8-7-1-base-or-to-verb-after-enjoy",
      2: "g8-7-1-base-or-to-verb-after-enjoy",
      3: "g8-7-1-ing-directly-after-subject-in-as-a-hobby",
    },
    correctReasonFa: "بعد از enjoy تنها شکل -ingدار فعل درست است: I enjoy reading.",
    fullSentenceEn: "I enjoy reading.",
  },
  focusedHintFa:
    "یادآوری: پس از enjoy -> فقط Verb-ing | در الگوی as a hobby (بدون enjoy/love) -> فقط فعل ساده (I play tennis as a hobby.).",
  consolidationItems: [
    {
      id: "g8-7-1-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "Choose the correct sentence in Method 1 (as a hobby):",
      promptFa: "تثبیت ۱ (تقابل روش اول و دوم): کدام جمله با ساختار «as a hobby» دقیق و بدون خطا است؟",
      cueHighlight: "در روش اول فعل enjoy یا love وجود ندارد؛ پس فعل اصلی چگونه می‌آید؟",
      options: [
        "I watch movies as a hobby.",
        "I watching movies as a hobby.",
        "I enjoy watch movies.",
        "I enjoy to watch movies.",
      ],
      acceptedAnswers: ["I watch movies as a hobby."],
      optionErrorMap: {
        1: "g8-7-1-ing-directly-after-subject-in-as-a-hobby",
        2: "g8-7-1-base-or-to-verb-after-enjoy",
        3: "g8-7-1-base-or-to-verb-after-enjoy",
      },
      correctReasonFa: "در روش اول بیان سرگرمی، فعل ساده (watch) همراه با as a hobby می‌آید.",
      fullSentenceEn: "I watch movies as a hobby.",
    },
    {
      id: "g8-7-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Convert to Method 2: I play tennis as a hobby. -> I enjoy ___ tennis.",
      promptFa: "تثبیت ۲ (تبدیل به روش دوم در بافت تازه): جملهٔ «I play tennis as a hobby.» را با شکل درست فعل پس از enjoy کامل کنید:",
      cueHighlight: "با تبدیل الگوی as a hobby به الگوی enjoy، شکل فعل play باید به چه صورتی تغییر کند؟",
      acceptedAnswers: ["playing"],
      itemErrorRules: [
        { errorCode: "g8-7-1-base-or-to-verb-after-enjoy", exactWrong: ["play", "to play", "plays"], pattern: /^(?:to\s+play|plays?)$/i },
      ],
      correctReasonFa: "با تغییر الگو به I enjoy ...، فعل play باید پسوند -ing بگیرد: I enjoy playing tennis.",
      fullSentenceEn: "I enjoy playing tennis.",
    },
  ],
};
