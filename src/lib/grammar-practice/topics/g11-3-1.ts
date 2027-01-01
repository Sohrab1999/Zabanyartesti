/**
 * بستهٔ کامل مبحث [g11-3-1] پایه یازدهم Vision 2 (هفتمین مبحث پایه یازدهم: ۷ / ۹ و آغاز درس ۳: ۱ / ۳):
 * «جملات شرطی نوع اول (First Conditional)» — برگرفته از src/data/grade-11/grammar.ts (خطوط ۹۷۱–۱۰۶۹) و ۸ تست واقعی منبع.
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_3_1_REINFORCEMENT_ITEMS, G11_3_1_TRANSFER_ITEMS } from "./g11-3-1-extra-items";
import { G11_3_1_ITEMS } from "./g11-3-1-items";
import { G11_3_1_ERROR_RULES, G11_3_1_REMEDIATION } from "./g11-3-1-rules";
import { G11_3_1_SPECIAL_CASE_ORDER_QUESTION } from "./g11-3-1-special-case-order-question";
import { G11_3_1_SPECIAL_CASE_VARIANTS } from "./g11-3-1-special-case-variants";

export const G11_3_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-3-1",
  lessonNumber: 3,
  titleFa: "جملات شرطی نوع اول (First Conditional)",
  titleEn: "First Conditional",
  prerequisites: [
    { id: "r1", labelFa: "زمان حال ساده و حال استمراری (قواعد -s/-es سوم‌شخص و منفی با don't/doesn't)" },
    { id: "l1-g1", labelFa: "زمان آیندهٔ ساده با will و ساختار قصد آیندهٔ be going to" },
    { id: "l4-g2", labelFa: "شکل اول افعال ناقص (can, may, must, should) برای جایگزینی در جواب شرط" },
    { id: "g11-2-1", labelFa: "زمان حال کامل (have/has + V3) برای کاربرد نکتهٔ ۵ در بند شرط" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. این ۴ اصل را بررسی کنید: (۱) در جواب شرط، وقتی صورت سؤال فعل خاصی را قید نکرده باشد، جایگزین‌های معنایی مجاز (can / may / must / should / be going to) به جای will کاملاً درست‌اند؛ (۲) شکل‌های مخفف استاندارد ('ll, won't, don't, doesn't) پذیرفته می‌شوند؛ (۳) مرز آموزشی با پایه دوازدهم: ساختار unless و شرطی نوع صفر/دوم در g12-2-2 تدریس می‌شوند؛ (۴) خط قرمز ثابت نکتهٔ ۶: بلافاصله پس از if هرگز will، be going to، would یا was نمی‌آید. یادآوری: پایان این جلسه معادل تسلط پایدار نیست و تثبیت نهایی پس از مرور ۵روزه و تقابل با شرطی نوع دوم در g12-2-2 ارزیابی می‌شود.",
  diagnosticItems: [
    {
      id: "g11-3-1-diag-1",
      promptFa: "با وجود قید آیندهٔ tomorrow، کدام گزینه دو جای‌خالی را درست تکمیل می‌کند؟",
      promptEn: "If it ___ (rain) tomorrow, we ___ (stay) at home.",
      options: [
        "rains / will stay (حال ساده پس از if + آینده با will در جواب شرط)",
        "will rain / stay (آوردن will در بند if)",
        "rain / will stay (فراموشی -s سوم‌شخص مفرد برای it)",
        "rains / would stay (اختلاط با would در جواب شرط نوع اول)",
      ],
      correctIndex: 0,
      explanationFa: "حتی با قید آیندهٔ tomorrow، در بند if زمان حال ساده (rains) و در جواب شرط آیندهٔ ساده (will stay) می‌آید.",
    },
    {
      id: "g11-3-1-diag-2",
      promptFa: "کدام گزینه از نظر نگارشی و گرامری کاملاً درست است؟",
      promptEn: "Which First Conditional sentence is grammatically and mechanically correct?",
      options: [
        "If he comes, I'll tell him.",
        "If he will come, I'll tell him.",
        "If he come, I'll tell him.",
      ],
      correctIndex: 0,
      explanationFa: "بعد از If he زمان حال ساده با -s سوم‌شخص (comes)، سپس ویرگول و در ادامه جواب شرط با مخفف آینده (I'll tell) درست است.",
    },
    {
      id: "g11-3-1-diag-3",
      promptFa: "در جملهٔ «If you see Ali, tell him to call me.» چرا در جواب شرط will وجود ندارد؟",
      promptEn: "Why is there no 'will' in the main clause of: If you see Ali, tell him to call me.",
      options: [
        "چون جواب شرط می‌تواند جملهٔ امری باشد (نکتهٔ ۳ منبع)",
        "چون جمله شرطی نوع دوم است و به will نیاز ندارد",
        "چون فعل see در بند شرط گذشتهٔ ساده است",
      ],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ ۳ صفحهٔ ۹۴، در جملات شرطی نوع اول می‌توان جواب شرط را برای دستور، توصیه یا پیشنهاد به شکل جملهٔ امری (tell him...) بیان کرد.",
    },
  ],
  examples: [
    {
      en: "If you study more, you will learn a lot. → You will learn a lot if you study more.",
      fa: "اگه بیشتر مطالعه کنی، بیشتر یاد خواهی گرفت. (با جابه‌جایی دو بند، ویرگول حذف می‌شود)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۹۹۲ منبع: الگوی پایهٔ شرطی نوع اول + جابه‌جایی بندها و حذف ویرگول پیش از if.",
    },
    {
      en: "If you don't go now, you may miss the train.",
      fa: "اگه الان نروی، ممکن است قطار را از دست بدهی.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۰۰۴ منبع (نکتهٔ ۱): جایگزینی شکل اول فعل ناقص (may / can / must / should) به‌جای will در جواب شرط.",
    },
    {
      en: "Will you stay home if it rains in the afternoon?",
      fa: "اگه در بعدازظهر باران ببارد، در خانه خواهی ماند؟",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۰۱۶ منبع (نکتهٔ ۲): در سؤالی‌کردن، فقط جواب شرط سؤالی می‌شود و بند if خبری می‌ماند.",
    },
    {
      en: "If he comes here, tell him that I'm not at home.",
      fa: "اگه او به اینجا آمد، بهش بگو که من در خانه نیستم.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۰۲۸ منبع (نکتهٔ ۳): جواب شرط به صورت جملهٔ امری برای توصیه، پیشنهاد یا دستور.",
    },
    {
      en: "If Raman wins the competition, he is going to invite us to dinner next Friday.",
      fa: "اگه رامان در رقابت برنده بشود، جمعهٔ آینده ما را به شام دعوت خواهد کرد.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۰۴۰ منبع (نکتهٔ ۴): کاربرد ساختار قصد آینده (be going to) در جواب شرط.",
    },
    {
      en: "If you are studying your final exams, you shouldn't use your cell phone.",
      fa: "اگه برای امتحانات نهایی در حال مطالعه هستی، نباید از تلفن همراهت استفاده کنی.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۰۵۲ منبع (نکتهٔ ۵ الف): کاربرد زمان حال استمراری در بند if + فعل ناقص shouldn't در جواب شرط.",
    },
    {
      en: "If he has written the letter, I will post it soon.",
      fa: "اگه او نامه را نوشته است، من آن را به‌زودی پست خواهم کرد.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۰۵۳ منبع (نکتهٔ ۵ ب): کاربرد زمان حال کامل (has written) در بند if.",
    },
    {
      en: "If you will study more, you will learn a lot. ✗ / You will learn a lot if you will study more. ✗",
      fa: "غلط رایج نکتهٔ ۶ — شکل درست: If you study more, you will learn a lot.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۰۶۵ منبع (نکتهٔ ۶): بعد از if هرگز will، be going to، would یا was به کار نمی‌رود.",
    },
    {
      en: "If Sara studies hard, she will pass the exam. / Sara will pass the exam if she studies hard.",
      fa: "اگر سارا سخت درس بخواند، در امتحان قبول خواهد شد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: مطابقت سوم‌شخص مفرد (studies) و حذف ویرگول در حالت جابه‌جایی.",
    },
    {
      en: "If you feel tired, you should take a short break.",
      fa: "اگر احساس خستگی می‌کنی، باید یک استراحت کوتاه بکنی.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: کاربرد فعل ناقص توصیه‌ای should در جواب شرط (نکتهٔ ۱).",
    },
    {
      en: "If you have finished your homework, you can watch TV.",
      fa: "اگر تکالیفت را تمام کرده‌ای، می‌توانی تلویزیون تماشا کنی.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: ترکیب حال کامل در بند شرط (نکتهٔ ۵) با فعل ناقص can در جواب شرط.",
    },
    {
      en: "Don't touch the stove if it is hot.",
      fa: "اگر اجاق داغ است، به آن دست نزن.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: جملهٔ امری منفی (Don't + V1) در ابتدای جمله بدون ویرگول پیش از if.",
    },
  ],
  errorTaxonomy: G11_3_1_ERROR_RULES,
  specialCases: [G11_3_1_SPECIAL_CASE_VARIANTS, G11_3_1_SPECIAL_CASE_ORDER_QUESTION],
  remediation: G11_3_1_REMEDIATION,
  items: G11_3_1_ITEMS,
  transferItems: G11_3_1_TRANSFER_ITEMS,
  reinforcementItems: G11_3_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: الگوی پایه/جابه‌جایی، گسترش جواب شرط و حال استمراری/کامل یا سؤالی",
    instructionsFa:
      "سه جملهٔ شرطی نوع اول تازه بدون نگاه به درسنامه بنویسید (توجه: پایان این جلسه معادل تسلط پایدار نیست و تثبیت نهایی پس از مرور ۵روزه و تقابل با شرطی نوع دوم در g12-2-2 ارزیابی می‌شود): (۱) الگوی پایه یا جابه‌جایی بندها با رعایت خط قرمز if و ویرگول؛ (۲) جواب شرط گسترده با فعل ناقص، be going to یا جملهٔ امری؛ (۳) بند if با حال استمراری/حال کامل (نکتهٔ ۵) یا جملهٔ شرطی پرسشی روی جواب شرط (نکتهٔ ۲).",
    prompts: [
      { id: "g11-3-1-ret-basic", labelFa: "۱. الگوی پایه یا جابه‌جایی بندها (رعایت خط قرمز if و قاعدهٔ ویرگول):", placeholderEn: "You will learn a lot if you study more.", requiredCues: [], targetTense: "g11-3-1-basic-swap" },
      { id: "g11-3-1-ret-main-variants", labelFa: "۲. جواب شرط گسترده (فعل ناقص can/may/must/should، be going to یا جملهٔ امری):", placeholderEn: "If he comes here, tell him that I am not at home.", requiredCues: [], targetTense: "g11-3-1-main-variants" },
      { id: "g11-3-1-ret-if-question", labelFa: "۳. حال استمراری یا حال کامل در بند if (نکتهٔ ۵) یا جملهٔ شرطی پرسشی (نکتهٔ ۲):", placeholderEn: "Will you stay home if it rains in the afternoon?", requiredCues: [], targetTense: "g11-3-1-if-variants-question" },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true },
};
