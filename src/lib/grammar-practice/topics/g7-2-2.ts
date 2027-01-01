/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-2-2]` — کلمه پرسشی `Who` و فعل کمکی `Can` (`Who & Can`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۲ (صفحه ۵۴).
 * هشتمین مبحث پایه هفتم (`۸ / ۲۱`) و سی‌وهفتمین مبحث ثبت‌شده در رجیستری سراسری.
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_2_2_REINFORCEMENT_ITEMS, G7_2_2_TRANSFER_ITEMS } from "./g7-2-2-extra-items";
import { G7_2_2_ITEMS } from "./g7-2-2-items";
import { G7_2_2_ERROR_RULES, G7_2_2_REMEDIATION } from "./g7-2-2-rules";
import { G7_2_2_SPECIAL_CASE } from "./g7-2-2-special-case";

export const G7_2_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-2-2",
  lessonNumber: 2,
  titleFa: "کلمه پرسشی Who و فعل کمکی Can",
  titleEn: "Who & Can",
  prerequisites: [
    {
      id: "g7-0-3",
      labelFa: "شناخت ضمایر فاعلی و کاربرد کلمهٔ پرسشی What از مبحث g7-0-3",
    },
    {
      id: "g7-1-2",
      labelFa: "کاربرد فعل to be (am / is / are) در جمله از مبحث g7-1-2",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-2-2-diag-1",
      promptFa: "برای پرسیدن دربارهٔ «شخص» کدام کلمهٔ پرسشی درست است: Who یا What؟",
      promptEn: "To ask about a person, which question word is correct: Who or What?",
      options: ["Who (چه کسی — برای پرسش دربارهٔ شخص)", "What (چه چیزی — برای شیء یا عنوان)"],
      correctIndex: 0,
      explanationFa: "برای پرسیدن دربارهٔ هویت یک شخص («چه کسی؟») همیشه از Who استفاده می‌کنیم.",
    },
    {
      id: "g7-2-2-diag-2",
      promptFa: "در جملهٔ Hani is a doctor. فاعل جمله کدام کلمه است؟",
      promptEn: "In the sentence 'Hani is a doctor.', which word is the subject?",
      options: ["Hani (نام شخص در جایگاه فاعل)", "doctor (شغل شخص)"],
      correctIndex: 0,
      explanationFa: "Hani فاعل جمله است؛ هنگام ساخت سؤال با Who همین فاعل حذف شده و Who جای آن می‌نشیند: Who is a doctor?",
    },
  ],
  examples: [
    {
      en: "Hani is a doctor. → Who is a doctor?",
      fa: "هانی پزشک است. → چه کسی پزشک است؟",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۵۴ کتاب: با حذف فاعل (Hani) و قرار دادن Who در ابتدای جمله سؤال فاعلی ساخته می‌شود.",
    },
    {
      en: "Saro can play football.",
      fa: "سارو می‌تواند فوتبال بازی کند.",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۵۴ کتاب: فعل کمکی can برای بیان توانایی است و فعل اصلی (play) بعد از آن ساده می‌آید.",
    },
    {
      en: "Mrs. Karimi is our teacher. → Who is our teacher?",
      fa: "خانم کریمی معلم ماست. → چه کسی معلم ماست؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای حذف کامل فاعل (Mrs. Karimi) هنگام سؤال‌سازی با Who.",
    },
    {
      en: "I can swim.",
      fa: "من می‌توانم شنا کنم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای ساختار فاعل + can + شکل سادهٔ فعل (swim).",
    },
    {
      en: "She can speak English.",
      fa: "او می‌تواند انگلیسی صحبت کند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: حتی برای She پس از can هیچ -s به فعل speak اضافه نمی‌شود.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. بدون نگرانی ابتدا بررسی کنید: (۱) اگر جمله با can است، آیا دقیقاً شکل سادهٔ فعل بدون -s، -ing یا to نوشته‌اید؟ (۲) اگر سؤال با Who است، آیا فاعل جمله را حذف کرده‌اید؟",
  errorTaxonomy: G7_2_2_ERROR_RULES,
  specialCase: G7_2_2_SPECIAL_CASE,
  remediation: G7_2_2_REMEDIATION,
  items: G7_2_2_ITEMS,
  transferItems: G7_2_2_TRANSFER_ITEMS,
  reinforcementItems: G7_2_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: سؤال توانایی با Who در کلاس + جملهٔ خبری توانایی با can",
    instructionsFa:
      "بدون نگاه به صفحه ۵۴ کتاب دو بخش زیر را به انگلیسی بنویسید: (۱) یک سؤال با Who دربارهٔ توانایی در کلاس (مانند Who can speak English?) با حذف کامل فاعل و فعل ساده پس از can؛ (۲) یک جملهٔ خبری دربارهٔ توانایی خود یا یک دوست با ساختار فاعل + can + شکل سادهٔ فعل (مانند She can speak English.).",
    prompts: [
      {
        id: "g7-2-2-ret-who",
        labelFa: "۱. ساخت یک سؤال با Who دربارهٔ توانایی در کلاس (Who can + V1 ... ?):",
        placeholderEn: "Who can speak English?",
        requiredCues: [],
        targetTense: "g7-2-2-who-ability-question",
      },
      {
        id: "g7-2-2-ret-can",
        labelFa: "۲. نوشتن یک جملهٔ خبری بیان توانایی (Subject + can + V1):",
        placeholderEn: "She can speak English.",
        requiredCues: [],
        targetTense: "g7-2-2-can-ability-statement",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};
