/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-4-2] — قیدهای تکرار و جایگاه آن‌ها (Adverbs of Frequency).
 * پایه نهم · grade-9 (Prospect 3) · درس ۴ (Services، صفحه ۷۲ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_4_2_REINFORCEMENT_ITEMS, G9_4_2_TRANSFER_ITEMS } from "./g9-4-2-extra-items";
import { G9_4_2_ITEMS } from "./g9-4-2-items";
import { G9_4_2_ERROR_RULES, G9_4_2_REMEDIATION } from "./g9-4-2-rules";
import { G9_4_2_SPECIAL_CASE } from "./g9-4-2-special-case";

export const G9_4_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-4-2",
  lessonNumber: 4,
  titleFa: "قیدهای تکرار و جایگاه آن‌ها",
  titleEn: "Adverbs of Frequency",
  prerequisites: [
    { id: "g9-1-1", labelFa: "تشخیص فعل کمکی از فعل اصلی از مبحث g9-1-1" },
    { id: "g9-1-2", labelFa: "صرف فعل to be از مبحث g9-1-2" },
    { id: "g9-3-1", labelFa: "معنای قیدهای تکرار از مبحث g9-3-1" },
  ],
  diagnosticItems: [
    {
      id: "g9-4-2-diag-1",
      promptFa: "در کدام جمله جایگاه قید always درست است؟",
      promptEn: "Which sentence puts always in the correct position?",
      options: ["He is always ill.", "He always is ill."],
      correctIndex: 0,
      explanationFa: "طبق قانون ۲، قید تکرار پس از فعل to be (am/is/are/was/were) می‌آید: He is always ill.",
    },
    {
      id: "g9-4-2-diag-2",
      promptFa: "در جملهٔ He can ___ learn English. (never) قید کجا می‌نشیند؟",
      promptEn: "Where does never go in He can ___ learn English?",
      options: ["بین can و learn (He can never learn)", "پیش از can (He never can learn)"],
      correctIndex: 0,
      explanationFa: "طبق قانون ۳، وقتی فعل کمکی (مثل can) داریم، قید تکرار میان فعل کمکی و فعل اصلی می‌آید.",
    },
  ],
  examples: [
    { en: "I always watch TV in the morning.", fa: "قانون ۱ (پیش از فعل اصلی): همیشه صبح‌ها تلویزیون تماشا می‌کنم.", origin: "textbook" },
    { en: "She never listens to music because she is a real Muslim.", fa: "قانون ۱ + حفظ s سوم شخص با never بدون doesn't.", origin: "textbook" },
    { en: "He is always ill.", fa: "قانون ۲ (پس از to be): او همیشه مریض است.", origin: "textbook" },
    { en: "We were never tired at break times.", fa: "قانون ۲ در گذشته: ما در زنگ تفریح هرگز خسته نبودیم.", origin: "textbook" },
    { en: "He can never learn English.", fa: "قانون ۳ (بین کمکی و اصلی): او هرگز نمی‌تواند انگلیسی یاد بگیرد.", origin: "textbook" },
    { en: "I have always been tired in my classes.", fa: "قانون ۳ با have + been: بین فعل کمکی have و been.", origin: "textbook" },
    { en: "Why do you always get up so early?", fa: "قانون ۴ (پس از فاعل در سؤال): چرا همیشه این‌قدر زود بیدار می‌شوی؟", origin: "textbook" },
    { en: "They usually go to school by bus.", fa: "مثال تکمیلی قانون ۱ با usually.", origin: "supplementary" },
    { en: "Are you often late for class?", fa: "مثال تکمیلی قانون ۴ با to be در سؤال.", origin: "supplementary" },
    { en: "She will always remember you.", fa: "مثال تکمیلی قانون ۳ با will.", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار منطبق نبود. نوع جمله را مشخص کنید: (۱) سؤالی؟ پس از فاعل؛ (۲) کمکی + اصلی؟ بین دو فعل؛ (۳) فقط to be؟ پس از to be؛ (۴) فقط فعل اصلی؟ پیش از فعل اصلی.",
  errorTaxonomy: G9_4_2_ERROR_RULES,
  specialCase: G9_4_2_SPECIAL_CASE,
  remediation: G9_4_2_REMEDIATION,
  items: G9_4_2_ITEMS,
  transferItems: G9_4_2_TRANSFER_ITEMS,
  reinforcementItems: G9_4_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: ۴ قانون طلایی جایگاه قید تکرار",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) یک جمله با فعل اصلی (قید پیش از فعل اصلی) و یک جمله با to be (قید پس از to be) بنویسید؛ (۲) یک جمله با فعل کمکی/مدال (بین کمکی و اصلی) و یک سؤال (قید پس از فاعل) بسازید.",
    prompts: [
      {
        id: "g9-4-2-ret-r12",
        labelFa: "۱. قوانین ۱ و ۲ (پیش از فعل اصلی و پس از to be):",
        placeholderEn: "I always watch TV. He is always ill.",
        requiredCues: [],
        targetTense: "g9-4-2-simple-be",
      },
      {
        id: "g9-4-2-ret-r34",
        labelFa: "۲. قوانین ۳ و ۴ (بین کمکی و اصلی + سؤال):",
        placeholderEn: "She will always remember you. Are you often late?",
        requiredCues: [],
        targetTense: "g9-4-2-aux-question",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 2, requireSpecialCase: true },
};
