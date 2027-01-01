/**
 * ۵ تمرین اصلی پیشرفته (`q6..q10`) برای مبحث [g12-3-1] (`grade-12:g12-3-1`):
 * تلهٔ جابه‌جایی `before/after` (۳ تلهٔ هم‌کد برای بازآموزی خط زمان)، تست رسمی `L52` (`since` زمانی)،
 * تست کنکوری `L62` (`had been sold`), تست رسمی `L49` (`have just eaten`), و مرتب‌سازی+استدلال تست کنکوری `L64`.
 */

import type { PracticeItem } from "../types";

export const G12_3_1_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-3-1-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Timeline Check: Which sentence places Past Perfect (1st action) and Simple Past (2nd action) on the CORRECT sides of 'before / by the time / after'?",
    promptFa: "تلهٔ خط زمان ۲نقطه‌ای (تکمیلی): دزد زودتر فرار کرد و پلیس دیرتر رسید؛ کدام جمله ترتیب زمان دو طرف ربط‌دهنده را درست گذاشته است؟",
    cueHighlight: "Before / By the time + V2 (عمل دوم) ، had + P.P. (عمل اول)",
    options: [
      "Before the police arrived, the thief had escaped.",
      "Before the police had arrived, the thief escaped.",
      "By the time the police had arrived, the thief escaped.",
      "After the police arrived, the thief had escaped.",
    ],
    acceptedAnswers: ["Before the police arrived, the thief had escaped."],
    optionErrorMap: {
      1: "g12-3-1-reversed-before-after",
      2: "g12-3-1-reversed-before-after",
      3: "g12-3-1-reversed-before-after",
    },
    correctReasonFa:
      "فقط در گزینهٔ اول پس از «Before» عمل دوم با گذشتهٔ ساده (arrived) و در بند اصلی عمل اول با گذشتهٔ کامل (had escaped) آمده است.",
    fullSentenceEn: "Before the police arrived, the thief had escaped.",
  },
  {
    id: "g12-3-1-q7",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "They have won all the other games easily since they ________ the football game to Germany.",
    promptFa: "تست رسمی درس ۳ (ص ۱۴۲ کتاب، خط ۵۲ — استثنای since زمانی): پس از حال کامل (have won) و «since»، کدام گزینه درست است؟",
    cueHighlight: "have won (حال کامل) + since زمانی ← گذشتهٔ ساده (lost) — هرگز had lost نیاور!",
    options: ["lose", "were losing", "lost", "had lost"],
    acceptedAnswers: ["lost"],
    optionErrorMap: {
      0: "g12-3-1-present-perfect-instead",
      1: "g12-3-1-reversed-before-after",
      3: "g12-3-1-had-without-past-context",
    },
    correctReasonFa: "در این جمله بند پایه حال کامل است (have won)، پس «since» نقطهٔ شروع در گذشته را نشان می‌دهد و فقط گذشتهٔ ساده (lost) می‌گیرد.",
    fullSentenceEn: "They have won all the other games easily since they lost the football game to Germany.",
  },
  {
    id: "g12-3-1-q8",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "By the time I arrived at the theater, there were no tickets left. They________.",
    promptFa: "تست کنکوری درس ۳ (ص ۱۵۰ کتاب، خط ۶۲): بلیت‌ها پیش از رسیدن من «فروخته شده بودند» (مجهول گذشتهٔ کامل)؛ کدام گزینه درست است؟",
    cueHighlight: "By the time I arrived (گذشته) + گیرندهٔ عمل (tickets = They) ← had been sold",
    options: ["had sold", "were sold", "had been sold", "would sell"],
    acceptedAnswers: ["had been sold"],
    optionErrorMap: {
      0: "g12-3-1-active-vs-passive",
      1: "g12-3-1-reversed-before-after",
      3: "g12-3-1-had-without-past-context",
    },
    correctReasonFa: "عمل فروش بلیت‌ها پیش از رسیدن گوینده (arrived) انجام شده و بلیت‌ها گیرندهٔ عمل‌اند؛ پس مجهول گذشتهٔ کامل «had been sold» درست است.",
    fullSentenceEn: "By the time I arrived at the theater, there were no tickets left. They had been sold.",
  },
  {
    id: "g12-3-1-q9",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: \"Would you like something to have?\" B: \"No, thanks. I ________ a sandwich.",
    promptFa: "تست رسمی مرور زمان‌های درس ۳ (ص ۱۴۲ کتاب، خط ۴۹): در گفتگوی زمان حال و با قید «just»، کدام زمان درست است؟",
    cueHighlight: "پیشنهاد در لحظهٔ حال (Would you like...?) ← حال کامل (have just eaten) نه had just eaten!",
    options: ["have just eaten", "just ate", "will just eat", "had just eaten"],
    acceptedAnswers: ["have just eaten"],
    optionErrorMap: {
      1: "g12-3-1-reversed-before-after",
      2: "g12-3-1-had-without-past-context",
      3: "g12-3-1-had-without-past-context",
    },
    correctReasonFa: "چون گفتگو مربوط به همین لحظه (حال) است و اثری در حال دارد (سیر بودن)، حال کامل «have just eaten» درست است و گذشتهٔ کامل کاربردی ندارد.",
    fullSentenceEn: "A: \"Would you like something to have?\" B: \"No, thanks. I have just eaten a sandwich.\"",
  },
  {
    id: "g12-3-1-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    promptEn: "Arrange the blocks to build the official Konkoor Past Perfect Passive question (line 64):",
    promptFa: "تکه‌ها را مرتب کنید تا جملهٔ سؤالی مجهولِ تست کنکوری خط ۶۴ ص ۱۵۰ کتاب (با جایگاه دقیق «had» و «been called») ساخته شود:",
    cueHighlight: "Why had + the doctor + been called + before I was told?",
    wordBank: ["been called", "Why had", "before I was told?", "the doctor"],
    acceptedAnswers: [
      "Why had the doctor been called before I was told?",
      "Why had the doctor been called before I was told",
    ],
    itemErrorRules: [
      { errorCode: "g12-3-1-active-vs-passive", pattern: /Why\s+had\s+been/i },
    ],
    reasoningQuestionFa: "چرا در این سؤال مجهولِ گذشتهٔ کامل «Why had the doctor been called» نوشتیم و نه «Why had been the doctor called»؟",
    reasoningChoicesFa: [
      "چون در سؤالی کردن مجهول گذشتهٔ کامل فقط فعل کمکی «had» پیش از فاعل می‌آید و «been + P.P.» بعد از فاعل باقی می‌ماند",
      "چون بعد از before همیشه باید had been قرار بگیرد و had جدا نمی‌شود",
      "حدسی مرتب کردم و قاعدهٔ سؤالیِ مجهول گذشتهٔ کامل را دقیق نمی‌دانم",
    ],
    correctReasonFa: "تست خط ۶۴ ص ۱۵۰ منبع: در سؤالی مجهول گذشتهٔ کامل، فقط «had» قبل از فاعل (the doctor) می‌آید و «been called» بعد از آن قرار می‌گیرد.",
    fullSentenceEn: "Why had the doctor been called before I was told?",
  },
];
