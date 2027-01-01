/**
 * بستهٔ کامل مبحث [l2-g1] پایه دهم Vision 1:
 * «صفت برتری، برترین و برابری (Adjectives — Comparative & Superlative)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۱۷۳–۲۱۶) و تست‌های درس ۲ (بدون تغییر فایل‌های منبع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L2_G1_REINFORCEMENT_ITEMS, V1_L2_G1_TRANSFER_ITEMS } from "./v1-l2-g1-extra-items";
import { V1_L2_G1_ITEMS } from "./v1-l2-g1-items";
import { V1_L2_G1_ERROR_RULES, V1_L2_G1_REMEDIATION } from "./v1-l2-g1-rules";
import { V1_L2_G1_SPECIAL_CASES } from "./v1-l2-g1-special-cases";

export const V1_L2_G1_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l2-g1",
  lessonNumber: 2,
  titleFa: "صفت برتری، برترین و برابری",
  titleEn: "Adjectives — Comparative & Superlative",
  prerequisites: [
    { id: "l1-g2", labelFa: "صفت و ترتیب صفات جمرساک (Vision 1، درس ۱)" },
    { id: "g9-1-3", labelFa: "کاربرد حرف تعریف the پیش از صفت برترین (پایه نهم، درس ۱)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این چک‌لیست ۳مرحله‌ای را بررسی کنید: (۱) نشانهٔ درجه چیست (as...as / than / the ... in,of)؟ (۲) صفت تک‌بخشی، چندبخشی، بی‌قاعده یا -ed/-ing است؟ (۳) آیا تشدیدکنندهٔ پیش از برتری از میان much/a lot/a little/a bit انتخاب شده (و نه very)؟",
  diagnosticItems: [
    {
      id: "v1-l2-g1-diag-1",
      promptFa: "وجود کلمهٔ than نشانهٔ کدام درجهٔ صفت است و وجود in the world / of all نشانهٔ کدام درجه؟",
      promptEn: "... than ...  /  ... in the world / of all",
      options: [
        "than نشانهٔ صفت برتری (-er / more) و in the world / of all نشانهٔ صفت برترین (the -est / the most) است",
        "than نشانهٔ صفت برابری و of all نشانهٔ صفت برتری است",
        "هر دو نشانهٔ صفت ساده هستند و تفاوتی ندارند",
      ],
      correctIndex: 0,
      explanationFa:
        "برای مقایسهٔ دو چیز از صفت برتری همراه با than و برای مقایسهٔ یک چیز با کل گروه از صفت برترین با the (و in ... / of all) استفاده می‌کنیم.",
    },
    {
      id: "v1-l2-g1-diag-2",
      promptFa: "کدام جمله از نظر تشدیدکنندهٔ پیش از صفت برتری درست است؟",
      promptEn: "This bike is ___ cheaper than that car.",
      options: [
        "This bike is a lot cheaper than that car. (پیش از صفت برتری از much / a lot استفاده می‌شود)",
        "This bike is very cheaper than that car. (very پیش از همهٔ صفات برتری می‌آید)",
        "This bike is more cheaper than that car. (برای تأکید بیشتر more و -er با هم می‌آیند)",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق نکتهٔ کنکوری کتاب، پیش از صفت برتری هرگز very یا more اضافی نمی‌آید؛ برای معنای «خیلی» از much یا a lot استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "Gold is more expensive than silver.",
      fa: "طلا گران‌قیمت‌تر از نقره است.",
      origin: "textbook",
      noteFa: "صفت چندبخشی expensive در حالت برتری به جای -er با more و همراه با than می‌آید.",
    },
    {
      en: "My mother is as kind as your mother.",
      fa: "مادر من به اندازه مادر تو مهربان است.",
      origin: "textbook",
      noteFa: "در ساختار برابری as ... as صفت (kind) همیشه به شکل ساده باقی می‌ماند.",
    },
    {
      en: "This bicycle is a lot cheaper than that car.",
      fa: "این دوچرخه خیلی ارزان‌تر از آن ماشین است.",
      origin: "textbook",
      noteFa: "مثال رسمی کتاب برای تشدید صفت برتری با a lot (یا much) به جای very.",
    },
    {
      en: "Mount Damavand is the highest mountain in Iran.",
      fa: "کوه دماوند بلندترین کوه در ایران است.",
      origin: "supplementary",
      noteFa: "صفت یک‌بخشی high در حالت برترین با the و محدودهٔ مکانی in Iran می‌آید.",
    },
    {
      en: "This film is more boring than the last one.",
      fa: "این فیلم خسته‌کننده‌تر از فیلم قبلی است.",
      origin: "supplementary",
      noteFa: "صفات مختوم به -ing و -ed همیشه با more / the most ساخته می‌شوند.",
    },
    {
      en: "My elder sister is a doctor.",
      fa: "خواهر بزرگ‌تر من پزشک است.",
      origin: "supplementary",
      noteFa: "واژهٔ elder فقط پیش از اسم عضو خانواده و بدون کلمهٔ than به کار می‌رود.",
    },
    {
      en: "This room is twice as big as that room.",
      fa: "این اتاق دو برابر آن اتاق بزرگ است.",
      origin: "supplementary",
      noteFa: "ساختار کنکوری «دو برابرِ ...»: twice + as + صفت ساده + as.",
    },
  ],
  errorTaxonomy: V1_L2_G1_ERROR_RULES,
  specialCases: V1_L2_G1_SPECIAL_CASES,
  remediation: V1_L2_G1_REMEDIATION,
  items: V1_L2_G1_ITEMS,
  transferItems: V1_L2_G1_TRANSFER_ITEMS,
  reinforcementItems: V1_L2_G1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: ۳ جمله با برابری، برتری و برترین",
    instructionsFa:
      "۳ جملهٔ تازه دربارهٔ دو شهر، دو وسیله یا مکان‌های واقعی بنویسید: (۱) یک جملهٔ برابری با as ... as، (۲) یک جملهٔ برتری با than و تشدیدکنندهٔ much یا a lot (بدون very)، و (۳) یک جملهٔ برترین با the و محدودهٔ مقایسه.",
    prompts: [
      {
        id: "l2g1-ret-equality",
        labelFa: "جملهٔ ۱ — برابری دربارهٔ دو شهر یا دو وسیله با as ... as (یا not so/as ... as):",
        placeholderEn: "Shiraz is as warm as Yazd.",
        requiredCues: [],
        targetTense: "adjectives-equality",
      },
      {
        id: "l2g1-ret-comparative",
        labelFa: "جملهٔ ۲ — برتری با than و تشدیدکنندهٔ much یا a lot (بدون very):",
        placeholderEn: "This train is a lot faster than the bus.",
        requiredCues: [],
        targetTense: "adjectives-comparative-intensifier",
      },
      {
        id: "l2g1-ret-superlative",
        labelFa: "جملهٔ ۳ — برترین با the و محدودهٔ مقایسه (in ... / of all):",
        placeholderEn: "Mount Damavand is the highest mountain in Iran.",
        requiredCues: [],
        targetTense: "adjectives-superlative",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 3,
    requireSpecialCase: true,
  },
};
