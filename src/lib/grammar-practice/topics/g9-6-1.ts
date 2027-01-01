/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-6-1] — ضمایر مفعولی (Object Pronouns).
 * پایه نهم · grade-9 (Prospect 3) · درس ۶ (Health and Injuries، صفحه ۹۴ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_6_1_REINFORCEMENT_ITEMS, G9_6_1_TRANSFER_ITEMS } from "./g9-6-1-extra-items";
import { G9_6_1_ITEMS } from "./g9-6-1-items";
import { G9_6_1_ERROR_RULES, G9_6_1_REMEDIATION } from "./g9-6-1-rules";
import { G9_6_1_SPECIAL_CASE } from "./g9-6-1-special-case";

export const G9_6_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-6-1",
  lessonNumber: 6,
  titleFa: "ضمایر مفعولی",
  titleEn: "Object Pronouns",
  prerequisites: [
    { id: "g9-1-1", labelFa: "ضمایر فاعلی از مبحث g9-1-1" },
    { id: "g9-3-2", labelFa: "صفات ملکی (تفکیک her ملکی از her مفعولی) از مبحث g9-3-2" },
  ],
  diagnosticItems: [
    {
      id: "g9-6-1-diag-1",
      promptFa: "در جملهٔ Our teacher was angry with ___ کدام ضمیر درست است؟",
      promptEn: "Which pronoun completes: Our teacher was angry with ___?",
      options: ["us (مفعولی)", "we (فاعلی)"],
      correctIndex: 0,
      explanationFa: "بعد از حرف اضافهٔ with همیشه ضمیر مفعولی (us) می‌آید.",
    },
    {
      id: "g9-6-1-diag-2",
      promptFa: "کدام ترتیب در انگلیسی مؤدبانه‌تر و درست‌تر است؟",
      promptEn: "Which order is polite and correct in English?",
      options: ["my father and I", "I and my father"],
      correctIndex: 0,
      explanationFa: "در ترکیب با and، ضمایر I و we همیشه بعد از اسامی و ضمایر دیگر قرار می‌گیرند.",
    },
  ],
  examples: [
    { en: "Our teacher was angry with us.", fa: "معلم‌مان از دست ما عصبانی بود (بعد از حرف اضافه).", origin: "textbook" },
    { en: "Give me a ring tomorrow.", fa: "فردا به من زنگ بزن (بعد از فعل).", origin: "textbook" },
    { en: "When he comes in, please tell him I phoned.", fa: "هر وقت آمد، لطفاً به او بگویید که من زنگ زدم.", origin: "textbook" },
    { en: "I'm older than you.", fa: "من از تو بزرگ‌ترم (پس از than).", origin: "textbook" },
    { en: "'I'm hungry.' 'Me too.'", fa: "«من گرسنه‌ام.» «من هم همین‌طور.» (پاسخ کوتاه).", origin: "textbook" },
    { en: "you and I / my father and I / them and us", fa: "ترتیب ادب: I و we آخر می‌آیند.", origin: "textbook" },
    { en: "you and your wife / I saw you and her.", fa: "ترتیب ادب: you اول می‌آید (you and her در جایگاه مفعولی).", origin: "textbook" },
    { en: "Sara is my friend. I see her every day.", fa: "مثال تکمیلی ضمیر مفعولی پس از فعل.", origin: "supplementary" },
    { en: "They are late. Wait for them.", fa: "مثال تکمیلی ضمیر مفعولی پس از حرف اضافه.", origin: "supplementary" },
    { en: "I bought a book and gave it to him.", fa: "مثال تکمیلی ترکیب دو ضمیر مفعولی it و him.", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. دو بررسی انجام دهید: (۱) جای‌خالی قبل از فعل است (فاعلی) یا بعد از فعل/حرف اضافه (مفعولی)؟ (۲) مرجع آن مفرد/جمع و مذکر/مؤنث است؟",
  errorTaxonomy: G9_6_1_ERROR_RULES,
  specialCase: G9_6_1_SPECIAL_CASE,
  remediation: G9_6_1_REMEDIATION,
  items: G9_6_1_ITEMS,
  transferItems: G9_6_1_TRANSFER_ITEMS,
  reinforcementItems: G9_6_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: بعد از فعل و بعد از حرف اضافه",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) یک جملهٔ تازه با ضمیر مفعولی بعد از فعل بنویسید؛ (۲) یک جملهٔ تازه با ضمیر مفعولی بعد از حرف اضافه (with / to / for / at) بسازید.",
    prompts: [
      {
        id: "g9-6-1-ret-verb",
        labelFa: "۱. جمله با ضمیر مفعولی بعد از فعل اصلی:",
        placeholderEn: "Sara is my friend. I see her every day.",
        requiredCues: [],
        targetTense: "g9-6-1-after-verb",
      },
      {
        id: "g9-6-1-ret-prep",
        labelFa: "۲. جمله با ضمیر مفعولی بعد از حرف اضافه (with / to / for):",
        placeholderEn: "They are late. Wait for them.",
        requiredCues: [],
        targetTense: "g9-6-1-after-prep",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
