/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-5-1].
 */

import type { PracticeItem } from "../types";

export const G9_5_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-5-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct negative sentence for \"I spoke.\":",
    promptFa: "تمرین تقویتی ۱: شکل منفی درست جملهٔ I spoke. (از جدول کتاب) کدام است؟",
    cueHighlight: "پس از did not فعل اصلی به شکل ساده (speak) برمی‌گردد",
    options: [
      "I did not speak.",
      "I did not spoke.",
      "I did not speaked.",
      "I was not speak.",
    ],
    acceptedAnswers: ["I did not speak."],
    optionErrorMap: {
      1: "g9-5-1-v2-after-did",
      2: "g9-5-1-overregularizing-irregular-verbs",
      3: "g9-5-1-using-was-were-with-base-verb",
    },
    correctReasonFa: "مطابق جدول کتاب: I spoke → I did not speak.",
    fullSentenceEn: "I did not speak.",
  },
  {
    id: "g9-5-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Make it negative: \"He was at home.\" -> He ___ at home.",
    promptFa: "تمرین تقویتی ۲: شکل منفی was را (بدون did) بنویسید:",
    cueHighlight: "فعل be مستقل منفی می‌شود",
    acceptedAnswers: ["wasn't", "was not"],
    itemErrorRules: [
      { errorCode: "g9-5-1-using-did-with-was-were-or-adj", exactWrong: ["didn't", "didn't was"], pattern: /did(?:n't|\s+not)/i },
    ],
    correctReasonFa: "برای منفی کردن was نیازی به did نیست: He wasn't at home.",
    fullSentenceEn: "He wasn't at home.",
  },
];

export const G9_5_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-5-1-tr-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Complete the textbook sequence with the past of \"eat\": I ___ breakfast and went to school.",
    promptFa: "تمرین انتقالی ۱: شکل گذشتهٔ بی‌قاعدهٔ eat را در زنجیرهٔ کارهای دیروز بنویسید:",
    cueHighlight: "eat یک فعل بی‌قاعده است (از eated پرهیز کنید)",
    acceptedAnswers: ["ate"],
    itemErrorRules: [
      { errorCode: "g9-5-1-overregularizing-irregular-verbs", exactWrong: ["eated", "ated"], pattern: /eated|ated/i },
    ],
    correctReasonFa: "شکل دوم فعل eat برابر ate است: I ate breakfast and went to school.",
    fullSentenceEn: "I got up early in the morning, washed my face, ate breakfast, got dressed, and went to school.",
  },
  {
    id: "g9-5-1-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which sentence correctly talks about a finished past habit or duration?",
    promptFa: "تمرین انتقالی ۲: کدام جمله یک عادت یا دورهٔ پایان‌یافته در گذشته را بدون خطا بیان می‌کند؟",
    cueHighlight: "Mina lived in Japan for seven years. / didn't live",
    options: [
      "Mina lived in Japan for seven years.",
      "Mina didn't lived in Japan for seven years.",
      "Mina was live in Japan for seven years.",
      "Did Mina was in Japan for seven years?",
    ],
    acceptedAnswers: ["Mina lived in Japan for seven years."],
    optionErrorMap: {
      1: "g9-5-1-v2-after-did",
      2: "g9-5-1-using-was-were-with-base-verb",
      3: "g9-5-1-using-did-with-was-were-or-adj",
    },
    correctReasonFa: "برای دورهٔ تمام‌شده در گذشته از شکل گذشتهٔ فعل (lived) با for seven years استفاده می‌شود.",
    fullSentenceEn: "Mina lived in Japan for seven years.",
  },
];
