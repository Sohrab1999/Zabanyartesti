/**
 * تمرین‌های تقویتی (Reinforcement پس از بازآموزی — جفت موازی smell)
 * و تمرین‌های انتقالی (Transfer پس از پلهٔ ۳) مبحث [l3-g3] (`vision-one:l3-g3`).
 */

import type { PracticeItem } from "../types";

export const V1_L3_G3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l3-g3-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "These fresh flowers ___ wonderful.",
    promptFa: "smell اینجا به معنای «بو دادن» (ویژگی گل‌ها = حالتی) است؛ گزینهٔ درست را انتخاب کنید.",
    cueHighlight: "flowers + smell + wonderful (بو دادن = حالتی)",
    options: ["smell", "are smelling", "is smelling", "smelled"],
    acceptedAnswers: ["smell"],
    optionErrorMap: {
      1: "l3g3-dual-verb-meaning-missed",
      2: "l3g3-dual-verb-meaning-missed",
      3: "l3g3-tense-time-mismatch",
    },
    correctReasonFa: "وقتی smell ویژگیِ «بو دادن» را بیان کند حالتی است و با فاعل جمع These fresh flowers به‌صورت حال ساده (smell) می‌آید.",
    fullSentenceEn: "These fresh flowers smell wonderful.",
  },
  {
    id: "v1-l3-g3-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Look! Mina ___ (smell) the flowers in the garden right now.",
    promptFa: "مینا همین الان در حال «بوییدن» گل‌هاست (معنای کنشی)؛ شکل درست فعل را بنویسید.",
    cueHighlight: "Look! · smell (بوییدن = کنشی) + right now",
    acceptedAnswers: ["is smelling", "'s smelling"],
    itemErrorRules: [
      { errorCode: "l3g3-dual-verb-meaning-missed", exactWrong: ["smells", "smell"] },
      { errorCode: "l3g3-tense-time-mismatch", exactWrong: ["was smelling", "smelled", "smelt"] },
    ],
    correctReasonFa: "اینجا smell به معنای «بوییدن» (عمل حرکتی) است و با Look! و right now به‌صورت حال استمراری (is smelling) می‌آید.",
    fullSentenceEn: "Look! Mina is smelling the flowers in the garden right now.",
  },
];

export const V1_L3_G3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l3-g3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "My grandparents ___ a big house near the park.",
    promptFa: "فعل own (مالک بودن) حالتیِ خالص است؛ با توجه به فاعل جمع My grandparents گزینهٔ درست را انتخاب کنید.",
    cueHighlight: "own (مالکیت = حالتیِ خالص) · فاعل جمع",
    options: ["own", "are owning", "were owning", "owns"],
    acceptedAnswers: ["own"],
    optionErrorMap: {
      1: "l3g3-continuous-on-pure-state-verb",
      2: "l3g3-continuous-on-pure-state-verb",
      3: "l3g3-tense-time-mismatch",
    },
    correctReasonFa: "بر پایهٔ مثال خط ۳۰۹ منبع، فعل own حالتیِ خالص است و استمراری نمی‌شود؛ برای فاعل جمع My grandparents شکل سادهٔ own درست است.",
    fullSentenceEn: "My grandparents own a big house near the park.",
  },
  {
    id: "v1-l3-g3-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Look! The students ___ at the science map on the board right now.",
    promptFa: "ترکیب look at به معنای «نگاه کردن» کنشی است؛ گزینهٔ درست را انتخاب کنید.",
    cueHighlight: "Look! · look at (نگاه کردن = کنشی) + right now",
    options: ["are looking", "look", "looked", "were looking"],
    acceptedAnswers: ["are looking"],
    optionErrorMap: {
      1: "l3g3-dual-verb-meaning-missed",
      2: "l3g3-tense-time-mismatch",
      3: "l3g3-tense-time-mismatch",
    },
    correctReasonFa: "برخلاف look + صفت («به نظر رسیدن»)، ترکیب look at یعنی «نگاه کردن» (کنشی) و با right now به صورت are looking می‌آید.",
    fullSentenceEn: "Look! The students are looking at the science map on the board right now.",
  },
];
