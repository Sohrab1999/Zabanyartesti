/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-3-1].
 */

import type { PracticeItem } from "../types";

export const G9_3_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-3-1-ref-1",
    difficulty: "easy",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "He ___ (do) his homework every evening.",
    promptFa: "تمرین تقویتی ۱: با توجه به پایانهٔ o، شکل سوم شخص مفرد فعل do را بنویسید:",
    cueHighlight: "فعل‌های مختوم به o در سوم شخص مفرد es می‌گیرند",
    acceptedAnswers: ["does"],
    itemErrorRules: [
      { errorCode: "g9-3-1-missing-es-after-sh-ch-o-x", exactWrong: ["dos"], pattern: /\bdos\b/i },
      { errorCode: "g9-3-1-missing-third-person-s", exactWrong: ["do"], pattern: /^do$/i },
    ],
    correctReasonFa: "مطابق جدول کتاب: do -> he does.",
    fullSentenceEn: "He does his homework every evening.",
  },
  {
    id: "g9-3-1-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct negative sentence:",
    promptFa: "تمرین تقویتی ۲: کدام جملهٔ منفی زمان حال ساده کاملاً درست است؟",
    cueHighlight: "پس از doesn't فعل اصلی بدون s/es/ies می‌آید",
    options: [
      "She doesn't play football.",
      "She doesn't plays football.",
      "She don't play football.",
      "She doesn't plaies football.",
    ],
    acceptedAnswers: ["She doesn't play football."],
    optionErrorMap: {
      1: "g9-3-1-s-retained-with-does",
      3: "g9-3-1-changing-y-after-vowel",
    },
    correctReasonFa: "با فاعل مفرد (she) از doesn't همراه با فعل ساده (play) استفاده می‌کنیم.",
    fullSentenceEn: "She doesn't play football.",
  },
];

export const G9_3_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-3-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "What use of Simple Present does \"Colin likes football. / He is a forward.\" show?",
    promptFa: "تمرین انتقالی ۱: مطابق متن کتاب، دو جملهٔ Colin likes football. و He is a forward. کدام کاربرد حال ساده هستند؟",
    cueHighlight: "به معنی افعال like و be توجه کنید",
    options: [
      "فعل‌های حالت، افکار و شخصیت",
      "برنامهٔ آیندهٔ زمان‌بندی‌شده",
      "دو اتفاق پشت سر هم در گذشته",
      "کارهای در حال انجام همین لحظه",
    ],
    acceptedAnswers: ["فعل‌های حالت، افکار و شخصیت"],
    correctReasonFa: "در کاربرد پنجم کتاب، افعال حالت، احساس و شخصیت مانند like و is با زمان حال ساده می‌آیند.",
    fullSentenceEn: "Colin likes football. He is a forward.",
  },
  {
    id: "g9-3-1-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "After school Colin ___ (go) home and packs his bag.",
    promptFa: "تمرین انتقالی ۲ (توالی کارها): شکل درست فعل go را برای فاعل Colin بنویسید:",
    cueHighlight: "فعل go به o ختم می‌شود و فاعل سوم شخص مفرد است",
    acceptedAnswers: ["goes"],
    itemErrorRules: [
      { errorCode: "g9-3-1-missing-es-after-sh-ch-o-x", exactWrong: ["gos", "go's"], pattern: /\b(?:gos|go's)\b/i },
      { errorCode: "g9-3-1-missing-third-person-s", exactWrong: ["go"], pattern: /^go$/i },
    ],
    correctReasonFa: "در بیان کارهای پشت سر هم برای Colin، فعل go پسوند es می‌گیرد: goes.",
    fullSentenceEn: "After school Colin goes home, packs his bag, puts on his football shirt and then he goes to football training.",
  },
];
