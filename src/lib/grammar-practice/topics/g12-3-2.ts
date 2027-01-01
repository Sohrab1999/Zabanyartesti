/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-3-2] — مجهول افعال ناقص، افعال ناقص در گذشته و ضرب‌المثل‌ها
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۳
 * دومین و آخرین مبحث درس ۳ (`۲ / ۲` درس ۳؛ `۹ / ۹` پایه دوازدهم — بیست‌ونهمین مبحث کل سیستم).
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_3_2_REINFORCEMENT_ITEMS, G12_3_2_TRANSFER_ITEMS } from "./g12-3-2-extra-items";
import { G12_3_2_ADVANCED_ITEMS } from "./g12-3-2-items-advanced";
import { G12_3_2_CORE_ITEMS } from "./g12-3-2-items-core";
import { G12_3_2_ERROR_RULES, G12_3_2_REMEDIATION } from "./g12-3-2-rules";
import { G12_3_2_SPECIAL_CASE_HAVE_TO_ACTIVE_CONTRAST } from "./g12-3-2-special-case-have-to-active-contrast";
import { G12_3_2_SPECIAL_CASE_PARALLEL_PHRASAL } from "./g12-3-2-special-case-parallel-phrasal";

export const G12_3_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-3-2",
  lessonNumber: 3,
  titleFa: "مجهول افعال ناقص، افعال ناقص در گذشته و ضرب‌المثل‌ها (Modal Passive, Past Modals & Proverbs)",
  titleEn: "Modal Passive, Past Modals & Proverbs",
  prerequisites: [
    { id: "l4-g2", labelFa: "کاربرد و معنای پایهٔ افعال ناقص در پایه دهم (can, may, must, should)" },
    { id: "g12-1-1", labelFa: "اصول کلی جملات معلوم و مجهول و شکل سوم افعال بی‌قاعده (P.P.)" },
  ],
  diagnosticItems: [
    {
      id: "g12-3-2-diag-1",
      promptFa: "جای خالی را با توجه به فاعل غیرکنندهٔ «Some useful information» (تست خط ۵۵ منبع) کامل کنید:",
      promptEn: "Some useful information ___ (can / find) at the beginning of the book.",
      options: ["can be found", "must found"],
      correctIndex: 0,
      explanationFa: "در مجهول افعال ناقص، حضور «be» میان فعل ناقص و شکل سوم الزامی است (`can be found`) و `must found` همیشه غلط است.",
    },
    {
      id: "g12-3-2-diag-2",
      promptFa: "کدام گزینه از نظر ساختار مجهول افعال ناقص غلط است؟ (برگرفته از تست‌های ۶۳ و ۶۶ منبع)",
      promptEn: "Which sentence contains the 'Modal + be + V1' error?",
      options: ["A new house could be build.", "A new house must be built and given to the workers."],
      correctIndex: 0,
      explanationFa: "پس از `Modal + be` هرگز شکل ساده (`build`) نمی‌آید؛ همیشه شکل سوم (`built`) الزامی است.",
    },
    {
      id: "g12-3-2-diag-3",
      promptFa: "در جملهٔ خط ۵۷ منبع («You really ___ TV too much because it may harm your vision.»)، کدام گزینه درست است؟",
      promptEn: "Choose the active advice form for subject 'You':",
      options: ["should not watch", "must be watched"],
      correctIndex: 0,
      explanationFa: "چون «You» خودش تماشا می‌کند، جمله معلوم است و برای توصیه از «should not watch» استفاده می‌شود.",
    },
  ],
  examples: [
    {
      en: "The principal should call the parents. → The parents should be called (by the principal).",
      fa: "بلوک ۸ منبع (`g12-1-1` خطوط ۳۰۲–۳۰۳): الگوی پایهٔ تبدیل معلوم به مجهول با افعال ناقص (`Object + Modal + be + P.P.`).",
      origin: "textbook",
      noteFa: "فهرست ۹ فعل ناقص بلوک ۸: can, could, may, might, should, must, have to, has to, had to.",
    },
    {
      en: "Some useful information on how to use this dictionary can be found at the beginning of the book.",
      fa: "تست خط ۵۵ ص ۱۴۹ منبع: مجهول افعال ناقص برای فاعل غیرکننده در برابر تلهٔ `must found`.",
      origin: "textbook",
      noteFa: "دو خط قرمز تستی: `Modal + P.P.` بدون `be` و `Modal + be + V1` همیشه غلط‌اند.",
    },
    {
      en: "Something should be done about global warming, or some types of animals will die out.",
      fa: "سؤال رسمی امتحان نهایی خرداد ۱۴۰۱ (خط ۳۱ منبع جامع): مجهول با فعل ناقص برای فاعل نامعین `Something`.",
      origin: "textbook",
      noteFa: "توضیح کلید امتحان نهایی: مجهول با افعال ناقص (`should be + شکل سوم فعل`).",
    },
    {
      en: "I believe that this discussion must be put an end to before something serious happens.",
      fa: "تست خط ۵۸ ص ۱۴۹ منبع: مجهول عبارت فعلی حرف‌اضافه‌دار با حفظ «an end to» و الزام قوی «must».",
      origin: "textbook",
      noteFa: "در مجهول عبارات ترکیبی، حروف اضافهٔ وابسته در انتهای عبارت حذف نمی‌شوند.",
    },
    {
      en: "I believe more apartments must be built and given to the workers.",
      fa: "تست کنکوری خط ۶۶ ص ۱۵۰ منبع: مجهول دوفعلی موازی با «and» (`be` یک بار + هر دو فعل `P.P.`).",
      origin: "textbook",
      noteFa: "گزینهٔ `be built and give` به‌دلیل نداشتن موازنهٔ P.P. در فعل دوم غلط است.",
    },
    {
      en: "Renewable energy should be used more widely. | Solar panels can be installed on the roofs of houses.",
      fa: "مثال‌های تکمیلی همسو با موضوع درس ۳ (`Renewable Energy`).",
      origin: "supplementary",
      noteFa: "تکمیلی؛ دو زیرمحور `Past Modals` (ص ۱۴۶–۱۴۸) و `Proverbs` (ص ۱۲۴–۱۲۸) تا ورود متن رسمی چاپی خارج از ارزیابی اجباری‌اند.",
    },
  ],
  ambiguousFallbackFa:
    "سه نکتهٔ شفافیت و آزمون: (۱) در سؤالات بازِ محیط‌زیستی، صورت‌های نزدیک مانند «should be / must be» و مخفف‌های منفی («can't / cannot / shouldn't / mustn't») همگی پذیرفته می‌شوند مگر اینکه بافت صراحتاً الزام یا توصیه را قید کرده باشد؛ (۲) این بستهٔ تمرینی محور منبع‌دار «مجهول افعال ناقص» را پوشش می‌دهد و دو زیرمحور فاقد دادهٔ منبع (`Past Modals` ص ۱۴۶–۱۴۸ و `Proverbs` ص ۱۲۴–۱۲۸) تا ورود متن چاپی در وضعیت ناتمام / در انتظار تکمیل منبع قرار دارند؛ (۳) دو تست دارای اشکال کلید (`L56` و `L65`) پیش از تطبیق با پاسخنامهٔ چاپی از ارزیابی حذف شده‌اند.",
  errorTaxonomy: G12_3_2_ERROR_RULES,
  specialCases: [G12_3_2_SPECIAL_CASE_PARALLEL_PHRASAL, G12_3_2_SPECIAL_CASE_HAVE_TO_ACTIVE_CONTRAST],
  remediation: G12_3_2_REMEDIATION,
  items: [...G12_3_2_CORE_ITEMS, ...G12_3_2_ADVANCED_ITEMS],
  transferItems: G12_3_2_TRANSFER_ITEMS,
  reinforcementItems: G12_3_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی مجهول افعال ناقص: قالب پایه، دوفعلی/حرف‌اضافه‌دار، و have to / منفی / سؤالی",
    instructionsFa:
      "سه جملهٔ کامل و استاندارد انگلیسی بدون نگاه به درسنامه بنویسید: (۱) جملهٔ مجهول افعال ناقص با قالب «Object + Modal + be + P.P.»؛ (۲) جملهٔ مجهول دوفعلی موازی («must be built and given») یا عبارت حرف‌اضافه‌دار («must be put an end to»)؛ (۳) جملهٔ مجهول با «have/has/had to be + P.P.»، یا شکل منفی («mustn't / shouldn't be + P.P.»)، یا سؤالی مجهول («Should the parents be called?»).",
    prompts: [
      { id: "g12-3-2-ret-core", labelFa: "۱. مجهول پایه با فعل ناقص (Object + Modal + be + P.P.):", placeholderEn: "Some useful information can be found at the beginning of the book.", requiredCues: [], targetTense: "g12-3-2-core-modal-passive" },
      { id: "g12-3-2-ret-parallel", labelFa: "۲. مجهول دوفعلی موازی (be + P.P. and P.P.) یا عبارت حرف‌اضافه‌دار (be put an end to):", placeholderEn: "More apartments must be built and given to the workers.", requiredCues: [], targetTense: "g12-3-2-parallel-and-phrasal" },
      { id: "g12-3-2-ret-haveto", labelFa: "۳. مجهول با have/has/had to، یا منفی (mustn't/shouldn't be + P.P.)، یا سؤالی مجهول:", placeholderEn: "Should the parents be called by the principal?", requiredCues: [], targetTense: "g12-3-2-have-to-and-neg-question" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};
