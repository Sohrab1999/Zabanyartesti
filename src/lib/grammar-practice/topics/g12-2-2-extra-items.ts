/**
 * اقلام تقویتی پس از بازآموزی (`ref-1..2`) و اقلام انتقال (`tr-1..2`) برای مبحث [g12-2-2] (`grade-12:g12-2-2`):
 * شامل ۳ تست عینی و رسمی درس ۲ (`QUESTIONS_LESSON_2` خطوط ۶۴، ۶۲، ۶۳) و تمرین تقابلی `had` تکی vs `had had`.
 */

import type { PracticeItem } from "../types";

export const G12_2_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-2-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "(a) If she had a car, she ___ drive to work. / (b) If she had had a car, she ___ driven to work.",
    promptFa: "تقویتی ۱ (تقابل مستقیم تلهٔ had تکی و had+P.P.): هر دو جای خالی را دقیقاً بر اساس نوع شرطی کامل کنید:",
    cueHighlight: "(a) had a car = نوع ۲ ← would | (b) had had a car = نوع ۳ ← would have",
    options: [
      "would / would have",
      "would have / would",
      "will / would have",
      "would have / would have",
    ],
    acceptedAnswers: ["would / would have"],
    optionErrorMap: {
      1: "g12-2-2-had-single-confused-with-type3",
      2: "g12-2-2-mixed-type1-type2-mismatch",
      3: "g12-2-2-had-single-confused-with-type3",
    },
    correctReasonFa: "در (a) «had a car» گذشتهٔ ساده (نوع ۲) است پس «would» می‌آید؛ در (b) «had had» گذشتهٔ کامل (نوع ۳) است پس «would have» درست است.",
    fullSentenceEn: "If she had a car, she would drive to work. / If she had had a car, she would have driven to work.",
  },
  {
    id: "g12-2-2-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "If he ________ me to marry him, I'd ________ yes.",
    promptFa: "تقویتی ۲ (تست رسمی خط ۶۴ درس ۲): «I'd» مخفف «I would» است؛ شکل صحیح هر دو جای خالی کدام است؟",
    cueHighlight: "بند if گذشتهٔ ساده (asked) + پس از 'd (= would) شکل سادهٔ فعل (say)",
    options: ["asked / said", "asks / say", "would ask / said", "asked / say"],
    acceptedAnswers: ["asked / say"],
    optionErrorMap: {
      0: "g12-2-2-mixed-type1-type2-mismatch",
      1: "g12-2-2-mixed-type1-type2-mismatch",
      2: "g12-2-2-would-in-if-clause",
    },
    correctReasonFa: "تست رسمی خط ۶۴ درس ۲: «I'd» در اینجا مخفف «I would» است؛ پس در بند if گذشتهٔ ساده (asked) و پس از would شکل سادهٔ فعل (say) می‌آید.",
    fullSentenceEn: "If he asked me to marry him, I'd say yes.",
  },
];

export const G12_2_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-2-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "If Ali and Reza ________ older, they ________ play in our football team.",
    promptFa: "انتقال ۱ (تست رسمی خط ۶۲ درس ۲): هماهنگی فاعل جمع و جفت زمانیِ شرطی نوع دوم:",
    cueHighlight: "فاعل جمع (Ali and Reza) + شرطی نوع دوم ← were / would",
    options: ["are / might", "was / would", "is / can", "were / would"],
    acceptedAnswers: ["were / would"],
    optionErrorMap: {
      0: "g12-2-2-mixed-type1-type2-mismatch",
      1: "g12-2-2-hadnt-inversion",
      2: "g12-2-2-mixed-type1-type2-mismatch",
    },
    correctReasonFa: "تست رسمی خط ۶۲ درس ۲: تنها گزینهٔ «were / would» هم با فاعل جمع و هم با جفت زمانی شرطی نوع دوم کاملاً هماهنگ است.",
    fullSentenceEn: "If Ali and Reza were older, they would play in our football team.",
  },
  {
    id: "g12-2-2-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "If the weather ________ good, we ________ football.",
    promptFa: "انتقال ۲ (تست رسمی خط ۶۳ درس ۲): تشخیص جفت زمانی صحیح میان گزینه‌های شرطی نوع اول و دوم:",
    cueHighlight: "بررسی جفت هر ۴ گزینه: فقط «is / will play» (نوع ۱) جفت زمانی سالم دارد",
    options: ["was / played", "were / may play", "is / will play", "are / would play"],
    acceptedAnswers: ["is / will play"],
    optionErrorMap: {
      0: "g12-2-2-mixed-type1-type2-mismatch",
      1: "g12-2-2-mixed-type1-type2-mismatch",
      3: "g12-2-2-mixed-type1-type2-mismatch",
    },
    correctReasonFa: "تست رسمی خط ۶۳ درس ۲: «were» با «may» و «are» با «would» ناهماهنگ‌اند؛ تنها جفت زمانی صحیح «is / will play» (شرطی نوع اول) است.",
    fullSentenceEn: "If the weather is good, we will play football.",
  },
];
