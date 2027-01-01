/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-5-2]` — زمان حال ساده (`Present Simple`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۵ (صفحهٔ ۸۲).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_5_2_REINFORCEMENT_ITEMS, G7_5_2_TRANSFER_ITEMS } from "./g7-5-2-extra-items";
import { G7_5_2_ITEMS } from "./g7-5-2-items";
import { G7_5_2_ERROR_RULES, G7_5_2_REMEDIATION } from "./g7-5-2-rules";
import { G7_5_2_SPECIAL_CASE } from "./g7-5-2-special-case";

export const G7_5_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-5-2",
  lessonNumber: 5,
  titleFa: "زمان حال ساده",
  titleEn: "Present Simple",
  prerequisites: [
    { id: "g7-1-1", labelFa: "شناخت ضمایر فاعلی و تشخیص سوم شخص مفرد (he/she/it و اسم یک نفر) از مبحث g7-1-1" },
  ],
  diagnosticItems: [
    {
      id: "g7-5-2-diag-1",
      promptFa: "کدام یک از فاعل‌های زیر «سوم شخص مفرد» است و در جملهٔ مثبت -s یا -es می‌گیرد؟",
      promptEn: "Which subject is 3rd-person singular?",
      options: [
        "Mr. Lotfi (اسم مفرد یک نفر)",
        "they (ضمیر جمع: آن‌ها)",
      ],
      correctIndex: 0,
      explanationFa: "Mr. Lotfi یک نفر (سوم شخص مفرد) است، پس در جملهٔ مثبت فعل آن -s/-es می‌گیرد (Mr. Lotfi teaches...).",
    },
    {
      id: "g7-5-2-diag-2",
      promptFa: "در پرسش Does he ___ (teach/teaches) English? پس از Does کدام شکل فعل درست است؟",
      promptEn: "Does he ___ English?",
      options: [
        "teach (شکل سادهٔ فعل بدون -es)",
        "teaches (همراه با -es)",
      ],
      correctIndex: 0,
      explanationFa: "در حضور فعل کمکی Does یا doesn't، فعل اصلی همیشه به شکل سادهٔ خالص می‌آید (teach).",
    },
  ],
  examples: [
    {
      en: "Mr. Lotfi teaches us English.",
      fa: "آقای لطفی به ما انگلیسی تدریس می‌کند. (فاعل سوم شخص مفرد ← teach + es)",
      origin: "textbook",
      noteFa: "مثال مستقیم صفحهٔ ۸۲ کتاب + تست خط ۳۲ درس ۵ (تنها مثال جمله‌ای منبع برای g7-5-2).",
    },
    {
      en: "Subject + Verb (simple) + Object + Adverb of Manner + Place + Time",
      fa: "فرمول ترتیب اجزای جمله در صفحهٔ ۸۲ کتاب.",
      origin: "textbook",
      noteFa: "نمایانگر جایگاه فاعل، فعل، مفعول و قیدهای حالت، مکان و زمان در حال ساده.",
    },
    {
      en: "I play football every Friday.",
      fa: "من هر جمعه فوتبال بازی می‌کنم. (مثال تکمیلی: فاعل I ← فعل ساده)",
      origin: "supplementary",
    },
    {
      en: "She reads a book every night.",
      fa: "او هر شب کتاب می‌خواند. (مثال تکمیلی: مثبت سوم شخص مفرد با -s)",
      origin: "supplementary",
    },
    {
      en: "He doesn't watch TV.",
      fa: "او تلویزیون تماشا نمی‌کند. (مثال تکمیلی منفی سوم شخص با doesn't + فعل ساده)",
      origin: "supplementary",
    },
    {
      en: "Does she like apples? / Do they live in Tehran?",
      fa: "آیا او سیب دوست دارد؟ / آیا آن‌ها در تهران زندگی می‌کنند؟ (مثال تکمیلی سؤالی با do/does)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. دو مورد را بررسی کنید: (۱) آیا فاعل سوم شخص مفرد است (he/she/it یا اسم مفرد)؟ (۲) آیا do/does یا don't/doesn't در جمله هست؟ به یاد داشته باشید در حضور فعل کمکی، فعل اصلی ساده می‌آید.",
  errorTaxonomy: G7_5_2_ERROR_RULES,
  specialCase: G7_5_2_SPECIAL_CASE,
  remediation: G7_5_2_REMEDIATION,
  items: G7_5_2_ITEMS,
  transferItems: G7_5_2_TRANSFER_ITEMS,
  reinforcementItems: G7_5_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: کار روزانهٔ یکی از اعضای خانواده (مثبت، منفی، سؤالی)",
    instructionsFa:
      "بدون نگاه به صفحهٔ ۸۲ کتاب، ۳ جملهٔ تازه دربارهٔ کار روزانهٔ یکی از اعضای خانواده بنویسید: (۱) جملهٔ مثبت سوم شخص مفرد با -s/-es؛ (۲) جملهٔ منفی با doesn't + فعل ساده؛ (۳) جملهٔ سؤالی با Does + فاعل + فعل ساده؟",
    prompts: [
      {
        id: "g7-5-2-ret-aff",
        labelFa: "۱. جملهٔ مثبت سوم شخص مفرد با -s یا -es (مانند My father teaches math.):",
        placeholderEn: "My father teaches math every day.",
        requiredCues: [],
        targetTense: "g7-5-2-affirmative-third-person",
      },
      {
        id: "g7-5-2-ret-neg",
        labelFa: "۲. جملهٔ منفی با doesn't یا does not + فعل ساده (مانند He doesn't watch TV.):",
        placeholderEn: "He doesn't watch TV at night.",
        requiredCues: [],
        targetTense: "g7-5-2-negative-doesn-t-base",
      },
      {
        id: "g7-5-2-ret-q",
        labelFa: "۳. جملهٔ سؤالی با Does + فاعل + فعل ساده؟ (مانند Does she read a book?):",
        placeholderEn: "Does she read a book every night?",
        requiredCues: [],
        targetTense: "g7-5-2-question-does-base",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true },
};
