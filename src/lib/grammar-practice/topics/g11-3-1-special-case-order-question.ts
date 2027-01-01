/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g11-3-1] (`grade-11:g11-3-1`):
 * جابه‌جایی بندها با حذف ویرگول + سؤالی‌سازی روی جواب شرط (نکتهٔ ۲)
 * و تثبیت با دو تست کنکوری رسمی `QUESTIONS_LESSON_3` خطوط ۶۴ و ۶۸.
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_3_1_SPECIAL_CASE_ORDER_QUESTION: SpecialCaseModule = {
  id: "g11-3-1-sc-clause-swap-and-questions",
  titleFa: "مورد ویژه ۲: جابه‌جایی بندها (حذف ویرگول) و سؤالی‌سازی فقط روی جواب شرط",
  sourceRefFa: "کتاب جامع زبان یازدهم — درس ۳، صفحهٔ ۹۴ (`grammar.ts` خطوط ۹۸۱–۱۰۱۸ و ۱۰۶۵ + تست‌های کنکوری L64 و L68)",
  generalRuleFa:
    "در ترتیب پایه، جمله با «If + بند شرط» شروع می‌شود و پیش از جواب شرط یک ویرگول (,) قرار می‌گیرد: If you study more, you will learn a lot.",
  specialConditionFa:
    "شرط ویژهٔ ۱ (جابه‌جایی بندها): می‌توان جواب شرط را به ابتدا آورد و if را وسط جمله گذاشت؛ در این حالت ویرگول پیش از if حذف می‌شود اما خط قرمز ممنوعیت will / going to / would / was همچنان همراهِ بندِ متصل به if می‌ماند! شرط ویژهٔ ۲ (نکتهٔ ۲ — سؤالی کردن): در جملهٔ شرطی پرسشی فقط جواب شرط سؤالی می‌شود (Will you stay...?) و بند if همیشه به شکل خبری می‌ماند.",
  generalLabelFa: "ساختار درست (حذف ویرگول وسط / سؤالی روی جواب شرط)",
  specialLabelFa: "خطای رایج (ویرگول پیش از if / سؤالی روی بند if)",
  comparisons: [
    {
      generalEn: "You will learn a lot if you study more.",
      specialEn: "You will learn a lot, if you study more. ✗",
      noteFa: "مثال رسمی خط ۹۹۲ منبع: وقتی if به وسط جمله می‌آید، ویرگول بین دو بند حذف می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "Will you stay home if it rains in the afternoon?",
      specialEn: "If does it rain in the afternoon, will you stay home? ✗",
      noteFa: "مثال رسمی خط ۱۰۱۶ منبع (نکتهٔ ۲): فقط جواب شرط (Will you stay) سؤالی می‌شود؛ بند if خبری (if it rains) می‌ماند.",
      origin: "textbook",
    },
    {
      generalEn: "You will learn a lot if you study more.",
      specialEn: "You will learn a lot if you will study more. ✗",
      noteFa: "مثال غلط خط ۱۰۶۵ منبع (نکتهٔ ۶): حتی وقتی if وسط جمله است، پس از آن will نمی‌آید.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-3-1-sc2-diag",
    format: "mcq",
    difficulty: "medium",
    origin: "textbook",
    promptFa: "کدام جملهٔ شرطی پرسشی هم از نظر سؤالی‌سازی (نکتهٔ ۲) و هم از نظر نگارش ویرگول کاملاً درست است؟",
    promptEn: "Choose the completely correct First Conditional question:",
    cueHighlight: "سؤالی فقط روی جواب شرط (Will you stay...) + بدون ویرگول پیش از if وسط جمله",
    options: [
      "Will you stay home if it rains in the afternoon?",
      "If does it rain in the afternoon, will you stay home?",
      "Will you stay home if it will rain in the afternoon?",
      "Will you stay home, if it rains in the afternoon?",
    ],
    acceptedAnswers: ["Will you stay home if it rains in the afternoon?"],
    optionErrorMap: {
      1: "g11-3-1-question-on-if-clause",
      2: "g11-3-1-will-in-if-clause",
      3: "g11-3-1-comma-error",
    },
    correctReasonFa:
      "طبق نکتهٔ ۲ منبع، جواب شرط سؤالی شده (Will you stay home)، بند if خبری و در حال ساده مانده (if it rains) و چون if وسط جمله است ویرگولی پیش از آن نیامده است.",
    fullSentenceEn: "Will you stay home if it rains in the afternoon?",
  },
  focusedHintFa:
    "در جملهٔ شرطی پرسشی، بند if همیشه خبری می‌ماند و جای فاعل و فعل کمکی فقط در جواب شرط عوض می‌شود (Will you stay...?)؛ همچنین پیش از if در وسط جمله ویرگول گذاشته نمی‌شود.",
  consolidationItems: [
    {
      id: "g11-3-1-sc2-c1",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۱ (تست کنکوری رسمی درس ۳ — خط ۶۴ منبع، if در وسط جمله + پل از اسم مصدر g11-2-3):",
      promptEn: "I think the air will be clean if people ________.",
      cueHighlight: "will be clean (جواب شرط در ابتدا) + if people + حال ساده (بدون will/would/گذشته)",
      options: [
        "used public transportation",
        "will walk to work",
        "would cycle to work",
        "stop driving their own cars",
      ],
      acceptedAnswers: ["stop driving their own cars"],
      optionErrorMap: {
        0: "g11-3-1-would-in-main-clause",
        1: "g11-3-1-will-in-if-clause",
        2: "g11-3-1-will-in-if-clause",
      },
      correctReasonFa:
        "با وجود جابه‌جایی بندها (if در وسط جمله)، پس از if همچنان فقط حال ساده می‌آید (stop driving) و will / would / گذشته (used) ممنوع‌اند.",
      fullSentenceEn: "I think the air will be clean if people stop driving their own cars.",
    },
    {
      id: "g11-3-1-sc2-c2",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۲ (تست کنکوری رسمی درس ۳ — خط ۶۸ منبع، be going to در ابتدا + منفی سوم‌شخص در بند if):",
      promptEn: "Kate is going to miss the bus if she ________ hurry up.",
      cueHighlight: "is going to miss (نکتهٔ ۴ در ابتدا) + if she + منفی حال ساده سوم‌شخص (doesn't)",
      options: ["doesn't", "won't", "didn't", "couldn't"],
      acceptedAnswers: ["doesn't"],
      optionErrorMap: {
        1: "g11-3-1-will-in-if-clause",
        2: "g11-3-1-would-in-main-clause",
        3: "g11-3-1-would-in-main-clause",
      },
      correctReasonFa:
        "جواب شرط با is going to (نکتهٔ ۴) در ابتدای جمله آمده و بند شرط با فاعل سوم‌شخص مفرد she در زمان حال ساده با doesn't منفی می‌شود (won't پس از if غلط است).",
      fullSentenceEn: "Kate is going to miss the bus if she doesn't hurry up.",
    },
  ],
};
