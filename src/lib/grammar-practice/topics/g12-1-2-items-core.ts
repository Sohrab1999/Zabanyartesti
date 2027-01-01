/**
 * ۵ تمرین اصلی پایه و متوسط (`q1` تا `q5`) برای مبحث [g12-1-2] (`grade-12:g12-1-2`):
 * پوشش نکات ۱ تا ۱۰ منبع شامل مخفف الزامی `won't`، جملات با `there`، استثنای `I am → aren't I`،
 * تست رسمی امتحان نهایی شهریور ۱۴۰۱ (`questions-comprehensive.ts` خط ۴۲) و ضمیر جمع `everybody → don't they`.
 */

import type { PracticeItem } from "../types";

export const G12_1_2_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-2-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Raman will go to Rasht next week, ________?",
    promptFa: "مثال رسمی نکات ۱ تا ۳ (`grammar.ts` خط ۵۴۰ — قطبیت معکوس، ضمیر فاعلی و شکل مخفف الزامی will not → won't):",
    cueHighlight: "جملهٔ مثبت با will + فاعل اسم Raman ← تگ منفی مخفف با ضمیر فاعلی (won't he)",
    options: ["won't he", "will not he", "won't Raman", "will he"],
    acceptedAnswers: ["won't he"],
    optionErrorMap: {
      1: "g12-1-2-uncontracted-not",
    },
    correctReasonFa: "در تگ منفی شکل مخفف الزامی است (will not → won't) و به جای اسم Raman باید ضمیر فاعلی he بیاید ← won't he.",
    fullSentenceEn: "Raman will go to Rasht next week, won't he?",
  },
  {
    id: "g12-1-2-q2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "There isn't any water in the kettle, ___?",
    promptFa: "مثال رسمی نکتهٔ ۴ (`grammar.ts` خط ۵۵۳ — جملات با there؛ تنها حالت بدون ضمیر فاعلی):",
    cueHighlight: "جملهٔ منفی با There isn't ← تگ مثبت با خودِ there",
    acceptedAnswers: ["is there", "is there?"],
    itemErrorRules: [
      { errorCode: "g12-1-2-uncontracted-not", exactWrong: ["is not there"], pattern: /\bis\s+not\s+there\b/i },
    ],
    correctReasonFa: "در جملاتی که با there شروع می‌شوند، در عبارت الحاق نیز از خودِ there استفاده می‌کنیم و چون جمله منفی است (isn't)، تگ مثبت «is there?» درست است.",
    fullSentenceEn: "There isn't any water in the kettle, is there?",
  },
  {
    id: "g12-1-2-q3",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "I am a good teacher, ___?",
    promptFa: "مثال رسمی نکتهٔ ۷ (`grammar.ts` خط ۵۹۲ — استثنای طلایی جملهٔ مثبت I am):",
    cueHighlight: "در انگلیسی فرم amn't وجود ندارد ← برای I am مثبت همیشه aren't I",
    acceptedAnswers: ["aren't I", "aren't I?"],
    itemErrorRules: [
      { errorCode: "g12-1-2-amnt-or-isnt-for-i-am", exactWrong: ["amn't I", "am not I", "isn't I", "ain't I"], pattern: /^(?:amn't|am\s+not|isn't|ain't)\s+i$/i },
      { errorCode: "g12-1-2-uncontracted-not", exactWrong: ["are not I"], pattern: /^are\s+not\s+i$/i },
    ],
    correctReasonFa: "مطابق نکتهٔ ۷ کتاب، چون فرم مخفف amn't در انگلیسی وجود ندارد، برای جملهٔ مثبت I am همیشه از «aren't I?» استفاده می‌شود.",
    fullSentenceEn: "I am a good teacher, aren't I?",
  },
  {
    id: "g12-1-2-q4",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "His sister never behaves politely, ________?",
    promptFa: "تست رسمی امتحان نهایی شهریور ۱۴۰۱ (`questions-comprehensive.ts` خط ۴۲ — نکتهٔ ۹ قید منفی‌ساز never + نکتهٔ ۸ does):",
    cueHighlight: "never جمله را منفی کرده ← تگ مثبت | His sister (سوم‌شخص مفرد، حال ساده behaves) ← does she",
    options: ["does she", "doesn't she", "does he", "doesn't he"],
    acceptedAnswers: ["does she"],
    optionErrorMap: {
      1: "g12-1-2-double-negative-with-semi-neg",
      3: "g12-1-2-double-negative-with-semi-neg",
    },
    correctReasonFa: "قید منفی‌ساز never جمله را منفی کرده پس تگ باید مثبت باشد؛ فعل اصلی behaves در حال ساده سوم‌شخص مفرد است و ضمیر His sister برابر she می‌شود ← does she.",
    fullSentenceEn: "His sister never behaves politely, does she?",
  },
  {
    id: "g12-1-2-q5",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Everybody knows the answer, ________?",
    promptFa: "مثال رسمی نکتهٔ ۱۰ (`grammar.ts` خط ۶۳۸ — ضمایر نامشخص انسان در تگ جمع می‌شوند):",
    cueHighlight: "Everybody در جمله فعل مفرد گرفته (knows)، اما در تگ ضمیر و فعل جمع «don't they» می‌آید",
    options: ["don't they", "doesn't he", "doesn't she", "do not they"],
    acceptedAnswers: ["don't they"],
    optionErrorMap: {
      1: "g12-1-2-singular-for-everybody",
      2: "g12-1-2-singular-for-everybody",
      3: "g12-1-2-uncontracted-not",
    },
    correctReasonFa: "طبق نکتهٔ ۱۰، ضمایر نامشخص انسان (everybody, someone, nobody, ...) در عبارت الحاق به ضمیر جمع «they» تبدیل می‌شوند و متناسب با آن فعل کمکی جمع «don't» به کار می‌رود.",
    fullSentenceEn: "Everybody knows the answer, don't they?",
  },
];
