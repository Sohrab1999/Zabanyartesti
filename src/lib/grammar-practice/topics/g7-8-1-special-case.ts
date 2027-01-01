/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-8-1]` (صفحات ۱۰۰ تا ۱۰۲ جزوه):
 * تمایز ساختاری How about some + اسم؟ در برابر Let's + فعل ساده و بازکردن درست مخفف I'd like = I would like.
 */

import type { SpecialCaseModule } from "../types";

export const G7_8_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-8-1-sc-how-about-vs-lets-and-id-like",
  titleFa: "مورد ویژه: مرز ساختاری How about some + اسم؟ با Let's + فعل ساده و مخفف I'd like",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۸، صفحات ۱۰۰ تا ۱۰۲: پیشنهاد دادن و I'd like)",
  generalRuleFa:
    "هر دو عبارت How about و Let's در مکالمه‌های روزمره برای پیشنهاد دادن غذا، نوشیدنی یا کار به کار می‌روند.",
  specialConditionFa:
    "در سطح درس ۸ پایه هفتم، الگوی How about همیشه با some + اسم و علامت سؤال (?) می‌آید (و از V-ing استفاده نمی‌کنیم)، اما پس از Let's همیشه فعل ساده بدون to و بدون -ing و با نقطه (.) قرار می‌گیرد؛ همچنین پیش از like، مخفف I'd همواره به معنای I would است نه I had.",
  generalLabelFa: "ساختار پیشنهادی پرسشی با اسم (How about some ...?):",
  specialLabelFa: "پیشنهاد با فعل ساده (Let's + V1) و ترجیح با I'd like:",
  comparisons: [
    {
      generalEn: "How about some cake and milk?",
      specialEn: "Let's have something to drink.",
      noteFa: "بعد از How about ترکیب some + اسم و علامت سؤال می‌آید، اما بعد از Let's فعل سادهٔ خالص (have) قرار می‌گیرد.",
      origin: "textbook",
    },
    {
      generalEn: "I'd like some tea.",
      specialEn: "I would like some tea.",
      noteFa: "عبارت I'd like شکل کوتاه‌شدهٔ I would like است و هرگز به معنی I had like نیست.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-8-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "___ some milk? / ___ take something to eat.",
    promptFa: "کدام جفت گزینه هر دو جای‌خالی (___ some milk? و ___ take something to eat.) را به‌درستی کامل می‌کند؟",
    cueHighlight: "جملهٔ اول با some + اسم و علامت سؤال است؛ جملهٔ دوم فعل سادهٔ take دارد",
    options: [
      "How about / Let's",
      "Let's / How about",
      "How about / Let's to",
      "I'd / Let's",
    ],
    acceptedAnswers: ["How about / Let's"],
    optionErrorMap: {
      1: "g7-8-1-how-about-vs-lets-structure",
      2: "g7-8-1-to-after-lets",
      3: "g7-8-1-id-like-expansion-error",
    },
    correctReasonFa: "پیش از some milk? ساختار How about و پیش از فعل سادهٔ take عبارت Let's بدون to می‌آید.",
    fullSentenceEn: "How about some milk? / Let's take something to eat.",
  },
  focusedHintFa:
    "در جملهٔ اول ترکیب some + اسم و علامت سؤال (?) داریم پس How about می‌آید؛ در جملهٔ دوم فعل سادهٔ take داریم پس فقط Let's (بدون to و بدون -ing) درست است.",
  consolidationItems: [
    {
      id: "g7-8-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "A: I'm thirsty. B: ___ have something to drink.",
      promptFa: "مکالمه را با عبارت درست پیشنهاد با فعل ساده (بدون to) کامل کنید: B: ___ have something to drink.",
      cueHighlight: "پیش از فعل سادهٔ have و با نقطهٔ پایانی ← Let's",
      acceptedAnswers: ["Let's", "Lets", "Let us"],
      itemErrorRules: [
        { errorCode: "g7-8-1-how-about-vs-lets-structure", exactWrong: ["How about", "How about some"], pattern: /\bhow\s+about\b/i },
        { errorCode: "g7-8-1-to-after-lets", exactWrong: ["Let's to", "Let's having"], pattern: /\b(?:to|having)\b/i },
      ],
      correctReasonFa: "چون ادامهٔ جمله با فعل سادهٔ have می‌آید، ساختار درست پیشنهادی Let's است.",
      fullSentenceEn: "Let's have something to drink.",
    },
    {
      id: "g7-8-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "A: Sounds good, but ___ some orange juice.",
      promptFa: "جملهٔ بیان ترجیح مودبانه («مایل هستم» — I'd like یا I would like) را کامل کنید:",
      cueHighlight: "I'd like = I would like (نه I had like و بدون حذف like)",
      acceptedAnswers: ["I'd like", "I would like", "Id like"],
      itemErrorRules: [
        {
          errorCode: "g7-8-1-id-like-expansion-error",
          exactWrong: ["I had like", "I did like", "I'd", "Id", "I'd likes", "I'd liked", "I'd liking"],
          pattern: /\b(?:had|did|likes|liked|liking)\b|^i['’]?d$/i,
        },
      ],
      correctReasonFa: "برای بیان میل یا ترجیح مودبانه از I'd like (معادل I would like) پیش از some orange juice استفاده می‌کنیم.",
      fullSentenceEn: "Sounds good, but I'd like some orange juice.",
    },
  ],
};
