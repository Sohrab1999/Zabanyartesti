/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-1-1].
 */

import type { PracticeItem } from "../types";

export const G8_1_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-1-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "They are from Spain. They are ___.",
    promptFa: "تمرین تقویتی ۱: با توجه به جملهٔ اول، ادامهٔ درست برای بیان ملیت کدام است؟",
    cueHighlight: "ملیت بدون from بیان می‌شود و Spain به Spanish تبدیل می‌گردد",
    options: [
      "Spanish",
      "from Spanish",
      "Spain",
      "Spainish",
    ],
    acceptedAnswers: ["Spanish"],
    optionErrorMap: {
      1: "g8-1-1-from-with-nationality",
      2: "g8-1-1-country-nationality-form-swap",
      3: "g8-1-1-country-nationality-form-swap",
    },
    correctReasonFa: "صفت ملیت Spain برابر Spanish است و بدون حرف اضافهٔ from به کار می‌رود.",
    fullSentenceEn: "They are from Spain. They are Spanish.",
  },
  {
    id: "g8-1-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Are they from Brazil? — No, they ___.",
    promptFa: "تمرین تقویتی ۲: پاسخ کوتاه منفی را کامل کنید: Are they from Brazil? — No, they ___.",
    cueHighlight: "مخفف استاندارد are + not برای ضمیر they در پایان پاسخ کوتاه منفی",
    acceptedAnswers: ["aren't", "are not"],
    itemErrorRules: [
      { errorCode: "g8-1-1-to-be-or-capital-error", exactWrong: ["isn't", "is not", "am not", "are"], pattern: /^(?:isn't|is not|am not|are)$/i },
    ],
    correctReasonFa: "برای ضمیر جمع they در پاسخ کوتاه منفی از aren't (یا are not) استفاده می‌کنیم.",
    fullSentenceEn: "Are they from Brazil? — No, they aren't.",
  },
];

export const G8_1_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-1-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "Sam is originally ___ Iran, so he is ___.",
    promptFa: "تمرین انتقالی ۱: کدام جفت به‌درستی جای‌خالی‌های جملهٔ زیر را کامل می‌کند؟",
    cueHighlight: "پیش از نام کشور (Iran) حرف اضافهٔ from می‌آید، اما برای ملیت (Iranian) بدون from است",
    options: [
      "from / Iranian",
      "in / Iranian",
      "from / Iran",
      "from / iranian",
    ],
    acceptedAnswers: ["from / Iranian"],
    optionErrorMap: {
      1: "g8-1-1-missing-from-before-country",
      2: "g8-1-1-country-nationality-form-swap",
      3: "g8-1-1-to-be-or-capital-error",
    },
    correctReasonFa: "پیش از Iran از from استفاده می‌کنیم و برای ملیت صفت Iranian را با حرف بزرگ می‌نویسیم.",
    fullSentenceEn: "Sam is originally from Iran, so he is Iranian.",
  },
  {
    id: "g8-1-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form a correct question about nationality:",
    promptFa: "واژه‌های زیر را مرتب کنید تا جملهٔ پرسشی ملیت جان (John) ساخته شود:",
    cueHighlight: "الگوی صفحهٔ ۱۵ کتاب: What is + John's + nationality + ?",
    wordBank: ["nationality", "is", "What", "John's", "?"],
    acceptedAnswers: ["What is John's nationality?", "What is John's nationality ?", "What is John's nationality"],
    itemErrorRules: [
      { errorCode: "g8-1-1-to-be-or-capital-error", pattern: /^(?:What\s+are|John's\s+nationality)/i },
    ],
    correctReasonFa: "ساختار دقیق پرسش دوم کتاب عبارت است از: What is John's nationality?",
    fullSentenceEn: "What is John's nationality?",
  },
];
