/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-2-3] — پاراگراف‌نویسی (نگارش درس دوم و سوم)
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۲ (`grammar.ts` خطوط ۱۵۵۶–۱۶۶۰)
 * سومین و آخرین مبحث درس ۲ (`۳ / ۳`) و هفتمین و آخرین مبحث درسنامه‌ای پایه دوازدهم (`۷ / ۷` در `grammar.ts`؛ بیست‌وهفتمین مبحث کل سیستم).
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_2_3_REINFORCEMENT_ITEMS, G12_2_3_TRANSFER_ITEMS } from "./g12-2-3-extra-items";
import { G12_2_3_ADVANCED_ITEMS } from "./g12-2-3-items-advanced";
import { G12_2_3_CORE_ITEMS } from "./g12-2-3-items-core";
import { G12_2_3_ERROR_RULES, G12_2_3_REMEDIATION } from "./g12-2-3-rules";
import { G12_2_3_SPECIAL_CASE_TOPIC_POS_THESIS } from "./g12-2-3-special-case-topic-pos-thesis";
import { G12_2_3_SPECIAL_CASE_UNITY_COHERENCE } from "./g12-2-3-special-case-unity-coherence";

export const G12_2_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-2-3",
  lessonNumber: 2,
  titleFa: "پاراگراف‌نویسی — نگارش درس دوم و سوم (Paragraph Writing)",
  titleEn: "Paragraph Writing",
  prerequisites: [
    { id: "g12-1-4", labelFa: "کلمات ربط همپایه‌ساز و جفتی برای ساخت انسجام (Coherence) و موازنه (Parallelism)" },
    { id: "g12-2-1", labelFa: "ضمایر موصولی برای پیوند روان جملات پشتیبان بدون تکرار اضافی" },
  ],
  diagnosticItems: [
    {
      id: "g12-2-3-diag-1",
      promptFa: "در پاراگراف «Gold» منبع، جملهٔ «In conclusion, gold is treasured not only for its beauty but also for its utility.» کدام جزء پاراگراف است؟",
      promptEn: "Identify the role of: 'In conclusion, gold is treasured not only for its beauty but also for its utility.'",
      options: ["Concluding Sentence", "Topic Sentence"],
      correctIndex: 0,
      explanationFa: "آغاز با «In conclusion,» و جمع‌بندی دو ویژگی گفته‌شده در بدنه (beauty و utility) نشانهٔ قطعی Concluding Sentence است.",
    },
    {
      id: "g12-2-3-diag-2",
      promptFa: "آیا مجازیم در جملهٔ نتیجه‌گیری (Concluding Sentence) یک دلیل یا اطلاعات کاملاً جدید اضافه کنیم؟",
      promptEn: "Can we introduce brand-new information in a Concluding Sentence?",
      options: ["خیر — آوردن اطلاعات جدید در نتیجه‌گیری ممنوع است", "بله — بهتر است یک دلیل تازه در پایان اضافه شود"],
      correctIndex: 0,
      explanationFa: "مطابق خط ۱۶۱۶ منبع، در هیچ جملهٔ پایانی نباید اطلاعاتی آورد که پیش‌تر در بدنهٔ پاراگراف مطرح نشده باشد.",
    },
    {
      id: "g12-2-3-diag-3",
      promptFa: "به فاصلهٔ آغازین خط اول پاراگراف از حاشیه در انگلیسی چه می‌گویند؟",
      promptEn: "What is the space at the start of the first line of a paragraph called?",
      options: ["Indentation", "Parallelism"],
      correctIndex: 0,
      explanationFa: "طبق خط ۱۵۸۱ منبع، تورفتگی آغاز خط اول هر پاراگراف «Indentation» نام دارد.",
    },
  ],
  examples: [
    {
      en: "I do not like to live in Tehran, because of its air pollution, heavy traffic and high cost of living. -> All in all, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran.",
      fa: "نمونه پاراگراف ۱ منبع (Tehran، خط ۱۶۲۷): Topic Sentence سه دلیل را فهرست می‌کند و Concluding Sentence همان سه دلیل را بدون اطلاعات تازه جمع‌بندی می‌نماید.",
      origin: "textbook",
      noteFa: "جملات پشتیبان با نشانه‌های «In addition,» و «The third reason is...» به ترتیب منطقی چیده شده‌اند.",
    },
    {
      en: "There are three important qualities necessary in a good boss. -> The most important is fairness. -> The second important quality is leadership. -> The third factor is that the boss acts with consistency. -> Indeed, I would hire a boss with these characteristics for myself.",
      fa: "نمونه پاراگراف ۲ منبع (Good Boss، خط ۱۶۳۴): ترتیب منطقی سه‌گانه + ضمایر ارجاعی (This allows / That way / these characteristics) برای Coherence.",
      origin: "textbook",
      noteFa: "موضوع: a good boss | ایدهٔ کنترل‌کننده: three important qualities.",
    },
    {
      en: "Gold, a precious metal, is prized for two important features. -> First of all, gold has a lustrous beauty... -> Another important characteristic of gold is its usefulness to industry and science. -> In conclusion, gold is treasured not only for its beauty but also for its utility.",
      fa: "نمونه پاراگراف ۳ منبع (Gold، خط ۱۶۴۱ با تصحیح ویرگول بدل پس از Gold): دو ویژگی + مثال عینی (Macedonian coin, astronauts' suits) + موازنه در نتیجه‌گیری.",
      origin: "textbook",
      noteFa: "ابزارهای Coherence در این پاراگراف: First of all, Therefore, For example, Another, In conclusion و parallelism.",
    },
    {
      en: "Unity violation (DROP): Silver is also used to make spoons and forks in many factories.",
      fa: "مثال تقابلی تکمیلی برای «پیوستگی (Unity)»: جمله‌ای دربارهٔ نقره خارج از چتر «دو ویژگی طلا» است و باید حذف شود.",
      origin: "supplementary",
      noteFa: "خط ۱۶۵۲ منبع: تمام جملات پشتیبان باید دقیقاً در خدمت Topic Sentence باشند.",
    },
    {
      en: "New-info violation (NOT): In conclusion, Tehran also has many old museums and delicious traditional restaurants.",
      fa: "مثال تقابلی تکمیلی برای «منع اطلاعات جدید در نتیجه‌گیری»: با وجود نام Tehran، هم اطلاعات تازه است و هم با جهت منفی پاراگراف ناسازگار است.",
      origin: "supplementary",
      noteFa: "خط ۱۶۱۶ منبع: آوردن اطلاعات جدید در Concluding Sentence ممنوع است.",
    },
  ],
  ambiguousFallbackFa:
    "سه راهنمای کلیدی نگارش پاراگراف در آزمون‌های نهایی و کنکور: (۱) چون کل تمرین‌های این مبحث کاملاً ساختاریافته و قاعده‌محور طراحی شده‌اند، در کلوزتست نشانه‌های انسجام معادل‌های دقیق (مانند First of all / First یا All in all / In conclusion / To sum up و In addition / Moreover / Furthermore) همگی پذیرفته می‌شوند؛ (۲) رایج‌ترین مکان Topic Sentence آغاز پاراگراف است ولی در الگوی استقرایی می‌تواند وسط یا پایان بیاید؛ (۳) این تمرین‌ها تسلط ساختاری بر پاراگراف را می‌سنجند و برای انشای آزاد، بازبینی معلم مکمل است.",
  errorTaxonomy: G12_2_3_ERROR_RULES,
  specialCases: [G12_2_3_SPECIAL_CASE_TOPIC_POS_THESIS, G12_2_3_SPECIAL_CASE_UNITY_COHERENCE],
  remediation: G12_2_3_REMEDIATION,
  items: [...G12_2_3_CORE_ITEMS, ...G12_2_3_ADVANCED_ITEMS],
  transferItems: G12_2_3_TRANSFER_ITEMS,
  reinforcementItems: G12_2_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی ساختار پاراگراف: Topic Sentence، Supporting Sentence منسجم و Concluding Sentence بدون اطلاعات جدید",
    instructionsFa:
      "سه جملهٔ استاندارد انگلیسی برای اسکلت یک پاراگراف منسجم بنویسید: (۱) یک Topic Sentence با موضوع مشخص + ایدهٔ کنترل‌کننده (بدون For example یا کلی‌گویی مبهم)؛ (۲) یک Supporting Sentence همراه با نشانهٔ ارتباط معنایی (First of all / In addition / For example / Therefore)؛ (۳) یک Concluding Sentence با نشانهٔ پایانی (All in all / In conclusion / Indeed) که همان ایدهٔ اصلی را بدون اطلاعات جدید جمع‌بندی کند.",
    prompts: [
      { id: "g12-2-3-ret-topic", labelFa: "۱. جملهٔ موضوعی (Topic Sentence) دارای موضوع + ایدهٔ کنترل‌کننده:", placeholderEn: "There are three important qualities necessary in a good boss.", requiredCues: [], targetTense: "g12-2-3-topic-sentence" },
      { id: "g12-2-3-ret-support", labelFa: "۲. جملهٔ پشتیبان با ابزار ارتباط معنایی (First of all / In addition / For example / Therefore):", placeholderEn: "First of all, gold has a lustrous beauty that is resistant to corrosion.", requiredCues: [], targetTense: "g12-2-3-supporting-coherence" },
      { id: "g12-2-3-ret-conclude", labelFa: "۳. جملهٔ نتیجه‌گیری (All in all / In conclusion / Indeed) بدون آوردن اطلاعات جدید:", placeholderEn: "In conclusion, gold is treasured not only for its beauty but also for its utility.", requiredCues: [], targetTense: "g12-2-3-concluding-sentence" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};
