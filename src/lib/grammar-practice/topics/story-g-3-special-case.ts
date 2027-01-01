/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [story-g-3]:
 * تفاوت where (در آن مکان) در برابر which / that (مکان در نقش فاعل یا مفعول مستقیم).
 * (استنباط آموزشی تکمیلی هم‌راستا با مبحث ضمایر موصولی پایه دوازدهم g12-2-1).
 */

import type { SpecialCaseModule } from "../types";

export const STORY_G_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "story-g-3-sc-where-vs-which-for-place",
  titleFa: "مورد ویژه: where در برابر which / that برای اسم‌های مکان",
  sourceRefFa: "بستهٔ سنتزشدهٔ داستان‌ها (توضیح تکمیلی هم‌راستا با ضمایر موصولی پایه دوازدهم)",
  generalRuleFa:
    "در قاعدهٔ عمومی داستان، برای اشاره به مکان‌هایی که یک اتفاق درون آن‌ها رخ داده است از where استفاده می‌کنیم.",
  specialConditionFa:
    "شرط استثنا (تکمیلی): اگر نام مکان (مثل the shop، the house یا the park) نقش فاعل یا مفعول مستقیم جملهٔ بعدی را داشته باشد — به‌ویژه وقتی بلافاصله پس از جای‌خالی فعل بیاید — نباید از where استفاده کرد؛ باید which یا that گذاشت.",
  generalLabelFa: "مکان به معنای «در آن مکان» (where):",
  specialLabelFa: "مکان در نقش فاعلِ فعل بعدی (which / that):",
  comparisons: [
    {
      generalEn: "The shop where he bought the coat was old.",
      specialEn: "The shop which opened yesterday is very big.",
      noteFa: "در جملهٔ اول «در آن مغازه» خرید (where)؛ در جملهٔ دوم «مغازه خودش» باز شد (which / that).",
      origin: "supplementary",
    },
    {
      generalEn: "This is the quiet park where the old man walked.",
      specialEn: "This is the quiet park which had tall trees.",
      noteFa: "بعد از where جملهٔ کامل با فاعل دیگر می‌آید؛ بعد از which مستقیم فعل (had) می‌آید.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "story-g-3-sc1-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "The old house ___ stood on the hill was empty.",
    promptFa: "کدام ضمیر موصولی برای این اسم مکان درست است؟",
    cueHighlight: "بلافاصله بعد از جای‌خالی فعل stood آمده است",
    options: ["which", "where", "who", "when"],
    acceptedAnswers: ["which"],
    optionErrorMap: {
      1: "story-g-3-where-instead-of-which-for-place-subject",
      2: "story-g-3-who-which-swap",
    },
    correctReasonFa: "چون بلافاصله بعد از جای‌خالی فعل stood آمده و خانه خودش فاعل آن است، which (یا that) درست است نه where.",
    fullSentenceEn: "The old house which stood on the hill was empty.",
  },
  focusedHintFa:
    "تست سریع: آیا اسم مکان خودش کار را انجام می‌دهد (مثل stood / opened / had)؟ ← which یا that. آیا کار «در آن مکان» انجام می‌شود؟ ← where.",
  consolidationItems: [
    {
      id: "story-g-3-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "They visited the quiet park ___ the old man walked every morning.",
      promptFa: "تثبیت ۱: با توجه به اینکه پیرمرد «در آن پارک» قدم می‌زد، ضمیر درست را بنویسید:",
      cueHighlight: "در آن مکان + فاعل جداگانه (the old man) → where",
      acceptedAnswers: ["where"],
      correctReasonFa: "چون جملهٔ بعدی کامل است و عمل قدم زدن «در آن پارک» انجام شده، where درست است.",
      fullSentenceEn: "They visited the quiet park where the old man walked every morning.",
    },
    {
      id: "story-g-3-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "They visited the quiet park ___ had tall green trees.",
      promptFa: "تثبیت ۲: با توجه به اینکه بلافاصله فعل had آمده، ضمیر درست (which یا that) را بنویسید:",
      cueHighlight: "پارک خودش فاعل فعل had است → which / that",
      acceptedAnswers: ["which", "that"],
      itemErrorRules: [
        { errorCode: "story-g-3-where-instead-of-which-for-place-subject", exactWrong: ["where"], pattern: /^where$/i },
      ],
      correctReasonFa: "پارک خودش فاعل فعل had است؛ بنابراین which یا that درست است نه where.",
      fullSentenceEn: "They visited the quiet park which had tall green trees.",
    },
  ],
};
