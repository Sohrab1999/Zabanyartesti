/**
 * بستهٔ کامل مبحث [l4-g1] پایه دهم Vision 1:
 * «افعال ناقص و have to (Modals — can / could / may / might / should / must / have to)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۳۱۷–۳۵۵) و تست‌های درس ۴ (خطوط ۷۳–۸۰، بدون تغییر فایل‌های منبع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L4_G1_REINFORCEMENT_ITEMS, V1_L4_G1_TRANSFER_ITEMS } from "./v1-l4-g1-extra-items";
import { V1_L4_G1_ITEMS } from "./v1-l4-g1-items";
import { V1_L4_G1_ERROR_RULES, V1_L4_G1_REMEDIATION } from "./v1-l4-g1-rules";
import { V1_L4_G1_SPECIAL_CASES } from "./v1-l4-g1-special-cases";

export const V1_L4_G1_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l4-g1",
  lessonNumber: 4,
  titleFa: "افعال ناقص و have to",
  titleEn: "Modals — can / may / should / must / have to",
  prerequisites: [
    { id: "r1", labelFa: "زمان حال ساده و منفی/سؤالی با do/does (مرور پایه ۷ تا ۹)" },
    { id: "r2", labelFa: "زمان گذشته ساده و منفی/سؤالی با did/didn't (مرور پایه ۷ تا ۹)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این ۲ محور کلیدی را بررسی کنید: (۱) نوع معنا در جمله چیست (توانایی، احتمال، توصیه، اجبار/ممنوعیت، بی‌نیازی یا حدس منطقی)؟ (۲) ساختار دستوری درست رعایت شده است (modal + V1/be بدون to و -s، یا do/does/did + have to)?",
  diagnosticItems: [
    {
      id: "v1-l4-g1-diag-1",
      promptFa: "در جملهٔ «She may ___ sick.» کدام گزینه پس از فعل ناقص may درست است؟",
      promptEn: "She may ___ (is / be / to be) sick.",
      options: [
        "be (چون پس از همهٔ افعال ناقص فقط شکل سادهٔ فعل و خودِ be می‌آید)",
        "is (چون فاعل جمله She سوم‌شخص مفرد است)",
        "to be (چون پس از فعل ناقص همیشه to می‌آوریم)",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق قاعدهٔ اصلی منبع (خطوط ۳۲۲ و ۳۴۳)، پس از همهٔ افعال ناقص فقط شکل سادهٔ فعل می‌آید و برای فعل بودن فقط خودِ «be» درست است.",
    },
    {
      id: "v1-l4-g1-diag-2",
      promptFa: "شکل منفی جملهٔ «My sister has to wash the dishes.» کدام است؟",
      promptEn: "My sister has to wash the dishes. → Negative?",
      options: [
        "My sister doesn't have to wash the dishes. (با doesn't + شکل سادهٔ have to)",
        "My sister hasn't to wash the dishes. (منفی کردن مستقیم has)",
        "My sister doesn't has to wash the dishes. (نگه‌داشتن has پس از doesn't)",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق نکتهٔ خط ۳۳۸ منبع، have to/has to در زمان حال ساده با do/does منفی و سؤالی می‌شود و پس از doesn't همیشه به have to برمی‌گردد.",
    },
  ],
  examples: [
    {
      en: "Their son can speak Japanese very well.",
      fa: "پسرشان می‌تواند ژاپنی را خیلی خوب صحبت کند.",
      origin: "textbook",
      noteFa: "مثال رسمی کتاب (خط ۳۴۹): فعل ناقص can برای توانایی + شکل سادهٔ فعل speak (بدون s).",
    },
    {
      en: "My sister has to wash all dirty dishes after dinner.",
      fa: "خواهرم مجبور است بعد از شام تمام ظرف‌های کثیف را بشوید.",
      origin: "textbook",
      noteFa: "مثال رسمی کتاب (خط ۳۵۰): اجبار بیرونی در حال ساده برای فاعل مفرد (has to + V1).",
    },
    {
      en: "You mustn't forget to turn off the lights.",
      fa: "تو نباید فراموش کنی چراغ‌ها را خاموش کنی.",
      origin: "textbook",
      noteFa: "مثال رسمی کتاب (خط ۳۵۱): ممنوعیت و هشدار شدید با mustn't + شکل سادهٔ فعل.",
    },
    {
      en: "They must be very tired.",
      fa: "آن‌ها حتماً خیلی خسته‌اند.",
      origin: "textbook",
      noteFa: "مثال رسمی نکتهٔ کنکوری کتاب (خط ۳۴۳): حدس منطقی مثبت با must + شکل سادهٔ be.",
    },
    {
      en: "You can't be hungry.",
      fa: "تو نمی‌توانی گرسنه باشی (غیرممکن است گرسنه باشی).",
      origin: "textbook",
      noteFa: "مثال رسمی نکتهٔ کنکوری کتاب (خط ۳۴۳): حدس منطقی منفی با can't + شکل سادهٔ be (نه mustn't).",
    },
    {
      en: "Did he have to wake up early yesterday?",
      fa: "آیا دیروز مجبور بود زود بیدار شود؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: سؤالی کردن had to در گذشته با Did و بازگشت به شکل سادهٔ have to.",
    },
    {
      en: "She doesn't have to wear a uniform on Fridays.",
      fa: "او جمعه‌ها مجبور نیست یونیفرم بپوشد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: بیان نبود اجبار (بی‌نیازی) در حال ساده با doesn't have to.",
    },
    {
      en: "When I was five, I could swim.",
      fa: "وقتی پنج‌ساله بودم، می‌توانستم شنا کنم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: بیان توانایی در زمان گذشته با could + شکل سادهٔ فعل.",
    },
    {
      en: "He may be at home; I'm not sure.",
      fa: "ممکن است در خانه باشد؛ مطمئن نیستم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: بیان احتمال نامطمئن با may و شکل سادهٔ be.",
    },
  ],
  errorTaxonomy: V1_L4_G1_ERROR_RULES,
  specialCases: V1_L4_G1_SPECIAL_CASES,
  remediation: V1_L4_G1_REMEDIATION,
  items: V1_L4_G1_ITEMS,
  transferItems: V1_L4_G1_TRANSFER_ITEMS,
  reinforcementItems: V1_L4_G1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: ۳ جمله با should، can't be و Did ... have to",
    instructionsFa:
      "۳ جملهٔ تازه بنویسید: (۱) یک توصیه با should، (۲) یک حدس منطقی منفی با can't be، و (۳) یک سؤال گذشته با Did ... have to ...?.",
    prompts: [
      {
        id: "l4g1-ret-should",
        labelFa: "جملهٔ ۱ — یک توصیه با should (+ شکل سادهٔ فعل):",
        placeholderEn: "You should see a doctor today.",
        requiredCues: ["should"],
        targetTense: "modals-should-advice",
      },
      {
        id: "l4g1-ret-cant-be",
        labelFa: "جملهٔ ۲ — یک حدس منطقی منفی با can't be:",
        placeholderEn: "You can't be hungry right now.",
        requiredCues: ["can't be", "cannot be"],
        targetTense: "modals-cant-deduction",
      },
      {
        id: "l4g1-ret-did-have-to",
        labelFa: "جملهٔ ۳ — یک سؤال گذشته با Did ... have to ...?:",
        placeholderEn: "Did he have to wake up early yesterday?",
        requiredCues: ["did", "have to"],
        targetTense: "modals-did-have-to",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 3,
    requireSpecialCase: true,
  },
};
