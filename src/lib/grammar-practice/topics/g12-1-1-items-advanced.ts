/**
 * ۵ تمرین اصلی پیشرفته و کنکوری (`q6` تا `q10`) برای مبحث [g12-1-1] (`grade-12:g12-1-1`):
 * پوشش تست‌های رسمی `L47, C31, L54`، دو سؤال مستقلِ تلهٔ افعال لازم، حرف اضافهٔ `with`،
 * سؤالی تک‌کمکی (مثال خط ۳۳۴ منبع) و پرسش استدلال و اطمینان دانش‌آموز.
 */

import type { PracticeItem } from "../types";

export const G12_1_1_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-1-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "All the food ________ before we got to the picnic, so something ________ about it now.",
    promptFa: "ترکیب دو تست رسمی (`questions-lesson-1.ts` خط ۴۷ گذشته کامل + `questions-comprehensive.ts` خط ۳۱ فعل ناقص):",
    cueHighlight: "قبل از got (گذشته کامل مجهول ← had been eaten) + فعل ناقص مجهول (should be done)",
    options: [
      "had been eaten / should be done",
      "had eaten / should be done",
      "has been eaten / must do",
      "had been eaten / were done",
    ],
    acceptedAnswers: ["had been eaten / should be done"],
    optionErrorMap: {
      1: "g12-1-1-missing-be-being-been",
      2: "g12-1-1-missing-be-being-been",
      3: "g12-1-1-aux-agreement-old-subject",
    },
    correctReasonFa: "خورده شدن غذا پیش از رسیدن ما (before we got) گذشته کامل مجهول است (had been eaten) و پس از فعل ناقص should ساختار مجهول «should be done» می‌آید.",
    fullSentenceEn: "All the food had been eaten before we got to the picnic, so something should be done about it now.",
  },
  {
    id: "g12-1-1-q7",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "The terrible earthquake ________ at midnight, and two old bridges ________.",
    promptFa: "تلهٔ شماره‌یک کنکور (فعل لازم ۱ — خط قرمز افعال جدول ص ۲۷: happen مجهول نمی‌شود):",
    cueHighlight: "happen فعل لازم است ← فقط معلوم (happened) | bridges پذیرندهٔ عمل ← مجهول جمع (were destroyed)",
    options: [
      "happened / were destroyed",
      "was happened / were destroyed",
      "happened / destroyed",
      "was happened / was destroyed",
    ],
    acceptedAnswers: ["happened / were destroyed"],
    optionErrorMap: {
      1: "g12-1-1-intransitive-passivized",
      2: "g12-1-1-missing-be-being-been",
      3: "g12-1-1-intransitive-passivized",
    },
    correctReasonFa: "فعل happen لازم (ناگذر) است و هرگز مجهول نمی‌شود (happened)؛ اما دو پل تخریب شدند، پس مجهول جمع «were destroyed» درست است.",
    fullSentenceEn: "The terrible earthquake happened at midnight, and two old bridges were destroyed.",
  },
  {
    id: "g12-1-1-q8",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "The yard ___ (cover / snow) last winter.",
    promptFa: "مثال رسمی ص ۲۸ (`grammar.ts` خط ۱۶۹ — کاربرد حرف اضافهٔ with برای عامل غیرانسان/پوشش):",
    cueHighlight: "گذشته ساده مفرد (The yard → was covered) + عامل غیرانسان snow ← حرف اضافهٔ with",
    acceptedAnswers: ["was covered with snow"],
    itemErrorRules: [
      { errorCode: "g12-1-1-by-instead-of-with-instrument", exactWrong: ["was covered by snow", "covered by snow"], pattern: /\bcovered\s+by\s+snow\b/i },
      { errorCode: "g12-1-1-aux-agreement-old-subject", exactWrong: ["were covered with snow"], pattern: /^were\s+covered\s+with\s+snow$/i },
      { errorCode: "g12-1-1-missing-be-being-been", exactWrong: ["covered with snow", "was cover with snow"], pattern: /^(?:covered|was\s+cover)\s+with\s+snow$/i },
    ],
    transferItemId: "g12-1-1-tr-2",
    correctReasonFa: "مطابق نکتهٔ منبع، برای عامل غیرانسان یا مادهٔ پوشش‌دهنده (snow) به جای by از حرف اضافهٔ «with» استفاده می‌کنیم ← was covered with snow.",
    fullSentenceEn: "The yard was covered with snow last winter.",
  },
  {
    id: "g12-1-1-q9",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "This trend ________ to continue in this century, even though no serious problem ________ yet.",
    promptFa: "ترکیب تست کنکوری رسمی درس ۱ (`questions-lesson-1.ts` خط ۵۴ — Passive + to V1) با تلهٔ فعل لازم ۲ (occur):",
    cueHighlight: "This trend + is expected + to continue (نکتهٔ ۶) ← اما occur لازم است (has occurred، نه has been occurred)",
    options: [
      "is expected / has occurred",
      "is expected / has been occurred",
      "expects / has been occurred",
      "is expecting / has occurred",
    ],
    acceptedAnswers: ["is expected / has occurred"],
    optionErrorMap: {
      1: "g12-1-1-intransitive-passivized",
      2: "g12-1-1-intransitive-passivized",
      3: "g12-1-1-missing-be-being-been",
    },
    correctReasonFa: "انتظار می‌رود این روند ادامه یابد (مجهول «is expected» + مصدر با to)؛ اما فعل occur لازم است و هرگز has been occurred نمی‌شود، پس «has occurred» درست است.",
    fullSentenceEn: "This trend is expected to continue in this century, even though no serious problem has occurred yet.",
  },
  {
    id: "g12-1-1-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    promptEn: "واژه‌ها را مرتب کنید تا مثال رسمی نکتهٔ ۱ منبع (`grammar.ts` خط ۳۳۴ — سؤالی کردن مجهول با بیش از یک کمکی) ساخته شود:",
    promptFa: "در سؤالی کردن مجهول حال کامل، فقط «اولین فعل کمکی (Have)» پیش از نائب فاعل می‌آید:",
    cueHighlight: "Have + their names + just been added + on this list?",
    wordBank: ["just been added", "Have", "on this list?", "their names"],
    acceptedAnswers: [
      "Have their names just been added on this list?",
      "Have their names just been added on this list",
    ],
    itemErrorRules: [
      { errorCode: "g12-1-1-question-moves-two-aux", pattern: /^have\s+(?:just\s+)?been\s+their\s+names/i },
    ],
    reasoningQuestionFa: "برای ساخت این پاسخ کدام مراحل را چک کردی؟",
    reasoningChoicesFa: [
      "متعدی بودن فعل، زمان حال کامل، جمع بودن نائب فاعل و انتقال فقط اولین فعل کمکی (Have) پیش از فاعل",
      "فقط بر اساس جای قید زمان و بدون بررسی فعل کمکی دوم مرتب کردم",
      "حدسی انتخاب کردم و مطمئن نیستم",
    ],
    correctReasonFa: "مثال رسمی خط ۳۳۴ منبع: Have their names just been added on this list? (در سؤالی کردن فقط اولین فعل کمکی پیش از فاعل می‌آید و been سر جای خود می‌ماند).",
    fullSentenceEn: "Have their names just been added on this list?",
  },
];
