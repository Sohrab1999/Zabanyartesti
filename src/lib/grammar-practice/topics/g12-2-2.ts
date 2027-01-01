/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-2-2] — جملات شرطی نوع دوم و مرور انواع شرطی
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۲ (`grammar.ts` خطوط ۱۳۹۳–۱۵۵۳)
 * دومین مبحث درس ۲ پایه دوازدهم (`۲ / ۳` درس ۲؛ `۶ / ۹` پایه دوازدهم؛ بیست‌وششمین مبحث کل سیستم).
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_2_2_REINFORCEMENT_ITEMS, G12_2_2_TRANSFER_ITEMS } from "./g12-2-2-extra-items";
import { G12_2_2_ADVANCED_ITEMS } from "./g12-2-2-items-advanced";
import { G12_2_2_CORE_ITEMS } from "./g12-2-2-items-core";
import { G12_2_2_ERROR_RULES, G12_2_2_REMEDIATION } from "./g12-2-2-rules";
import { G12_2_2_SPECIAL_CASE_UNLESS_TAG_HAD_TRAP } from "./g12-2-2-special-case-unless-tag-had-trap";
import { G12_2_2_SPECIAL_CASE_WERE_HAD_INVERSION } from "./g12-2-2-special-case-were-had-inversion";

export const G12_2_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-2-2",
  lessonNumber: 2,
  titleFa: "جملات شرطی نوع دوم و مرور انواع شرطی (Second Conditional & Conditionals Review)",
  titleEn: "Second Conditional & Conditionals Review",
  prerequisites: [
    { id: "g11-3-1", labelFa: "شرطی نوع اول و جابه‌جایی بند شرط و جواب شرط با مدیریت ویرگول" },
    { id: "g12-1-2", labelFa: "قواعد عبارات الحاق (Tag Questions) برای ساخت تگ روی جواب شرط" },
  ],
  diagnosticItems: [
    {
      id: "g12-2-2-diag-1",
      promptFa: "در شرطی نوع دومِ معیار، کدام گزینه هر دو جای خالی را دقیق کامل می‌کند؟",
      promptEn: "If I ___ you, I ___ my parents.",
      options: ["were / would tell", "was / will tell"],
      correctIndex: 0,
      explanationFa: "در شرطی نوع دوم، برای تمامی فاعل‌ها «were» و در جواب شرط «would / could / might + V1» به کار می‌رود.",
    },
    {
      id: "g12-2-2-diag-2",
      promptFa: "کدام جمله در کاربرد «unless» (= if ... not) از خطای دو منفی مصون است؟",
      promptEn: "Select the accurate sentence with 'unless':",
      options: [
        "You can't buy this car unless you don't have enough money.",
        "You can't buy this car unless you have enough money.",
      ],
      correctIndex: 1,
      explanationFa: "چون «unless» خودش بار منفی دارد، فعل بند متصل به آن همیشه باید مثبت باشد (unless you have).",
    },
    {
      id: "g12-2-2-diag-3",
      promptFa: "عبارت الحاق صحیح برای این جملهٔ شرطی کدام است؟",
      promptEn: "If people eat too much food, they will get fat, ___?",
      options: ["won't they", "don't they"],
      correctIndex: 0,
      explanationFa: "عبارت الحاق در شرطی‌ها همواره روی جواب شرط (they will get fat → won't they?) ساخته می‌شود.",
    },
  ],
  examples: [
    {
      en: "If you studied more, you would learn more. | If I knew his name, I would tell you.",
      fa: "فرمول اصلی شرطی نوع دوم (موقعیت فرضی در حال یا آینده): If + Past Simple, would/could/might + V1.",
      origin: "textbook",
      noteFa: "خطوط ۱۴۳۷ و ۱۴۴۰ منبع: هرگاه جواب شرط اول بیاید (You would learn more if you studied more) ویرگول حذف می‌شود.",
    },
    {
      en: "If I were you, I would tell my parents. | If he were a millionaire, he could travel around the world.",
      fa: "نکتهٔ ۱: استفاده از «were» برای تمام فاعل‌ها (از جمله I / he / she / it / my brother) در شرطی نوع دوم.",
      origin: "textbook",
      noteFa: "خطوط ۱۴۵۲ و ۱۴۵۳ منبع: «were» معیار رسمی آزمون‌های نهایی و کنکور است.",
    },
    {
      en: "If I had enough money, I could visit 6 countries. | If she had a car, she would drive to work.",
      fa: "تلهٔ طلایی «had» تکی (= داشتم): گذشتهٔ ساده و شرطی نوع دوم است، نه نوع سوم!",
      origin: "textbook",
      noteFa: "خط ۱۴۳۹ منبع + مثال تقابلی: چون بعد از had اسم آمده، جواب شرط «could/would + V1» است.",
    },
    {
      en: "Were my brother you, he would never buy that car. | Were I rich, I might spend all my time traveling.",
      fa: "نکتهٔ ۲ تخصصی: حذف «if» با پیش‌آوردن «Were» — جمله خبری می‌ماند و علامت سؤال نمی‌گیرد.",
      origin: "textbook",
      noteFa: "خطوط ۱۴۶۷ و ۱۴۶۸ منبع.",
    },
    {
      en: "If we had taken a taxi, we wouldn't have missed the train. | Had we not missed the plane, we would all have been killed in the crash.",
      fa: "شرطی نوع سوم (گذشتهٔ انجام‌نشده) و حذف «if» با «Had + Subject + not + P.P.» بدون مخفف «Hadn't».",
      origin: "textbook",
      noteFa: "خطوط ۱۴۸۲ و ۱۴۹۶ منبع: در وارونگی منفی هرگز «Hadn't we missed...» نمی‌نویسیم.",
    },
    {
      en: "If you boil the water, it turns into steam. | If you study more, you will learn a lot.",
      fa: "مقایسهٔ نوع صفر (حقیقت علمی: حال ساده + حال ساده) و نوع اول (واقعی در آینده: حال ساده + will/can/may).",
      origin: "textbook",
      noteFa: "خطوط ۱۴۱۴ و ۱۵۰۸ منبع (با پاک‌سازی غلط تایپی چاپی خطوط ۱۴۱۵–۱۴۱۶).",
    },
    {
      en: "You can't buy this car unless you have enough money. | She can get better provided that she takes some medicine. | I would have found a better job if I had studied medicine at the university, wouldn't I?",
      fa: "سه نکتهٔ کنکوری صفحهٔ ۹۵: «unless» با فعل مثبت، ادات شرط جایگزین و تگ روی جواب شرط.",
      origin: "textbook",
      noteFa: "خطوط ۱۵۲۱، ۱۵۳۶ و ۱۵۴۸ منبع (با تصحیح حذف ویرگول اضافی پیش از if در میانهٔ جمله مطابق خط ۱۴۰۳).",
    },
  ],
  ambiguousFallbackFa:
    "سه راهنمای مهم آزمون‌های نهایی و کنکور برای جملات شرطی: (۱) اگرچه در گفتار غیررسمی گاهی «If I/he was» شنیده می‌شود، در امتحانات نهایی، کنکور و به‌ویژه در حذف «if» (`Were I rich`) فقط «were» استاندارد و پذیرفته‌شده است؛ (۲) در جای‌خالی آزاد جواب شرط نوع دوم هر سه فعل ناقص «would / could / might» (و مخفف «'d») معتبرند؛ (۳) «had» تکی (If I had money) شرطی نوع دوم و «had + P.P.» (If I had had / had found) شرطی نوع سوم است.",
  errorTaxonomy: G12_2_2_ERROR_RULES,
  specialCases: [G12_2_2_SPECIAL_CASE_WERE_HAD_INVERSION, G12_2_2_SPECIAL_CASE_UNLESS_TAG_HAD_TRAP],
  remediation: G12_2_2_REMEDIATION,
  items: [...G12_2_2_CORE_ITEMS, ...G12_2_2_ADVANCED_ITEMS],
  transferItems: G12_2_2_TRANSFER_ITEMS,
  reinforcementItems: G12_2_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی جملات شرطی: نوع دوم با were، حذف if (Were/Had) یا نوع سوم، و unless / تگ / ادات جایگزین",
    instructionsFa:
      "سه جملهٔ کامل و استاندارد انگلیسی بدون نگاه به درسنامه بنویسید: (۱) جملهٔ شرطی نوع دوم با «If + Past Simple / were, would/could/might + V1» (بدون would در بند if)؛ (۲) جملهٔ وارونه با حذف if (`Were ...` یا `Had ... not P.P.` بدون علامت سؤال و بدون Hadn't) یا شرطی نوع سوم کامل؛ (۳) جمله با «unless + فعل مثبت»، یا «تگ روی جواب شرط»، یا ادات شرط جایگزین (`provided that / as long as`).",
    prompts: [
      { id: "g12-2-2-ret-second", labelFa: "۱. جملهٔ شرطی نوع دوم با «were» یا گذشتهٔ ساده (If + V2/were, would/could + V1):", placeholderEn: "If I were you, I would tell my parents.", requiredCues: [], targetTense: "g12-2-2-second-were" },
      { id: "g12-2-2-ret-inv3", labelFa: "۲. حذف if با «Were / Had (... not)» (بدون علامت سؤال) یا شرطی نوع سوم کامل:", placeholderEn: "Had we not missed the plane, we would all have been killed.", requiredCues: [], targetTense: "g12-2-2-inversion-type3" },
      { id: "g12-2-2-ret-uta", labelFa: "۳. جمله با «unless + فعل مثبت»، یا تگ روی جواب شرط، یا «provided that / as long as»:", placeholderEn: "You can't buy this car unless you have enough money.", requiredCues: [], targetTense: "g12-2-2-unless-tag-alt" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};
