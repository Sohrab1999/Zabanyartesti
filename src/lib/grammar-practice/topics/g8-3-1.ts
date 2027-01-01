/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-3-1] — صفت‌های ملکی (Possessive Adjectives).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۳ (صفحات ۳۳ و ۳۴).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_3_1_REINFORCEMENT_ITEMS, G8_3_1_TRANSFER_ITEMS } from "./g8-3-1-extra-items";
import { G8_3_1_ITEMS } from "./g8-3-1-items";
import { G8_3_1_ERROR_RULES, G8_3_1_REMEDIATION } from "./g8-3-1-rules";
import { G8_3_1_SPECIAL_CASE } from "./g8-3-1-special-case";

export const G8_3_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-3-1",
  lessonNumber: 3,
  titleFa: "صفت‌های ملکی",
  titleEn: "Possessive Adjectives",
  prerequisites: [
    { id: "g7-1-1", labelFa: "شناخت ضمایر فاعلی (I, you, he, she, it, we, they) از مبحث g7-1-1" },
    { id: "g7-2-2", labelFa: "آشنایی پایه با کاربرد my, your, his, her, its, our, their از مبحث g7-2-2" },
  ],
  diagnosticItems: [
    {
      id: "g8-3-1-diag-1",
      promptFa: "در جملهٔ «She has two pens. ___ pens are on the table.» کدام صفت ملکی درست است؟",
      promptEn: "She has two pens. ___ pens are on the table.",
      options: ["Her (صفت ملکی پیرو مالک She است)", "Their (چون pens جمع است)"],
      correctIndex: 0,
      explanationFa: "انتخاب صفت ملکی تنها به مالک (She) بستگی دارد نه به مفرد یا جمع بودن شیء؛ بنابراین Her درست است.",
    },
    {
      id: "g8-3-1-diag-2",
      promptFa: "آیا جملهٔ «This bag is my.» درست است یا ناقص؟",
      promptEn: "Is 'This bag is my.' complete and correct?",
      options: ["ناقص است؛ صفت ملکی باید قبل از اسم بیاید (This is my bag.)", "درست است و می‌تواند بدون اسم بیاید"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ ۱ صفحهٔ ۳۴ کتاب، صفت‌های ملکی به‌تنهایی معنی ندارند و حتماً باید پیش از یک اسم بیایند.",
    },
  ],
  examples: [
    {
      en: "I have a bag. My bag is yellow.",
      fa: "من یک کیف دارم. کیف من زرد است. (مطابقت I با My — ص ۳۴)",
      origin: "textbook",
    },
    {
      en: "She has two pens. Her pens are on the table.",
      fa: "او دو خودکار دارد. خودکارهای او روی میز هستند. (ثابت ماندن Her برای جمعِ pens — ص ۳۴)",
      origin: "textbook",
    },
    {
      en: "We have a house. Our house is in this street.",
      fa: "ما یک خانه داریم. خانه‌مان در این خیابان است. (مطابقت We با Our — ص ۳۴)",
      origin: "textbook",
    },
    {
      en: "He has a car. His car is blue. / They have a dog. Their dog is white.",
      fa: "او یک ماشین دارد. ماشین او آبی است. / آن‌ها یک سگ دارند. سگ آن‌ها سفید است. (مثال تکمیلی)",
      origin: "supplementary",
    },
    {
      en: "The cat is drinking its milk. / Isfahan is famous for its old mosques.",
      fa: "گربه دارد شیرش را می‌نوشد. / اصفهان به‌خاطر مسجدهای قدیمی‌اش مشهور است. (مثال تکمیلی its)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. ابتدا مالک را در جملهٔ اول پیدا کنید (I→my, he→his, she→her, it→its, we→our, they→their) و مطمئن شوید صفت ملکی را دقیقاً پیش از اسم آورده‌اید.",
  errorTaxonomy: G8_3_1_ERROR_RULES,
  specialCase: G8_3_1_SPECIAL_CASE,
  remediation: G8_3_1_REMEDIATION,
  items: G8_3_1_ITEMS,
  transferItems: G8_3_1_TRANSFER_ITEMS,
  reinforcementItems: G8_3_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: ساخت دو جفت‌جمله با مالک They و مالک He (با اسم جمع)",
    instructionsFa:
      "بدون نگاه به صفحات ۳۳ و ۳۴ کتاب، دو جفت‌جملهٔ تازه با الگوی مثال‌های کتاب بنویسید: (۱) یک جفت‌جمله با They (They have ... Their ... is/are ...)؛ (۲) یک جفت‌جمله با مالک He و یک شیء جمع (He has two/three ... His ... are ...).",
    prompts: [
      {
        id: "g8-3-1-ret-they",
        labelFa: "۱. جفت‌جمله با مالک They و صفت ملکی Their پیش از اسم:",
        placeholderEn: "They have a house. Their house is big.",
        requiredCues: [],
        targetTense: "g8-3-1-they-pair",
      },
      {
        id: "g8-3-1-ret-he",
        labelFa: "۲. جفت‌جمله با مالک He و صفت ملکی His (حتی با اسم جمع):",
        placeholderEn: "He has two books. His books are new.",
        requiredCues: [],
        targetTense: "g8-3-1-he-plural-pair",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
