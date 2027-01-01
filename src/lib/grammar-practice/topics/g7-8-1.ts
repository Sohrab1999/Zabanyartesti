/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-8-1]` — پیشنهاد دادن (`Making Suggestions`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۸ (صفحات ۱۰۰ تا ۱۰۲).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_8_1_REINFORCEMENT_ITEMS, G7_8_1_TRANSFER_ITEMS } from "./g7-8-1-extra-items";
import { G7_8_1_ITEMS } from "./g7-8-1-items";
import { G7_8_1_ERROR_RULES, G7_8_1_REMEDIATION } from "./g7-8-1-rules";
import { G7_8_1_SPECIAL_CASE } from "./g7-8-1-special-case";

export const G7_8_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-8-1",
  lessonNumber: 8,
  titleFa: "پیشنهاد دادن",
  titleEn: "Making Suggestions",
  prerequisites: [
    { id: "g7-1-2", labelFa: "شناخت مخفف‌های I'm و That's از مبحث g7-1-2" },
    { id: "g7-5-2", labelFa: "پرسش What do you like...? و الگوی ساده در مبحث g7-5-2" },
  ],
  diagnosticItems: [
    {
      id: "g7-8-1-diag-1",
      promptFa: "شکل کامل عبارت I'd like چیست؟ (I had like یا I would like؟)",
      promptEn: "What is the full form of I'd like?",
      options: [
        "I would like (به معنای مایل هستم)",
        "I had like (شکل گذشته)",
      ],
      correctIndex: 0,
      explanationFa: "پیش از like، مخفف I'd همیشه معادل I would است (I'd like = I would like به معنای مایل هستم).",
    },
    {
      id: "g7-8-1-diag-2",
      promptFa: "بعد از Let's فعل به چه شکلی می‌آید؟ (Let's have یا Let's to have؟)",
      promptEn: "What verb form comes after Let's?",
      options: [
        "Let's have (فعل ساده بدون to و بدون -ing)",
        "Let's to have (همراه با to یا -ing)",
      ],
      correctIndex: 0,
      explanationFa: "بعد از Let's همیشه شکل سادهٔ فعل می‌آید و هرگز از to یا -ing استفاده نمی‌کنیم.",
    },
  ],
  examples: [
    {
      en: "I'm hungry. / I'm thirsty. / I feel hungry/thirsty.",
      fa: "من گرسنه‌ام / من تشنه‌ام / احساس گرسنگی یا تشنگی دارم.",
      origin: "textbook",
      noteFa: "عبارت‌های آغازگر موقعیت نیاز در صفحه ۱۰۲ کتاب.",
    },
    {
      en: "How about some cake and milk?",
      fa: "نظرت در مورد مقداری کیک و شیر چیه؟",
      origin: "textbook",
      noteFa: "الگوی پیشنهاد پرسشی صفحه ۱۰۲: How about + some + اسم؟ (در پایه هفتم از V-ing استفاده نمی‌کنیم).",
    },
    {
      en: "Let's have something to drink. / Let's take something to eat/drink.",
      fa: "بیا چیزی برای نوشیدن بخوریم / چیزی برای خوردن یا نوشیدن برداریم.",
      origin: "textbook",
      noteFa: "الگوی پیشنهاد خبری صفحه ۱۰۲: Let's + فعل ساده (have / take).",
    },
    {
      en: "Sounds good, but I'd like some tea with my cake. / That's my favorite!",
      fa: "بسیار عالی، اما من با کیک‌ام چای ترجیح می‌دهم / این مورد علاقهٔ من است!",
      origin: "textbook",
      noteFa: "پاسخ و بیان ترجیح مودبانه صفحه ۱۰۰ کتاب (I'd like = I would like).",
    },
    {
      en: "What's your favorite food? — Rice and kebab. / What's your favorite drink? — Orange juice.",
      fa: "غذای مورد علاقهٔ شما چیست؟ برنج و کباب. / نوشیدنی مورد علاقهٔ شما چیست؟ آب پرتقال.",
      origin: "textbook",
      noteFa: "پرسش و پاسخ غذا و نوشیدنی مورد علاقه در صفحه ۱۰۱ کتاب.",
    },
    {
      en: "How about some orange juice?",
      fa: "نظرت در مورد مقداری آب پرتقال چیه؟ (مثال تکمیلی بر پایهٔ الگوی صفحه ۱۰۲)",
      origin: "supplementary",
    },
    {
      en: "Let's eat some pizza.",
      fa: "بیا مقداری پیتزا بخوریم. (مثال تکمیلی پیشنهاد با فعل ساده پس از Let's)",
      origin: "supplementary",
    },
    {
      en: "I'd like some milk, please.",
      fa: "لطفاً مقداری شیر میل دارم. (مثال تکمیلی بیان ترجیح مودبانه)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای درس ۸ منطبق نبود. با توجه به ادامهٔ جمله یکی از ۳ الگوی دقیق را انتخاب کنید: (۱) پیش از some + اسم و علامت سؤال: How about some ...?؛ (۲) پیش از فعل ساده: Let's + فعل ساده.؛ (۳) برای بیان ترجیح: I'd like (= I would like) some ...",
  errorTaxonomy: G7_8_1_ERROR_RULES,
  specialCase: G7_8_1_SPECIAL_CASE,
  remediation: G7_8_1_REMEDIATION,
  items: G7_8_1_ITEMS,
  transferItems: G7_8_1_TRANSFER_ITEMS,
  reinforcementItems: G7_8_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: پیشنهاد نوشیدنی و پاسخ مودبانه برای «I feel thirsty.»",
    instructionsFa:
      "بدون نگاه به صفحات ۱۰۰ تا ۱۰۲ کتاب، برای موقعیت «I feel thirsty.» ابتدا یک پیشنهاد نوشیدنی (با How about some ...? یا Let's + فعل ساده.) و سپس یک پاسخ ترجیح مودبانه (با I'd like some ... یا I would like some ...) بنویسید:",
    prompts: [
      {
        id: "g7-8-1-ret-suggestion",
        labelFa: "۱. پیشنهاد نوشیدنی برای موقعیت I feel thirsty. (با How about some ...? یا Let's + فعل ساده):",
        placeholderEn: "How about some orange juice?",
        requiredCues: [],
        targetTense: "g7-8-1-drink-suggestion",
      },
      {
        id: "g7-8-1-ret-preference",
        labelFa: "۲. پاسخ مودبانه و بیان ترجیح خوراکی/نوشیدنی با I'd like some ...:",
        placeholderEn: "Sounds good, but I'd like some tea.",
        requiredCues: [],
        targetTense: "g7-8-1-id-like-preference-reply",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
