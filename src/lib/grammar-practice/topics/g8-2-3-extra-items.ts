/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-2-3].
 */

import type { PracticeItem } from "../types";

export const G8_2_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-2-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Which pair uses Lesson 2 time prepositions (on / in) accurately?",
    promptFa: "تمرین تقویتی ۱: کدام جفت از حروف اضافهٔ ایام هفته و بخش‌های شبانه‌روز (صفحهٔ ۲۶) را کاملاً درست آورده است؟",
    cueHighlight: "ایام هفته با on | بخش‌های روز (morning / afternoon / evening) با in",
    options: [
      "on Mondays / in the evening",
      "in Mondays / in the evening",
      "on Mondays / on the evening",
      "on every Monday / in Fridays",
    ],
    acceptedAnswers: ["on Mondays / in the evening"],
    optionErrorMap: {
      1: "g8-2-3-in-before-days-or-on-before-morning",
      2: "g8-2-3-in-before-days-or-on-before-morning",
      3: "g8-2-3-on-before-every",
    },
    correctReasonFa: "پیش از روز هفته (Mondays) حرف اضافهٔ on و پیش از the evening حرف اضافهٔ in می‌آید.",
    fullSentenceEn: "on Mondays / in the evening",
  },
  {
    id: "g8-2-3-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "My brother reads books ___ the evening.",
    promptFa: "تمرین تقویتی ۲: حرف اضافهٔ درست پیش از the evening را بنویسید:",
    cueHighlight: "the morning / the afternoon / the evening ← حرف اضافهٔ in",
    acceptedAnswers: ["in"],
    itemErrorRules: [
      { errorCode: "g8-2-3-in-before-days-or-on-before-morning", exactWrong: ["on"], pattern: /^on$/i },
    ],
    correctReasonFa: "قبل از the evening از حرف اضافهٔ in استفاده می‌کنیم: in the evening.",
    fullSentenceEn: "My brother reads books in the evening.",
  },
];

export const G8_2_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-2-3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "In Lesson 2 Note 4 (street, study, start, stand up, stay), how does initial 'st' sound?",
    promptFa: "تمرین انتقالی ۱: طبق نکتهٔ ۴ صفحهٔ ۲۶ کتاب، کلماتی مثل street و study و stay در آغاز چگونه تلفظ می‌شوند؟",
    cueHighlight: "نکتهٔ ۴ تلفظ st در اول کلمات انگلیسی (بدون افزودن صدای /e/ در ابتدا)",
    options: [
      "Start directly with /s/ (no /e/ sound before s)",
      "Add an /e/ vowel before s like e-street",
      "Drop the t sound completely",
      "Pronounce st as sh",
    ],
    acceptedAnswers: ["Start directly with /s/ (no /e/ sound before s)"],
    optionErrorMap: {},
    correctReasonFa: "در تلفظ st در آغاز واژه‌هایی مانند street, study, start, stand up, stay صدای /e/ وجود ندارد و واژه مستقیم با /s/ آغاز می‌شود.",
    fullSentenceEn: "street, study, start, stand up, stay start directly with /s/.",
  },
  {
    id: "g8-2-3-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the textbook 'What days' question:",
    promptFa: "واژه‌های زیر را مرتب کنید تا پرسش دقیق صفحهٔ ۲۵ کتاب با What days ساخته شود:",
    cueHighlight: "ترتیب درست: What days + do + you + play + sports + ?",
    wordBank: ["play", "What days", "sports", "do", "you", "?"],
    acceptedAnswers: [
      "What days do you play sports?",
      "What days do you play sports ?",
      "What days do you play sports",
    ],
    itemErrorRules: [
      { errorCode: "g8-2-3-what-vs-when-mismatch", pattern: /^What\s+days\s+do\s+you\s+do\b/i },
    ],
    correctReasonFa: "پرسش دقیق صفحهٔ ۲۵ عبارت است از: What days do you play sports?",
    fullSentenceEn: "What days do you play sports?",
  },
];
