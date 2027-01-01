/**
 * ۲ تمرین تقویتی (پس از بازآموزی) و ۲ تمرین انتقالی (پس از پلهٔ ۳)
 * برای مبحث [l3-g2] (`vision-one:l3-g2` — ضمایر انعکاسی و تأکیدی).
 */

import type { PracticeItem } from "../types";

const NONSTANDARD_RE = /\b(?:hisself|theirselves|ourself|meself|herselfs|himselfs|myselves|themself)\b/i;

export const V1_L3_G2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l3-g2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Ali's mother baked this delicious bread ___.",
    promptFa: "هستهٔ فاعل Ali's mother (مادرِ علی) کیست؟ ضمیر تأکیدی درست را انتخاب کنید.",
    cueHighlight: "Ali's mother (= she)",
    options: ["herself", "himself", "hisself", "themselves"],
    acceptedAnswers: ["herself"],
    optionErrorMap: {
      1: "l3g2-subject-pronoun-mismatch",
      2: "l3g2-nonstandard-form",
      3: "l3g2-subject-pronoun-mismatch",
    },
    correctReasonFa: "هستهٔ فاعل mother (مادرِ علی = she) است نه Ali؛ پس ضمیر تأکیدی درست herself است.",
    fullSentenceEn: "Ali's mother baked this delicious bread herself.",
  },
  {
    id: "v1-l3-g2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Reza and Amir painted the classroom by ___.",
    promptFa: "برای فاعل مرکب Reza and Amir (= they) ضمیر انعکاسی استاندارد را بنویسید.",
    cueHighlight: "Reza and Amir (= they) · by ___",
    acceptedAnswers: ["themselves"],
    itemErrorRules: [
      { errorCode: "l3g2-nonstandard-form", pattern: NONSTANDARD_RE },
      { errorCode: "l3g2-subject-pronoun-mismatch", exactWrong: ["himself", "ourselves", "myself", "herself"] },
      { errorCode: "l3g2-singular-vs-plural-you", exactWrong: ["yourself", "yourselves"] },
    ],
    correctReasonFa: "Reza and Amir دو نفرند (= they) و صورت استاندارد آن themselves است (هرگز theirselves ننویسید).",
    fullSentenceEn: "Reza and Amir painted the classroom by themselves.",
  },
];

export const V1_L3_G2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l3-g2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "They divided the money among ___.",
    promptFa: "طبق نکتهٔ ۵ کتاب درس ۳، پس از حرف اضافهٔ مکان among کدام ضمیر می‌آید؟",
    cueHighlight: "among (حرف اضافهٔ مکان — نکتهٔ ۵ منبع)",
    options: ["them", "themselves", "theirselves", "each other"],
    acceptedAnswers: ["them"],
    optionErrorMap: {
      1: "l3g2-reflexive-after-place-prep",
      2: "l3g2-nonstandard-form",
      3: "l3g2-reflexive-vs-each-other",
    },
    correctReasonFa: "طبق نص نکتهٔ ۵ کتاب درس ۳، پس از حرف اضافهٔ مکان among از ضمیر مفعولی them استفاده می‌کنیم.",
    fullSentenceEn: "They divided the money among them.",
  },
  {
    id: "v1-l3-g2-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Ali and Reza are close friends; they always help ___.",
    promptFa: "علی و رضا همیشه به «همدیگر» کمک می‌کنند؛ گزینهٔ درست برای عمل متقابل را انتخاب کنید.",
    cueHighlight: "عمل متقابل «همدیگر» (نکتهٔ ۷ منبع)",
    options: ["each other", "themselves", "theirselves", "himself"],
    acceptedAnswers: ["each other"],
    optionErrorMap: {
      1: "l3g2-reflexive-vs-each-other",
      2: "l3g2-nonstandard-form",
      3: "l3g2-subject-pronoun-mismatch",
    },
    correctReasonFa: "برای بیان عمل متقابل «همدیگر» طبق نکتهٔ ۷ منبع از each other / one another استفاده می‌کنیم، نه themselves.",
    fullSentenceEn: "Ali and Reza are close friends; they always help each other.",
  },
];
