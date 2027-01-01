/**
 * تمرین‌های تقویتی (`ref-1..ref-2`) و انتقالی (`tr-1..tr-2`) برای مبحث [g12-1-2] (`grade-12:g12-1-2`).
 * شامل راهنمای نرم بریتانیایی/کنکوری برای `has` ملکی (نکتهٔ ۱۸)، جملات مرکب، `have + P.P.` و `'s = has / Nothing`.
 */

import type { PracticeItem } from "../types";

export const G12_1_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-2-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Your cousin seldom wants to speak about his problems, ___? / Everything is really neat, ___?",
    promptFa: "تقویتی ۱ (نکتهٔ ۹ قید منفی‌ساز seldom + نکتهٔ ۱۱ ضمیر غیرانسان everything):",
    cueHighlight: "seldom (قید منفی‌ساز، حال ساده wants) ← does he | Everything (غیرانسان) ← isn't it",
    options: [
      "does he / isn't it",
      "doesn't he / isn't it",
      "does he / aren't they",
      "does not he / isn't it",
    ],
    acceptedAnswers: ["does he / isn't it"],
    optionErrorMap: {
      1: "g12-1-2-double-negative-with-semi-neg",
      2: "g12-1-2-singular-for-everybody",
      3: "g12-1-2-uncontracted-not",
    },
    correctReasonFa: "مثال‌های رسمی خطوط ۶۲۵ و ۶۵۰ منبع: seldom جمله را منفی می‌کند (does he) و برای everything ضمیر غیرانسان it می‌آید (isn't it).",
    fullSentenceEn: "Your cousin seldom wants to speak about his problems, does he? / Everything is really neat, isn't it?",
  },
  {
    id: "g12-1-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Your brother has an expensive Italian golden watch, ___?",
    promptFa: "تقویتی ۲ (نکتهٔ ۱۸ خط ۷۴۱ — has به معنای «داشتن»؛ تگ معیار کنکور را بنویسید):",
    cueHighlight: "has + اسم (بدون P.P.) ← در انگلیسی بریتانیایی گاهی hasn't شنیده می‌شود، اما معیار کتاب و کنکور doesn't he است",
    acceptedAnswers: ["doesn't he", "doesn't he?"],
    itemErrorRules: [
      { errorCode: "g12-1-2-have-main-vs-aux", exactWrong: ["hasn't he", "hasn't he?"], pattern: /^hasn't\s+he$/i },
      { errorCode: "g12-1-2-uncontracted-not", exactWrong: ["does not he", "has not he"], pattern: /\b(?:does|has)\s+not\s+he\b/i },
    ],
    correctReasonFa: "نکتهٔ ۱۸ منبع: هرچند «hasn't he?» در انگلیسی بریتانیایی شنیده می‌شود، اما در کتاب درسی و آزمون کنکور has به معنای داشتن فعل اصلی است و فرم «doesn't he?» ارجح و استاندارد است.",
    fullSentenceEn: "Your brother has an expensive Italian golden watch, doesn't he?",
  },
];

export const G12_1_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-2-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "He'll turn the TV off before he goes to bed, ___? / Up to now, he hasn't arrived at home on time, ___?",
    promptFa: "انتقالی ۱ (نکتهٔ ۱۶ جملهٔ مرکب روی بند پایه + نکتهٔ ۱۷ has کمکی پیش از P.P.):",
    cueHighlight: "بند پایه He'll (= He will) ← won't he | hasn't arrived (+ P.P.) ← has he",
    options: [
      "won't he / has he",
      "doesn't he / has he",
      "won't he / does he",
      "will not he / has he",
    ],
    acceptedAnswers: ["won't he / has he"],
    optionErrorMap: {
      2: "g12-1-2-have-main-vs-aux",
      3: "g12-1-2-uncontracted-not",
    },
    correctReasonFa: "مثال‌های رسمی خطوط ۷۱۵ و ۷۲۹ منبع: در جملهٔ مرکب بند پایه (He'll turn...) ملاک است (won't he) و در hasn't arrived چون P.P. داریم، has کمکی است و تگ «has he» می‌شود.",
    fullSentenceEn: "He'll turn the TV off before he goes to bed, won't he? / Up to now, he hasn't arrived at home on time, has he?",
  },
  {
    id: "g12-1-2-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "She's already left the office, ___? / Nothing was damaged in the fire, ___?",
    promptFa: "انتقالی ۲ (تشخیص 's = has پیش از P.P. + ترکیب نکتهٔ ۹ و ۱۱ روی Nothing):",
    cueHighlight: "She's + already + left (P.P.) یعنی She has ← hasn't she | Nothing (منفی + غیرانسان) ← was it",
    options: [
      "hasn't she / was it",
      "isn't she / was it",
      "hasn't she / wasn't it",
      "doesn't she / was it",
    ],
    acceptedAnswers: ["hasn't she / was it"],
    optionErrorMap: {
      2: "g12-1-2-double-negative-with-semi-neg",
      3: "g12-1-2-have-main-vs-aux",
    },
    correctReasonFa: "مثال‌های تکمیلی سند بالادستی: چون پس از She's شکل سوم فعل (left) آمده، مخفف She has است (hasn't she)؛ و Nothing هم منفی است هم غیرانسان پس تگ مثبتِ «was it» درست است.",
    fullSentenceEn: "She's already left the office, hasn't she? / Nothing was damaged in the fire, was it?",
  },
];
