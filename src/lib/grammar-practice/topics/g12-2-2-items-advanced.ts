/**
 * ۵ تمرین اصلی پیشرفته (`q6..q10`) برای مبحث [g12-2-2] (`grade-12:g12-2-2`):
 * تلهٔ `had` تکی در برابر نوع ۳ (۳ تلهٔ هم‌کد برای بازآموزی)، `unless`، تگ روی جواب شرط،
 * خطایابی جامع کنکوری (`would in if` / `unless double negative` / `Hadn't`) و مرتب‌سازی+استدلال (`Had we not...`).
 */

import type { PracticeItem } from "../types";

export const G12_2_2_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-2-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "If I had enough money, I ________ six countries. (Choose the accurate Type 2 main clause):",
    promptFa: "تلهٔ کنکوری «had» تکی (خط ۱۴۳۹ منبع): بعد از «had» اسم (enough money) آمده نه P.P.؛ کدام جواب شرط درست است؟",
    cueHighlight: "had + اسم (گذشتهٔ ساده = نوع ۲) ← could / would + V1 (نه would/could/might have + P.P.)",
    options: [
      "could visit",
      "would have visited",
      "could have visited",
      "might have visited",
    ],
    acceptedAnswers: ["could visit"],
    optionErrorMap: {
      1: "g12-2-2-had-single-confused-with-type3",
      2: "g12-2-2-had-single-confused-with-type3",
      3: "g12-2-2-had-single-confused-with-type3",
    },
    correctReasonFa: "خط ۱۴۳۹ منبع: چون «had» در اینجا فعل اصلیِ گذشتهٔ ساده است (بدون P.P.)، شرطی نوع دوم داریم و فقط «could visit» درست است؛ سه گزینهٔ دیگر مربوط به نوع سوم هستند.",
    fullSentenceEn: "If I had enough money, I could visit six countries.",
  },
  {
    id: "g12-2-2-q7",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "You can't buy this car ___ you have enough money.",
    promptFa: "نکتهٔ ۲ صفحهٔ ۹۵ کتاب (خط ۱۵۳۶): جای خالی را با ادات شرط منفیِ هم‌معنای «if ... not» (همراه با فعل مثبت have) پر کنید:",
    cueHighlight: "معادل «if you don't have» همراه با فعل مثبت «have» ← unless",
    acceptedAnswers: ["unless"],
    itemErrorRules: [
      { errorCode: "g12-2-2-unless-double-negative", exactWrong: ["if", "if not", "unless not"], pattern: /^(?:if(?:\s+not)?|unless\s+not)$/i },
    ],
    correctReasonFa: "طبق خط ۱۵۳۶ منبع، «unless you have enough money» دقیقاً معادل «if you don't have enough money» است.",
    fullSentenceEn: "You can't buy this car unless you have enough money.",
  },
  {
    id: "g12-2-2-q8",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "If people eat too much food, they will get fat, ___ they?",
    promptFa: "نکتهٔ ۱ صفحهٔ ۹۵ کتاب (خط ۱۵۲۲): فعل کمکیِ عبارت الحاق را روی «جواب شرط» (they will get fat) بنویسید:",
    cueHighlight: "جواب شرط مثبت با «will» ← عبارت الحاق منفی مخفف ← won't",
    acceptedAnswers: ["won't", "won’t"],
    itemErrorRules: [
      { errorCode: "g12-2-2-tag-on-if-clause", exactWrong: ["don't", "don’t", "do", "will"], pattern: /^(?:don['’]t|do|will)$/i },
    ],
    correctReasonFa: "طبق خط ۱۵۲۲ منبع، تگ در شرطی‌ها فقط روی جواب شرط (they will get fat) ساخته می‌شود؛ پس «won't» درست است (نه don't).",
    fullSentenceEn: "If people eat too much food, they will get fat, won't they?",
  },
  {
    id: "g12-2-2-q9",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the conditional sentence that is completely accurate in standard and exam grammar:",
    promptFa: "خطایابی جامع کنکوری: کدام جمله از هر سه تلهٔ «would در بند if»، «دو منفی با unless» و «Hadn't در اول جمله» مصون است؟",
    cueHighlight: "بررسی ۳ تله: نبود would در if | فعل مثبت پس از unless | نبود Hadn't در آغاز جمله",
    options: [
      "She can get better provided that she takes some medicine.",
      "If you would study more, you would learn more.",
      "You can't buy this car unless you don't have enough money.",
      "Hadn't we missed the plane, we would all have been killed.",
    ],
    acceptedAnswers: ["She can get better provided that she takes some medicine."],
    optionErrorMap: {
      1: "g12-2-2-would-in-if-clause",
      2: "g12-2-2-unless-double-negative",
      3: "g12-2-2-hadnt-inversion",
    },
    correctReasonFa: "گزینهٔ اول (خط ۱۵۴۸ منبع با ادات شرط provided that) کاملاً درست است؛ گزینه‌های دیگر به‌ترتیب دچار «would در بند if»، دو منفی پس از «unless» و مخفف «Hadn't» در ابتدا هستند.",
    fullSentenceEn: "She can get better provided that she takes some medicine.",
  },
  {
    id: "g12-2-2-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    promptEn: "Arrange the blocks to build the textbook inverted Type 3 sentence (line 1496):",
    promptFa: "تکه‌ها را مرتب کنید تا جملهٔ تخصصی خط ۱۴۹۶ کتاب با حذف «if» و ساختار «Had we not ...» ساخته شود:",
    cueHighlight: "Had we not + missed the plane, + we would all have been killed + in the crash.",
    wordBank: ["we would all have been killed", "Had we not", "in the crash.", "missed the plane,"],
    acceptedAnswers: [
      "Had we not missed the plane, we would all have been killed in the crash.",
      "Had we not missed the plane, we would all have been killed in the crash",
    ],
    itemErrorRules: [
      { errorCode: "g12-2-2-hadnt-inversion", pattern: /\bhadn't\b/i },
    ],
    reasoningQuestionFa: "چرا در این ساختارِ حذف if از «Had we not missed» استفاده کردیم و نه «Hadn't we missed»؟",
    reasoningChoicesFa: [
      "چون در حذف if شرطی نوع سومِ منفی، واژهٔ not هرگز مخفف نمی‌شود و باید پس از فاعل بیاید (Had + Subject + not + P.P.)",
      "چون این جمله یک سؤال واقعی است و باید در پایان آن علامت سؤال گذاشت",
      "حدسی مرتب کردم و علت جایگاه not در شرطی وارونه را دقیق نمی‌دانم",
    ],
    correctReasonFa: "خط ۱۴۹۶ منبع: در حذف «if» شرطی نوع سوم منفی، «Had» به اول جمله می‌آید و «not» بدون مخفف شدن پس از فاعل قرار می‌گیرد.",
    fullSentenceEn: "Had we not missed the plane, we would all have been killed in the crash.",
  },
];
