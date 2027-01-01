/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-6-1].
 */

import type { PracticeItem } from "../types";

export const G9_6_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-6-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct comparison sentence (textbook example):",
    promptFa: "تمرین تقویتی ۱: مطابق مثال کتاب، پس از than کدام ضمیر آمده است؟",
    cueHighlight: "I'm older than ___.",
    options: ["I'm older than you.", "I'm older than your.", "Me am older than you.", "I'm older than I."],
    acceptedAnswers: ["I'm older than you."],
    optionErrorMap: {
      2: "g9-6-1-object-pronoun-in-subject-slot",
    },
    correctReasonFa: "مثال کتاب: I'm older than you.",
    fullSentenceEn: "I'm older than you.",
  },
  {
    id: "g9-6-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "They are late. Wait for ___ (they / them).",
    promptFa: "تمرین تقویتی ۲: ضمیر مفعولی درست پس از حرف اضافهٔ for را بنویسید:",
    cueHighlight: "they → them",
    acceptedAnswers: ["them"],
    itemErrorRules: [
      { errorCode: "g9-6-1-subject-pronoun-after-verb-or-prep", exactWrong: ["they"], pattern: /^they$/i },
    ],
    correctReasonFa: "پس از حرف اضافهٔ for از ضمیر مفعولی them استفاده می‌کنیم: Wait for them.",
    fullSentenceEn: "They are late. Wait for them.",
  },
];

export const G9_6_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-6-1-tr-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "I bought a book and gave ___ (it / they) to ___ (he / him).",
    promptFa: "تمرین انتقالی ۱: دو ضمیر مفعولی درست را با فاصله بنویسید:",
    cueHighlight: "book → it (اشیا) | he → him (پس از to)",
    acceptedAnswers: ["it him", "it, him"],
    itemErrorRules: [
      { errorCode: "g9-6-1-subject-pronoun-after-verb-or-prep", exactWrong: ["it he", "it, he"], pattern: /\bhe$/i },
    ],
    correctReasonFa: "برای book از it و بعد از حرف اضافهٔ to از him استفاده می‌کنیم: I gave it to him.",
    fullSentenceEn: "I bought a book and gave it to him.",
  },
  {
    id: "g9-6-1-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Which phrase obeys the polite order rule for \"we\" and \"they\" with \"and\"?",
    promptFa: "تمرین انتقالی ۲: در جایگاه مفعولی، کدام ترتیب مؤدبانهٔ کتاب درست است؟",
    cueHighlight: "ضمیر we / us آخر می‌آید",
    options: [
      "He helped them and us.",
      "He helped us and them.",
      "He helped they and we.",
      "Us helped them.",
    ],
    acceptedAnswers: ["He helped them and us."],
    optionErrorMap: {
      1: "g9-6-1-wrong-politeness-order-with-and",
      2: "g9-6-1-subject-pronoun-after-verb-or-prep",
      3: "g9-6-1-object-pronoun-in-subject-slot",
    },
    correctReasonFa: "مطابق نکتهٔ ب کتاب: them and us (we / us بعد از ضمایر دیگر قرار می‌گیرد).",
    fullSentenceEn: "He helped them and us.",
  },
];
