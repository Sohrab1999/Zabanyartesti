/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-1-1] — بیان ملیت‌ها (Talking about Nationalities).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۱ (صفحات ۱۵ تا ۱۷).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_1_1_REINFORCEMENT_ITEMS, G8_1_1_TRANSFER_ITEMS } from "./g8-1-1-extra-items";
import { G8_1_1_ITEMS } from "./g8-1-1-items";
import { G8_1_1_ERROR_RULES, G8_1_1_REMEDIATION } from "./g8-1-1-rules";
import { G8_1_1_SPECIAL_CASE } from "./g8-1-1-special-case";

export const G8_1_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-1-1",
  lessonNumber: 1,
  titleFa: "بیان ملیت‌ها",
  titleEn: "Talking about Nationalities",
  prerequisites: [
    { id: "g7-1-2", labelFa: "صرف فعل to be با ضمایر فاعلی (am / is / are) از مبحث g7-1-2" },
    { id: "g7-4-2", labelFa: "جملات سوالی و پاسخ‌های کوتاه با فعل to be از مبحث g7-4-2" },
    { id: "g7-0-1", labelFa: "بزرگ‌نویسی اسامی خاص از مبحث g7-0-1" },
  ],
  diagnosticItems: [
    {
      id: "g8-1-1-diag-1",
      promptFa: "کدام گزینه از نظر استفاده یا حذف from پیش از کشور و ملیت درست است؟",
      promptEn: "Choose the correct sentence:",
      options: ["She is from France. / She is French.", "She is France. / She is from French."],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ صفحهٔ ۱۶–۱۷، پیش از نام کشور (France) حرف اضافهٔ from می‌آید و پیش از صفت ملیت (French) از from استفاده نمی‌شود.",
    },
    {
      id: "g8-1-1-diag-2",
      promptFa: "برای پرسیدن ملیتِ «او (مؤنث)» با الگوی دوم کتاب کدام جمله درست است؟",
      promptEn: "Which question correctly asks about her nationality?",
      options: ["What's her nationality?", "Where is her nationality?"],
      correctIndex: 0,
      explanationFa: "برای پرسیدن ملیت با اسم nationality از الگوی What's his / her / اسم's nationality? استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "Where is he from? — He is from France.",
      fa: "او اهل کجاست؟ — او اهل فرانسه است. (الگوی کشور مبدأ با from — ص ۱۶)",
      origin: "textbook",
    },
    {
      en: "What's her nationality? — She is Spanish.",
      fa: "ملیت او چیست؟ — او اسپانیایی است. (الگوی صفت ملیت بدون from — ص ۱۵ و ۱۷)",
      origin: "textbook",
    },
    {
      en: "You aren't from Spain. / I'm not from China.",
      fa: "شما اهل اسپانیا نیستید. / من اهل چین نیستم. (منفی با فعل to be — ص ۱۶)",
      origin: "textbook",
    },
    {
      en: "Are they from Iran? — Yes, they are. / No, they aren't.",
      fa: "آیا آنها اهل ایران هستند؟ — بله، هستند / نه، نیستند. (سوالی و پاسخ کوتاه — ص ۱۶ و ۱۷)",
      origin: "textbook",
    },
    {
      en: "You are Brazilian. ↔ You are from Brazil.",
      fa: "تو برزیلی هستی. ↔ تو اهل برزیل هستی. (تبدیل هم‌معنی کشور و ملیت — ص ۱۷)",
      origin: "textbook",
    },
    {
      en: "My cousin is from Italy, so he is Italian.",
      fa: "پسرعموی من اهل ایتالیاست، بنابراین او ایتالیایی است. (مثال تکمیلی تطبیقی)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. سه نکتهٔ صفحات ۱۵ تا ۱۷ را بررسی کنید: (۱) پیش از نام کشور حتماً from بیاورید؛ (۲) با صفت ملیت هیچ‌گاه from نگذارید؛ (۳) نام کشورها و ملیت‌ها همیشه با حرف بزرگ آغاز می‌شوند.",
  errorTaxonomy: G8_1_1_ERROR_RULES,
  specialCase: G8_1_1_SPECIAL_CASE,
  remediation: G8_1_1_REMEDIATION,
  items: G8_1_1_ITEMS,
  transferItems: G8_1_1_TRANSFER_ITEMS,
  reinforcementItems: G8_1_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: بیان کشور با from و بیان ملیت بدون from",
    instructionsFa:
      "بدون نگاه به صفحات ۱۵ تا ۱۷ کتاب، دو جملهٔ کوتاه بنویسید: (۱) معرفی زادگاه با نام کشور و حرف اضافهٔ from (مانند She is from France.)؛ (۲) بیان همان معنا با صفت ملیت و بدون from (مانند She is French.).",
    prompts: [
      {
        id: "g8-1-1-ret-country",
        labelFa: "۱. جمله با نام کشور و حرف اضافهٔ from (مانند Iran / France / Spain / Brazil):",
        placeholderEn: "She is from France.",
        requiredCues: [],
        targetTense: "g8-1-1-country-sentence",
      },
      {
        id: "g8-1-1-ret-nationality",
        labelFa: "۲. جمله با صفت ملیت و بدون from (مانند Iranian / French / Spanish / Brazilian):",
        placeholderEn: "She is French.",
        requiredCues: [],
        targetTense: "g8-1-1-nationality-sentence",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
