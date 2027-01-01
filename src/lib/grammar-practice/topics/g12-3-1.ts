/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-3-1] — زمان گذشتهٔ کامل و مرور زمان‌ها (`Past Perfect & Tense Review`)
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۳
 * نخستین مبحث درس ۳ (`۱ / ۲` درس ۳؛ `۸ / ۹` پایه دوازدهم؛ بیست‌وهشتمین مبحث کل سیستم).
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_3_1_REINFORCEMENT_ITEMS, G12_3_1_TRANSFER_ITEMS } from "./g12-3-1-extra-items";
import { G12_3_1_ADVANCED_ITEMS } from "./g12-3-1-items-advanced";
import { G12_3_1_CORE_ITEMS } from "./g12-3-1-items-core";
import { G12_3_1_ERROR_RULES, G12_3_1_REMEDIATION } from "./g12-3-1-rules";
import { G12_3_1_SPECIAL_CASE_PASSIVE_QUESTION } from "./g12-3-1-special-case-passive-question";
import { G12_3_1_SPECIAL_CASE_SINCE_WHILE } from "./g12-3-1-special-case-since-while";

export const G12_3_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-3-1",
  lessonNumber: 3,
  titleFa: "زمان گذشتهٔ کامل (ماضی بعید) و مرور زمان‌ها (Past Perfect & Tense Review)",
  titleEn: "Past Perfect & Tense Review",
  prerequisites: [
    { id: "g11-2-1", labelFa: "زمان حال کامل (have/has + P.P.) و تمایز آن از گذشتهٔ کامل (had + P.P.)" },
    { id: "g12-1-1", labelFa: "فرمول مجهول گذشتهٔ کامل (had been + P.P.) و تشخیص معلوم از مجهول" },
  ],
  diagnosticItems: [
    {
      id: "g12-3-1-diag-1",
      promptFa: "جای خالی را با توجه به «By the time» و «had written» (تست خط ۵۱ منبع) کامل کنید:",
      promptEn: "By the time you ___ me, I had written most parts of my book.",
      options: ["called", "had called"],
      correctIndex: 0,
      explanationFa: "پس از «By the time» عمل دوم با گذشتهٔ ساده (called) می‌آید و عمل اول با گذشتهٔ کامل (had written).",
    },
    {
      id: "g12-3-1-diag-2",
      promptFa: "در جملهٔ خط ۴۷ منبع («They were upset because I had not gone to see them before they left.»)، کدام رویداد زودتر اتفاق افتاده است؟",
      promptEn: "Which happened FIRST in: 'They were upset because I had not gone to see them'?",
      options: ["نرفتن به دیدنشان (had not gone)", "ناراحت شدن آن‌ها (were upset)"],
      correctIndex: 0,
      explanationFa: "زمان گذشتهٔ کامل (had not gone) همیشه نشان‌دهندهٔ عمل اول (علت پیشین) پیش از عمل دوم (were upset) است.",
    },
    {
      id: "g12-3-1-diag-3",
      promptFa: "در پاسخ به پیشنهاد در لحظهٔ حال («Would you like something? No, thanks.»)، کدام جمله درست است؟",
      promptEn: "Choose the accurate response in a present-time dialogue:",
      options: ["I have just eaten a sandwich.", "I had just eaten a sandwich."],
      correctIndex: 0,
      explanationFa: "تا وقتی دو نقطه در گذشته وجود نداشته باشد از had + P.P. استفاده نمی‌کنیم؛ در گفتگوی حال، حال کامل (have just eaten) درست است.",
    },
  ],
  examples: [
    {
      en: "They had learnt French carefully before they traveled to France. | French had been learnt carefully (by them) before they traveled to France.",
      fa: "بلوک ۷ منبع (`g12-1-1` خطوط ۲۸۱–۲۸۲): معلوم و مجهول گذشتهٔ کامل با «before + گذشتهٔ ساده».",
      origin: "textbook",
      noteFa: "هشت نشانهٔ رسمی بلوک ۷: when, before, after, because, since, by the time, as soon as, until.",
    },
    {
      en: "By the time you called me, I had written most parts of my book. | They were upset because I had not gone to see them before they left the city.",
      fa: "تست‌های رسمی ص ۱۴۲ کتاب (خطوط ۵۱ و ۴۷): جفت‌سازی «By the time + V2» و «because + had + P.P.» در بافت گذشته.",
      origin: "textbook",
      noteFa: "توضیح چاپی خط ۴۷: رابطهٔ علت و معلولی در زمان گذشته با because/since.",
    },
    {
      en: "Zahra hadn't played chess before, so I showed her what to do.",
      fa: "سؤال رسمی امتحان نهایی شهریور ۱۴۰۱ (خط ۴۳ منبع): عمل پیش از نقطهٔ گذشته (showed) با گذشتهٔ کامل منفی.",
      origin: "textbook",
      noteFa: "مخفف منفی استاندارد: had not = hadn't.",
    },
    {
      en: "By the time I arrived at the theater, there were no tickets left. They had been sold. | Why had the doctor been called before I was told?",
      fa: "دو تست کنکوری ص ۱۵۰ کتاب (خطوط ۶۲ و ۶۴): مجهول گذشتهٔ کامل (had been sold) و سؤالی مجهول با جدا شدن had و been.",
      origin: "textbook",
      noteFa: "در سؤالی مجهول، هرگز «Why had been the doctor called?» نمی‌نویسیم.",
    },
    {
      en: "They have won all the other games easily since they lost the football game to Germany. | While he was reading a newspaper, his dog was lying beside him.",
      fa: "تست‌های مرور زمان‌های ص ۱۴۲ (خطوط ۵۲ و ۵۰): استثنای since زمانی پس از حال کامل (V2) و دو عمل هم‌زمان با while.",
      origin: "textbook",
      noteFa: "مرور زمان‌ها همچنین تقابل «I think → will» (خط ۴۸) و «I have decided → be going to» (خط ۴۶) را دربر می‌گیرد.",
    },
    {
      en: "After Ali had finished his homework, he went out to play. | Before the police arrived, the thief had escaped. | She hadn't seen snow until she traveled to Ardabil.",
      fa: "مثال‌های خط زمان ۲نقطه‌ای تکمیلی برای تثبیت «After / Before / Until».",
      origin: "supplementary",
      noteFa: "تکمیلی (نیازمند بازبینی با کتاب چاپی ص ۱۳۷–۱۴۰).",
    },
  ],
  ambiguousFallbackFa:
    "سه یادآوری کلیدی برای آزمون‌های نهایی و کنکور: (۱) در گفتار محاوره‌ای گاهی پس از before/after دو گذشتهٔ ساده هم دیده می‌شود، اما در گرامر و امتحان پایه دوازدهم برای تأکید بر عمل اول حتماً از «had + P.P.» استفاده کنید؛ (۲) مخفف‌های استاندارد «'d + P.P.» و «hadn't + P.P.» و دو املای «learnt / learned» همگی پذیرفته می‌شوند؛ (۳) درسنامهٔ مستقل صفحات ۱۳۷–۱۴۰ کتاب هنوز در فایل استاتیک نیست و تمرین‌های پایه با برچسب شفاف «تکمیلی» جبران شده‌اند.",
  errorTaxonomy: G12_3_1_ERROR_RULES,
  specialCases: [G12_3_1_SPECIAL_CASE_SINCE_WHILE, G12_3_1_SPECIAL_CASE_PASSIVE_QUESTION],
  remediation: G12_3_1_REMEDIATION,
  items: [...G12_3_1_CORE_ITEMS, ...G12_3_1_ADVANCED_ITEMS],
  transferItems: G12_3_1_TRANSFER_ITEMS,
  reinforcementItems: G12_3_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی گذشتهٔ کامل و مرور زمان‌ها: خط زمان before/after، مجهول/سؤالی had been، و تقابل since/while",
    instructionsFa:
      "سه جملهٔ کامل و استاندارد انگلیسی بدون نگاه به درسنامه بنویسید: (۱) جملهٔ گذشتهٔ کامل با ترکیب «had + P.P.» و «گذشتهٔ ساده» همراه با before / by the time / after / because؛ (۲) جملهٔ مجهول گذشتهٔ کامل («had been + P.P.») یا سؤالی آن («Why had + فاعل + been + P.P.?»)؛ (۳) جملهٔ مرور زمان‌ها با «have/has + P.P. ... since + V2»، یا دو عمل هم‌زمان با «while»، یا «have just + P.P.».",
    prompts: [
      { id: "g12-3-1-ret-order", labelFa: "۱. گذشتهٔ کامل + گذشتهٔ ساده با before / by the time / after / because:", placeholderEn: "By the time you called me, I had written most parts of my book.", requiredCues: [], targetTense: "g12-3-1-before-after-order" },
      { id: "g12-3-1-ret-passive", labelFa: "۲. مجهول گذشتهٔ کامل (had been + P.P.) یا سؤالی آن (Why had + S + been + P.P.?):", placeholderEn: "Why had the doctor been called before I was told?", requiredCues: [], targetTense: "g12-3-1-passive-question" },
      { id: "g12-3-1-ret-tense", labelFa: "۳. مرور زمان‌ها (have/has ... since + V2، یا while هم‌زمان، یا have just + P.P.):", placeholderEn: "While he was reading a newspaper, his dog was lying beside him.", requiredCues: [], targetTense: "g12-3-1-tense-contrast-since-while" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};
