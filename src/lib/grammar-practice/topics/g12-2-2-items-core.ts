/**
 * ۵ تمرین اصلی نخست (`q1..q5`) برای مبحث [g12-2-2] (`grade-12:g12-2-2`):
 * شامل ۴ تست عینی و رسمی درس ۲ (`QUESTIONS_LESSON_2` خطوط ۵۶، ۵۸، ۶۰، ۶۱) و تمرین `If I were you` (خط ۱۴۵۲ منبع).
 */

import type { PracticeItem } from "../types";

export const G12_2_2_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-2-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "If they were here, I ________ their car.",
    promptFa: "تست رسمی درس ۲ پایه دوازدهم (خط ۵۶): در بند if فعل گذشتهٔ ساده (were) آمده است؛ جواب شرط نوع دوم کدام است؟",
    cueHighlight: "If + were (نوع ۲) ← would / could / might + V1",
    options: ["would borrow", "borrowed", "will borrow", "borrow"],
    acceptedAnswers: ["would borrow"],
    optionErrorMap: {
      1: "g12-2-2-mixed-type1-type2-mismatch",
      2: "g12-2-2-mixed-type1-type2-mismatch",
      3: "g12-2-2-mixed-type1-type2-mismatch",
    },
    correctReasonFa: "تست رسمی خط ۵۶ درس ۲: چون در بند if فعل گذشتهٔ ساده (were) آمده، شرطی نوع دوم داریم و جواب شرط «would borrow» است.",
    fullSentenceEn: "If they were here, I would borrow their car.",
  },
  {
    id: "g12-2-2-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "If I ________ you a new toy car, would you be very happy?",
    promptFa: "تست رسمی درس ۲ پایه دوازدهم (خط ۵۸): در جواب شرط «would you be» آمده است؛ فعل بند if کدام است؟",
    cueHighlight: "جواب شرط (would + V1 = نوع ۲) ← بند if: گذشتهٔ ساده (bought) و هرگز would/will",
    options: ["buy", "bought", "would buy", "will buy"],
    acceptedAnswers: ["bought"],
    optionErrorMap: {
      0: "g12-2-2-mixed-type1-type2-mismatch",
      2: "g12-2-2-would-in-if-clause",
      3: "g12-2-2-would-in-if-clause",
    },
    correctReasonFa: "تست رسمی خط ۵۸ درس ۲: جواب شرط با «would» آمده (نوع دوم)، پس در بند if گذشتهٔ ساده (bought) می‌آید و «would buy / will buy» در بند if ممنوع‌اند.",
    fullSentenceEn: "If I bought you a new toy car, would you be very happy?",
  },
  {
    id: "g12-2-2-q3",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "If I had enough apples, I ________ an apple pie.",
    promptFa: "تست رسمی درس ۲ پایه دوازدهم (خط ۶۰): «had» در اینجا فعل اصلیِ گذشتهٔ ساده است (had enough apples)؛ جواب شرط نوع دوم کدام است؟",
    cueHighlight: "If + had + اسم (گذشتهٔ ساده = نوع ۲) ← could bake (would / could / might + V1)",
    options: ["could bake", "will bake", "baked", "must bake"],
    acceptedAnswers: ["could bake"],
    optionErrorMap: {
      1: "g12-2-2-mixed-type1-type2-mismatch",
      2: "g12-2-2-mixed-type1-type2-mismatch",
      3: "g12-2-2-mixed-type1-type2-mismatch",
    },
    correctReasonFa: "تست رسمی خط ۶۰ درس ۲: «had enough apples» گذشتهٔ ساده (شرطی نوع ۲) است؛ بنابراین جواب شرط با فعل ناقص گذشته یعنی «could bake» ساخته می‌شود.",
    fullSentenceEn: "If I had enough apples, I could bake an apple pie.",
  },
  {
    id: "g12-2-2-q4",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "If I ___ you, I would tell my parents.",
    promptFa: "مثال رسمی نکتهٔ ۱ کتاب (خط ۱۴۵۲): شکل معیار و آزمون‌پسندِ فعل to be را برای فاعل «I» در شرطی نوع دوم بنویسید:",
    cueHighlight: "نکتهٔ ۱ منبع: برای تمامی فاعل‌ها در شرطی نوع دوم معیار ← were",
    acceptedAnswers: ["were"],
    itemErrorRules: [
      { errorCode: "g12-2-2-hadnt-inversion", exactWrong: ["was", "am", "be"], pattern: /^(?:was|am|be)$/i },
      { errorCode: "g12-2-2-would-in-if-clause", exactWrong: ["would be", "will be"], pattern: /^(?:would|will)\s+be$/i },
    ],
    correctReasonFa: "طبق نکتهٔ ۱ (خط ۱۴۵۲ منبع)، در شرطی نوع دوم برای تمامی فاعل‌ها از جمله I/he/she/it معیار رسمی و آزمونی «were» است.",
    fullSentenceEn: "If I were you, I would tell my parents.",
  },
  {
    id: "g12-2-2-q5",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "You are always tired. If you ________ to bed so late, you wouldn't be so tired.",
    promptFa: "تست رسمی درس ۲ پایه دوازدهم (خط ۶۱): جواب شرط «wouldn't be» (نوع دوم) است؛ شکل منفی گذشتهٔ ساده در بند if کدام است؟",
    cueHighlight: "جواب شرط (wouldn't be = نوع ۲) ← بند if منفی: didn't + V1 (نه hadn't gone)",
    options: ["don’t go", "didn’t go", "hadn’t gone", "haven’t gone"],
    acceptedAnswers: ["didn’t go"],
    optionErrorMap: {
      0: "g12-2-2-mixed-type1-type2-mismatch",
      2: "g12-2-2-had-single-confused-with-type3",
      3: "g12-2-2-mixed-type1-type2-mismatch",
    },
    correctReasonFa: "تست رسمی خط ۶۱ درس ۲: چون جواب شرط «wouldn't be» (بدون have + P.P.) است، شرطی نوع دوم داریم و بند if منفی با «didn't go» ساخته می‌شود.",
    fullSentenceEn: "You are always tired. If you didn’t go to bed so late, you wouldn't be so tired.",
  },
];
