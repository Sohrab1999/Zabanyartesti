/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-5-1].
 */

import type { PracticeItem } from "../types";

export const G8_5_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-5-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: Is there a stadium? — B: No, ___.",
    promptFa: "تمرین تقویتی ۱ (حفظ there در پاسخ منفی): کدام پاسخ کوتاه مطابق صفحهٔ ۴۸ کتاب درست است؟",
    cueHighlight: "سؤال با Is there پرسیده شده؛ فاعل صوری there را تغییر ندهید",
    options: ["there isn't", "it isn't", "there aren't", "they aren't"],
    acceptedAnswers: ["there isn't"],
    optionErrorMap: {
      1: "g8-5-1-it-instead-of-there-in-short-answer",
      2: "g8-5-1-is-there-with-plural-or-any",
      3: "g8-5-1-it-instead-of-there-in-short-answer",
    },
    correctReasonFa: "پاسخ منفی مفرد به Is there a stadium? به شکل No, there isn't. نوشته می‌شود.",
    fullSentenceEn: "No, there isn't.",
  },
  {
    id: "g8-5-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "What's Tabriz ___? — It's big and old.",
    promptFa: "تمرین تقویتی ۲: واژهٔ جاافتاده در پرسش شکل ظاهری شهر را بنویسید:",
    cueHighlight: "پرسش ظاهر و ویژگی شهر: What's + شهر + ___?",
    acceptedAnswers: ["like"],
    itemErrorRules: [
      { errorCode: "g8-5-1-wrong-preposition-after-famous", exactWrong: ["for", "of", "about"], pattern: /^(?:for|of|about|to)$/i },
    ],
    correctReasonFa: "برای پرسش دربارهٔ ظاهر و ویژگی شهر از ساختار What's [city] like? استفاده می‌کنیم.",
    fullSentenceEn: "What's Tabriz like?",
  },
];

export const G8_5_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-5-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "In which word does 'th' sound like /θ/ (as in 'north' and 'south')?",
    promptFa: "تمرین انتقالی ۱ (تلفظ th): در کدام واژه ترکیب th صدای «ث» (/θ/) می‌دهد؟",
    cueHighlight: "فهرست کتاب برای /θ/: north, south, three, thanks, bathroom, toothache, Thursday, math",
    options: ["three", "this", "brother", "weather"],
    acceptedAnswers: ["three"],
    correctReasonFa: "در واژهٔ three (مانند north، south و math) ترکیب th صدای بی‌واک /θ/ می‌دهد؛ اما در this، brother و weather صدای /ð/ دارد.",
    fullSentenceEn: "In three, th sounds like /θ/.",
  },
  {
    id: "g8-5-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the exact location answer from Lesson 5:",
    promptFa: "تمرین انتقالی ۲: واژه‌های زیر را مرتب کنید تا پاسخ دقیق موقعیت جغرافیایی صفحهٔ ۴۸ کتاب ساخته شود:",
    cueHighlight: "الگوی پاسخ موقعیت جغرافیایی: It's + in + the + north-west + .",
    wordBank: ["in", "north-west", "It's", "the", "."],
    acceptedAnswers: ["It's in the north-west.", "It's in the north-west .", "It's in the north-west"],
    correctReasonFa: "ترتیب دقیق پاسخ موقعیت جغرافیایی ماکو عبارت است از: It's in the north-west.",
    fullSentenceEn: "It's in the north-west.",
  },
];
