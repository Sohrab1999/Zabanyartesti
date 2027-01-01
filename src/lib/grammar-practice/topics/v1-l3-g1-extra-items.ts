/**
 * تمرین‌های تقویتی پس از بازآموزی (`reinforcementItems`) و تمرین‌های انتقالی پس از پلهٔ ۳ (`transferItems`)
 * برای مبحث [l3-g1] (`vision-one:l3-g1`) — برگرفته از تست‌های واقعی درس ۳ (خطوط ۵۳، ۵۴، ۵۵ و ۵۹).
 */

import { REGULARIZED_IRREGULAR_PATTERN } from "../irregular-verb-detector";
import type { PracticeItem } from "../types";

export const V1_L3_G1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l3-g1-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "A tree fell on my father's car while he ___ home yesterday.",
    promptFa: "فعل مناسب برای عمل در جریان پس از while (با فاعل مفرد he و زمان گذشته) را انتخاب کنید.",
    cueHighlight: "fell · while he ___ home yesterday",
    options: ["was driving", "drove", "drives", "is going to drive"],
    acceptedAnswers: ["was driving"],
    optionErrorMap: {
      1: "l3g1-swapped-when-while-tenses",
      2: "l3g1-present-continuous-in-past",
      3: "l3g1-present-continuous-in-past",
    },
    correctReasonFa: "رانندگی به سمت خانه عمل طولانی در جریان پس از while بود که افتادن درخت (fell) آن را قطع کرد: was driving.",
    fullSentenceEn: "A tree fell on my father's car while he was driving home yesterday.",
  },
  {
    id: "v1-l3-g1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "While Zahra was walking along the street, she ___ (hear) a noise behind her.",
    promptFa: "شکل گذشته سادهٔ فعل حسی و بی‌قاعدهٔ hear را بنویسید (بدون -ing).",
    cueHighlight: "While ... was walking · hear (فعل حسی)",
    acceptedAnswers: ["heard"],
    itemErrorRules: [
      { errorCode: "l3g1-state-verb-in-continuous", exactWrong: ["was hearing", "were hearing"] },
      { errorCode: "l3g1-present-continuous-in-past", exactWrong: ["hears", "hear", "is hearing"] },
      { errorCode: "l3g1-missing-was-were", exactWrong: ["hearing"] },
      { errorCode: "l3g1-swapped-when-while-tenses", pattern: REGULARIZED_IRREGULAR_PATTERN },
    ],
    correctReasonFa: "فعل hear فعل حسی/حالتی است و استمراری نمی‌شود؛ گذشته سادهٔ بی‌قاعدهٔ آن heard درست است.",
    fullSentenceEn: "While Zahra was walking along the street, she heard a noise behind her.",
  },
];

export const V1_L3_G1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l3-g1-tr-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "My little sister ate some chocolate while she ___ to school yesterday.",
    promptFa: "با توجه به حرف ربط while و عمل در جریانِ راه رفتن به مدرسه، گزینهٔ درست را انتخاب کنید.",
    cueHighlight: "ate · while she ___ to school yesterday",
    options: ["was walking", "walked", "is walking", "walks"],
    acceptedAnswers: ["was walking"],
    optionErrorMap: {
      1: "l3g1-swapped-when-while-tenses",
      2: "l3g1-present-continuous-in-past",
      3: "l3g1-present-continuous-in-past",
    },
    correctReasonFa: "پس از while برای عمل طولانیِ راه رفتن به مدرسه در گذشته با فاعل she از was walking استفاده می‌کنیم.",
    fullSentenceEn: "My little sister ate some chocolate while she was walking to school yesterday.",
  },
  {
    id: "v1-l3-g1-tr-2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "We were having dinner at the restaurant when we ___ an old friend.",
    promptFa: "با توجه به when و فعل حسی see، گزینهٔ درست را انتخاب کنید.",
    cueHighlight: "were having dinner · when we ___ (see)",
    options: ["saw", "were seeing", "to see", "will see"],
    acceptedAnswers: ["saw"],
    optionErrorMap: {
      1: "l3g1-state-verb-in-continuous",
      2: "l3g1-swapped-when-while-tenses",
      3: "l3g1-swapped-when-while-tenses",
    },
    correctReasonFa: "فعل حسی see پس از when برای عمل کوتاه دیدن دوست قدیمی به صورت گذشته سادهٔ saw می‌آید، نه were seeing.",
    fullSentenceEn: "We were having dinner at the restaurant when we saw an old friend.",
  },
];
