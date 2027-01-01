/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-2-2].
 */

import type { PracticeItem } from "../types";

export const G8_2_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-2-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "___ Ali take a shower every day?",
    promptFa: "تمرین تقویتی ۱: برای پرسشی کردن جملهٔ عادت روزانهٔ علی، کدام فعل کمکی درست است؟",
    cueHighlight: "Ali سوم شخص مفرد (معادل he) است و فعل take ساده نوشته شده",
    options: ["Does", "Do", "Is", "Are"],
    acceptedAnswers: ["Does"],
    optionErrorMap: {
      1: "g8-2-2-do-with-singular-noun",
      2: "g8-2-2-using-is-are-instead-of-do-does",
      3: "g8-2-2-using-is-are-instead-of-do-does",
    },
    correctReasonFa: "چون Ali سوم شخص مفرد است، جملهٔ سؤالی حال ساده با Does شروع می‌شود: Does Ali take a shower every day?",
    fullSentenceEn: "Does Ali take a shower every day?",
  },
  {
    id: "g8-2-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Your dog ___ (not / bark) loudly.",
    promptFa: "تمرین تقویتی ۲: صورت منفی فعل bark را برای جملهٔ صفحهٔ ۲۴ کتاب بنویسید:",
    cueHighlight: "Your dog معادل it است ← doesn't + فعل سادهٔ bark",
    acceptedAnswers: ["doesn't bark", "does not bark"],
    itemErrorRules: [
      { errorCode: "g8-2-2-keeping-s-with-does", exactWrong: ["doesn't barks", "does not barks"], pattern: /\b(?:doesn't|does\s+not)\s+barks\b/i },
      { errorCode: "g8-2-2-do-with-singular-noun", exactWrong: ["don't bark", "do not bark"], pattern: /\b(?:don't|do\s+not)\s+bark\b/i },
      { errorCode: "g8-2-2-using-is-are-instead-of-do-does", exactWrong: ["isn't bark", "is not bark"], pattern: /\b(?:isn't|is\s+not)\s+bark\b/i },
      { errorCode: "g8-2-2-not-without-auxiliary", exactWrong: ["not bark", "not barks"], pattern: /^not\s+barks?$/i },
    ],
    correctReasonFa: "با فاعل مفرد Your dog از doesn't و شکل سادهٔ bark استفاده می‌کنیم: Your dog doesn't bark loudly.",
    fullSentenceEn: "Your dog doesn't bark loudly.",
  },
];

export const G8_2_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-2-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Does she ___ tea? / Do workers ___ here?",
    promptFa: "تمرین انتقالی ۱: کدام جفت فعل ساده در هر دو سؤال صفحهٔ ۲۴ کتاب درست است؟",
    cueHighlight: "چه بعد از Does و چه بعد از Do، فعل اصلی همیشه به شکل ساده (V1) می‌آید",
    options: ["drink / clean", "drinks / clean", "drink / cleans", "drinks / cleans"],
    acceptedAnswers: ["drink / clean"],
    optionErrorMap: {
      1: "g8-2-2-keeping-s-with-does",
      2: "g8-2-2-keeping-s-with-does",
      3: "g8-2-2-keeping-s-with-does",
    },
    correctReasonFa: "در هر دو سؤال به دلیل وجود Does و Do، فعل‌های drink و clean بدون -s و به صورت ساده می‌آیند.",
    fullSentenceEn: "Does she drink tea? Do workers clean here?",
  },
  {
    id: "g8-2-2-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the textbook question about Iran:",
    promptFa: "واژه‌های زیر را مرتب کنید تا جملهٔ سؤالی دقیق صفحهٔ ۲۴ کتاب با ضمیر I ساخته شود:",
    cueHighlight: "ترتیب درست: Do + I + come + from Iran + ?",
    wordBank: ["come", "from Iran", "Do", "I", "?"],
    acceptedAnswers: [
      "Do I come from Iran?",
      "Do I come from Iran ?",
      "Do I come from Iran",
    ],
    itemErrorRules: [
      { errorCode: "g8-2-2-do-with-singular-noun", pattern: /^Does\s+I\b/i },
    ],
    correctReasonFa: "ترتیب درست جمله عبارت است از: Do I come from Iran?",
    fullSentenceEn: "Do I come from Iran?",
  },
];
