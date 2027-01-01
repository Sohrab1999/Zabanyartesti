/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-4-1].
 */

import type { PracticeItem } from "../types";

export const G8_4_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-4-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: I have a toothache. — B: ___ (Choose the accurate advice)",
    promptFa: "تمرین تقویتی ۱ (کارت دوقلوی پرسش ↔ توصیه): برای دندان‌درد کدام جملهٔ توصیه بدون خطا است؟",
    cueHighlight: "در الگوهای توصیه (Go to ... / You should + فعل ساده) فعل تغییر نمی‌کند",
    options: [
      "Go to the dentist.",
      "You should to go to the dentist.",
      "Why don't you going to the dentist?",
      "You shoulds see a dentist.",
    ],
    acceptedAnswers: ["Go to the dentist."],
    optionErrorMap: {
      1: "g8-4-1-to-or-ing-after-should-or-why-dont-you",
      2: "g8-4-1-to-or-ing-after-should-or-why-dont-you",
      3: "g8-4-1-to-or-ing-after-should-or-why-dont-you",
    },
    correctReasonFa: "فعل امری ساده (Go to the dentist.) دقیقاً مطابق مثال صفحهٔ ۴۰ کتاب است.",
    fullSentenceEn: "Go to the dentist.",
  },
  {
    id: "g8-4-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "I have ___ headache, and my brother has the flu.",
    promptFa: "تمرین تقویتی ۲: حرف تعریف جاافتاده پیش از کلمهٔ headache را بنویسید:",
    cueHighlight: "مقایسهٔ کتاب: ___ headache در برابر the flu",
    acceptedAnswers: ["a"],
    itemErrorRules: [
      { errorCode: "g8-4-1-missing-a-or-the-before-illness", exactWrong: ["the", "an", "-"], pattern: /^(?:the|an|-)$/i },
    ],
    correctReasonFa: "سردرد با حرف تعریف a (a headache) و آنفلوانزا با the (the flu) می‌آید.",
    fullSentenceEn: "I have a headache, and my brother has the flu.",
  },
];

export const G8_4_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-4-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "In which word do 'ea' sound like /e/ (as in 'headache' and 'weather')?",
    promptFa: "تمرین انتقالی ۱ (نکتهٔ تلفظی ea): در کدام واژه حروف ea صدای /e/ کوتاه (مثل headache) دارند؟",
    cueHighlight: "گروه ۵گانهٔ کتاب برای ea با صدای /e/: headache, bread, health, sweater, weather",
    options: ["bread", "tea", "meat", "eat"],
    acceptedAnswers: ["bread"],
    optionErrorMap: {
      1: "g8-4-1-wrong-pronunciation-group",
      2: "g8-4-1-wrong-pronunciation-group",
      3: "g8-4-1-wrong-pronunciation-group",
    },
    correctReasonFa: "در کلمهٔ bread (هم‌گروه با headache، health، sweater و weather) ترکیب ea صدای /e/ کوتاه می‌دهد.",
    fullSentenceEn: "In bread, ea sounds like /e/.",
  },
  {
    id: "g8-4-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the exact textbook advice: Go to the dentist.",
    promptFa: "واژه‌های زیر را مرتب کنید تا توصیهٔ صفحهٔ ۴۰ کتاب ساخته شود:",
    cueHighlight: "ترتیب فعل امری توصیه: Go + to + the dentist + .",
    wordBank: ["the dentist", "Go", "to", "."],
    acceptedAnswers: ["Go to the dentist.", "Go to the dentist .", "Go to the dentist"],
    itemErrorRules: [
      { errorCode: "g8-4-1-yes-no-for-whats-wrong", pattern: /^Yes\b/i },
    ],
    correctReasonFa: "ترتیب استاندارد توصیهٔ کتاب عبارت است از: Go to the dentist.",
    fullSentenceEn: "Go to the dentist.",
  },
];
