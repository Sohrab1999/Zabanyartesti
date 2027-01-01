/**
 * ۵ تمرین اصلی پایه و میانی (`q1..q5`) برای مبحث [g12-2-3] (`grade-12:g12-2-3` — پاراگراف‌نویسی).
 * توجه: چون `quiz-seed` منبع برای این مبحث ۰ تست دارد، کل تمرین‌ها با برچسب شفاف `origin: "supplementary"`
 * و مستقیماً بر پایهٔ سه پاراگراف رسمی جزوه (`Tehran`, `Good Boss`, `Gold`) و قواعد خطوط ۱۵۷۶–۱۶۵۸ طراحی شده‌اند.
 */

import type { PracticeItem } from "../types";

export const G12_2_3_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-3-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which sentence serves as the 'Topic Sentence' of the textbook 'Gold' paragraph?",
    promptFa: "بر پایهٔ نمونه پاراگراف سوم کتاب (Gold، خط ۱۶۴۱)، کدام جمله «Topic Sentence» (چتر اصلی پاراگراف) است؟",
    cueHighlight: "موضوع (Gold) + ایدهٔ کنترل‌کننده (prized for two important features) — نه مثال جزئی و نه جمع‌بندی",
    options: [
      "Gold, a precious metal, is prized for two important features.",
      "For example, a Macedonian coin remains as untarnished today as the day it was minted.",
      "Gold is a metal.",
      "In conclusion, gold is treasured not only for its beauty but also for its utility.",
    ],
    acceptedAnswers: ["Gold, a precious metal, is prized for two important features."],
    optionErrorMap: {
      1: "g12-2-3-too-broad-or-detail-as-topic",
      2: "g12-2-3-too-broad-or-detail-as-topic",
      3: "g12-2-3-coherence-order-error",
    },
    correctReasonFa:
      "جملهٔ اول هر دو بخش موضوع (Gold) و ایدهٔ کنترل‌کننده (two important features) را پوشش می‌دهد؛ گزینهٔ دوم یک مثال جزئی، گزینهٔ سوم بیش‌ازحد کلی و گزینهٔ چهارم جملهٔ نتیجه‌گیری است.",
    fullSentenceEn: "Gold, a precious metal, is prized for two important features.",
  },
  {
    id: "g12-2-3-q2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "The small space left at the beginning of the first line of a paragraph is called ___.",
    promptFa: "مطابق بخش «ظاهر یک پاراگراف» (خط ۱۵۸۱ منبع)، به تورفتگی و فاصلهٔ ابتدای خط اول پاراگراف از حاشیه چه می‌گویند؟",
    cueHighlight: "اصطلاح انگلیسی خط ۱۵۸۱ کتاب (فاصلهٔ آغازین خط اول پاراگراف): I________n",
    acceptedAnswers: ["Indentation", "indentation"],
    itemErrorRules: [
      { errorCode: "g12-2-3-coherence-order-error", exactWrong: ["Parallelism", "Conclusion", "Unity", "Coherence"], pattern: /^(?:parallelism|conclusion|unity|coherence)$/i },
    ],
    correctReasonFa: "در خط ۱۵۸۱ کتاب آمده است که به فاصلهٔ آغازین خط اول هر پاراگراف از حاشیهٔ اصلی «Indentation» می‌گویند.",
    fullSentenceEn: "The small space left at the beginning of the first line of a paragraph is called Indentation.",
  },
  {
    id: "g12-2-3-q3",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "What is the structural role of: 'In conclusion, gold is treasured not only for its beauty but also for its utility.'?",
    promptFa: "در جدول سه جزء اصلی پاراگراف (خط ۱۵۹۳ منبع)، جملهٔ پایانی پاراگراف Gold چه نقشی دارد؟",
    cueHighlight: "آغاز با «In conclusion,» + بازگویی هر دو ویژگی زیبایی و کاربرد بدون اطلاعات جدید",
    options: [
      "Concluding Sentence (جملهٔ نتیجه‌گیری)",
      "Topic Sentence (جملهٔ موضوعی)",
      "Supporting Example (مثال جزئی پشتیبان)",
      "Thesis Statement of a 5-paragraph essay",
    ],
    acceptedAnswers: ["Concluding Sentence (جملهٔ نتیجه‌گیری)"],
    optionErrorMap: {
      1: "g12-2-3-too-broad-or-detail-as-topic",
      2: "g12-2-3-too-broad-or-detail-as-topic",
      3: "g12-2-3-coherence-order-error",
    },
    correctReasonFa:
      "این جمله با «In conclusion,» پاراگراف را می‌بندد و دو ویژگی گفته‌شده در بدنه (beauty و utility) را جمع‌بندی می‌کند؛ بنابراین Concluding Sentence است.",
    fullSentenceEn: "In conclusion, gold is treasured not only for its beauty but also for its utility.",
  },
  {
    id: "g12-2-3-q4",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the valid 'Concluding Sentence' for the 'Tehran' paragraph (air pollution, heavy traffic, high cost of living):",
    promptFa: "کدام گزینه برای جملهٔ نتیجه‌گیری پاراگراف تهران (خط ۱۶۲۷ منبع) درست است و قانون منع اطلاعات جدید را نقض نمی‌کند؟",
    cueHighlight: "جمع‌بندی همان سه دلیل گفته‌شده بدون افزودن موضوع تازه مانند موزه‌ها یا رستوران‌ها",
    options: [
      "All in all, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran.",
      "In conclusion, Tehran also has many old museums and delicious traditional restaurants.",
      "All in all, another new reason is that many tourists enjoy skiing near Tehran.",
      "For example, air pollution causes eye and throat irritation.",
    ],
    acceptedAnswers: [
      "All in all, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran.",
    ],
    optionErrorMap: {
      1: "g12-2-3-new-info-in-conclusion",
      2: "g12-2-3-new-info-in-conclusion",
      3: "g12-2-3-too-broad-or-detail-as-topic",
    },
    correctReasonFa:
      "گزینهٔ اول دقیقاً همان سه عاملِ ذکرشده در پاراگراف تهران را با «All in all,» جمع‌بندی می‌کند؛ گزینه‌های دوم و سوم اطلاعات جدیدِ ممنوعه وارد کرده‌اند.",
    fullSentenceEn:
      "All in all, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran.",
  },
  {
    id: "g12-2-3-q5",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___, gold has a lustrous beauty that is resistant to corrosion.",
    promptFa: "نخستین جملهٔ پشتیبان پاراگراف Gold (خط ۱۶۴۱ منبع) با کدام عبارت ربطِ ترتیبی آغاز می‌شود؟",
    cueHighlight: "نشانهٔ آغاز نخستین دلیل/ویژگی در پاراگراف Gold ← First of all",
    acceptedAnswers: ["First of all", "First"],
    itemErrorRules: [
      { errorCode: "g12-2-3-coherence-order-error", exactWrong: ["In conclusion", "All in all", "Finally", "Third"], pattern: /^(?:in\s+conclusion|all\s+in\s+all|finally|third)$/i },
    ],
    correctReasonFa:
      "برای معرفی نخستین جملهٔ پشتیبان از نشانهٔ ترتیبی «First of all» (یا «First») استفاده می‌شود؛ نشانه‌های پایانی مانند In conclusion فقط در آخر پاراگراف می‌آیند.",
    fullSentenceEn: "First of all, gold has a lustrous beauty that is resistant to corrosion.",
  },
];
