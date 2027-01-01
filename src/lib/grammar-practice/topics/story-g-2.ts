/**
 * ماژول کامل تمرین تطبیقی مبحث [story-g-2] — نقل‌قول مستقیم و غیرمستقیم در دیالوگ‌های داستانی
 * (Direct & Indirect / Reported Speech in Stories).
 * کتاب‌های داستان کوتاه (hill-intro, hill-elem, hill-inter, hill-adv) — درس ۲.
 * توجه شفاف‌سازی: درسنامهٔ اصلی فاقد متن استاتیک است و بر پایهٔ خلاصهٔ سنتزشده + محتوای تکمیلی ارائه می‌شود.
 */

import type { GrammarPracticeTopic } from "../types";
import { STORY_G_2_REINFORCEMENT_ITEMS, STORY_G_2_TRANSFER_ITEMS } from "./story-g-2-extra-items";
import { STORY_G_2_ITEMS } from "./story-g-2-items";
import { STORY_G_2_ERROR_RULES, STORY_G_2_REMEDIATION } from "./story-g-2-rules";
import { STORY_G_2_SPECIAL_CASE } from "./story-g-2-special-case";

export const STORY_G_2_TOPIC: GrammarPracticeTopic = {
  bookId: "hill-intro",
  lessonId: "story-g-2",
  lessonNumber: 2,
  titleFa: "نقل‌قول مستقیم و غیرمستقیم در دیالوگ‌های داستانی",
  titleEn: "Direct & Indirect (Reported) Speech in Stories",
  prerequisites: [
    { id: "story-g-1", labelFa: "زمان‌های روایت داستان (مبحث story-g-1)" },
    { id: "g9-6-1", labelFa: "ضمایر فاعلی و مفعولی (مبحث g9-6-1)" },
    { id: "g9-3-2", labelFa: "صفات ملکی (مبحث g9-3-2)" },
  ],
  diagnosticItems: [
    {
      id: "story-g-2-diag-1",
      promptFa: "دیالوگ He said, 'I am looking for my hat.' به کدام شکل گزارش می‌شود؟",
      promptEn: "Choose the correct indirect speech form:",
      options: [
        "He said that he was looking for his hat.",
        "He said that I am looking for my hat.",
      ],
      correctIndex: 0,
      explanationFa: "ضمیر I و صفت ملکی my به he و his تبدیل می‌شوند و am looking یک پله عقب می‌رود (was looking).",
    },
    {
      id: "story-g-2-diag-2",
      promptFa: "کدام گزینه برای نقل‌قول پرسشی درست است؟",
      promptEn: "Which reported question uses the correct word order?",
      options: [
        "She asked him where he had bought the ticket.",
        "She asked him where did he buy the ticket?",
      ],
      correctIndex: 0,
      explanationFa: "در سؤال غیرمستقیم did حذف می‌شود، ترتیب به خبری (Subject + Verb) برمی‌گردد و علامت سؤال حذف می‌شود.",
    },
    {
      id: "story-g-2-diag-3",
      promptFa: "در نقل‌قول غیرمستقیم پس از He said، فعل‌های will و can به چه تبدیل می‌شوند؟",
      promptEn: "What do will and can become after He said?",
      options: ["would / could", "will / can", "should / must"],
      correctIndex: 0,
      explanationFa: "پس از فعل گزارشی گذشته، will به would و can به could عقب می‌روند.",
    },
  ],
  examples: [
    {
      en: "He said, 'I am looking for my hat.' -> He said that he was looking for his hat.",
      fa: "او گفت: «دنبال کلاهم می‌گردم.» ← او گفت که دنبال کلاهش می‌گشت.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ داستان‌ها (تغییر ضمیر و عقب‌بردن استمراری).",
    },
    {
      en: "She asked him where he had bought the ticket.",
      fa: "از او پرسید که بلیت را از کجا خریده بود.",
      origin: "textbook",
      noteFa: "نمونهٔ برگرفته از خلاصهٔ سنتزشدهٔ داستان‌ها (سؤال غیرمستقیم با ترتیب خبری).",
    },
    {
      en: "She said, 'I live near the river.' -> She said that she lived near the river.",
      fa: "او گفت نزدیک رودخانه زندگی می‌کند (تکمیلی: حال ساده به گذشتهٔ ساده).",
      origin: "supplementary",
    },
    {
      en: "Ali said, 'I will help you.' -> Ali said that he would help me.",
      fa: "علی گفت که به من کمک خواهد کرد (تکمیلی: will → would).",
      origin: "supplementary",
    },
    {
      en: "Mina said, 'I can swim well.' -> Mina said that she could swim well.",
      fa: "مینا گفت که می‌تواند خوب شنا کند (تکمیلی: can → could).",
      origin: "supplementary",
    },
    {
      en: "He asked, 'Are you tired?' -> He asked if I was tired.",
      fa: "او پرسید که آیا خسته‌ام (تکمیلی: سؤال بله/خیر با if).",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. این ۳ مورد را بررسی کنید: (۱) ضمیر با گوینده هماهنگ شد؟ (۲) زمان بعد از said یک پله عقب رفت؟ (۳) در سؤال غیرمستقیم ترتیب خبری (Subject + Verb) است و علامت سؤال حذف شده؟",
  errorTaxonomy: STORY_G_2_ERROR_RULES,
  specialCase: STORY_G_2_SPECIAL_CASE,
  remediation: STORY_G_2_REMEDIATION,
  items: STORY_G_2_ITEMS,
  transferItems: STORY_G_2_TRANSFER_ITEMS,
  reinforcementItems: STORY_G_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: گزارش دیالوگ خبری و پرسشی",
    instructionsFa:
      "بدون نگاه به درس: (۱) یک دیالوگ خبری را به نقل‌قول غیرمستقیم با عقب‌بردن زمان (با یا بدون that) تبدیل کنید؛ (۲) یک سؤال Wh- یا بله/خیر را با asked و ترتیب خبری (بدون علامت سؤال) گزارش کنید.",
    prompts: [
      {
        id: "story-g-2-ret-stmt",
        labelFa: "۱. جملهٔ خبریِ گزارش‌شده (تغییر ضمیر + عقب‌بردن زمان):",
        placeholderEn: "He said that he was looking for his hat.",
        requiredCues: [],
        targetTense: "story-g-2-statement-backshift",
      },
      {
        id: "story-g-2-ret-q",
        labelFa: "۲. نقل‌قول پرسشی (wh-word یا if/whether + ترتیب خبری):",
        placeholderEn: "She asked him where he had bought the ticket.",
        requiredCues: [],
        targetTense: "story-g-2-question-order",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
