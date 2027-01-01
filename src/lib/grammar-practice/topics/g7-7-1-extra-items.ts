/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای `[g7-7-1]`.
 * پوشش تست ۶:۵۰ (خط ۲۵ درس ۷)، بازنویسی ۱۰:۵۰ و مثال‌های تکمیلی o'clock (۳:۰۰) و ۸:۲۵ دوگانه.
 */

import type { PracticeItem } from "../types";

export const G7_7_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-7-1-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "6:50 (past / to) -> ___",
    promptFa: "تمرین تقویتی ۱: ساعت 6:50 کدام است؟ (تست مستقیم درس ۷)",
    cueHighlight: "۵۰ دقیقه یعنی ۱۰ دقیقه به ساعت بعدی (6 + 1 = 7) مانده ← ten to seven",
    options: [
      "It's ten to seven.",
      "It's ten to six.",
      "It's fifty to six.",
      "It's ten past seven.",
    ],
    acceptedAnswers: ["It's ten to seven."],
    optionErrorMap: {
      1: "g7-7-1-hour-not-incremented-with-to",
      2: "g7-7-1-minute-not-subtracted-with-to",
      3: "g7-7-1-mixing-two-methods",
    },
    correctReasonFa: "۶۰ منهای ۵۰ می‌شود ۱۰ (ten) و ساعت بعدی بعد از ۶ می‌شود ۷ (seven): It's ten to seven.",
    fullSentenceEn: "It's ten to seven.",
  },
  {
    id: "g7-7-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "10:50 (past / to) -> It's ___.",
    promptFa: "تمرین تقویتی ۲: ساعت 10:50 را به روش اول (past / to) کامل کنید:",
    cueHighlight: "۵۰ دقیقه > ۳۰ ← 60 - 50 = 10 (ten) به ساعت بعدی (10 + 1 = 11 ← eleven)",
    acceptedAnswers: ["ten to eleven", "ten to eleven.", "It's ten to eleven.", "It's ten to eleven"],
    itemErrorRules: [
      { errorCode: "g7-7-1-hour-not-incremented-with-to", exactWrong: ["ten to ten", "ten to ten.", "It's ten to ten."], pattern: /\bten\s+to\s+ten\b/i },
      { errorCode: "g7-7-1-minute-not-subtracted-with-to", exactWrong: ["fifty to eleven", "fifty to ten", "It's fifty to eleven."], pattern: /\bfifty\s+to\b/i },
    ],
    correctReasonFa: "در 10:50 باید ۱۰ دقیقه را با ساعت بعدی (۱۱ = eleven) بگوییم: It's ten to eleven.",
    fullSentenceEn: "It's ten to eleven.",
  },
];

export const G7_7_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-7-1-tr-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "3:00 -> ___",
    promptFa: "تمرین انتقالی ۱ (مثال تکمیلی o'clock): ساعت تمام 3:00 چگونه بیان می‌شود؟",
    cueHighlight: "ساعت رند (:00) ← عدد ساعت + o'clock (بدون past و بدون zero)",
    options: [
      "It's three o'clock.",
      "It's three zero o'clock.",
      "It's o'clock past three.",
      "It's o'clock three.",
    ],
    acceptedAnswers: ["It's three o'clock."],
    optionErrorMap: {
      1: "g7-7-1-mixing-two-methods",
      2: "g7-7-1-mixing-two-methods",
      3: "g7-7-1-reversed-order-in-past-to",
    },
    correctReasonFa: "برای ساعت تمام (:00) فقط عدد ساعت و o'clock را می‌آوریم: It's three o'clock.",
    fullSentenceEn: "It's three o'clock.",
  },
  {
    id: "g7-7-1-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "8:25 (both methods) -> ___",
    promptFa: "تمرین انتقالی ۲: کدام جفت بیان ساعت برای 8:25 در هر دو روش درست است؟",
    cueHighlight: "۲۵ ≤ ۳۰ ← twenty-five past eight و روش مستقیم eight twenty-five",
    options: [
      "It's twenty-five past eight. / It's eight twenty-five.",
      "It's eight past twenty-five. / It's eight twenty-five.",
      "It's twenty-five to nine. / It's eight twenty-five.",
      "It's twenty-five past eight. / It's eight twenty-five o'clock.",
    ],
    acceptedAnswers: ["It's twenty-five past eight. / It's eight twenty-five."],
    optionErrorMap: {
      1: "g7-7-1-reversed-order-in-past-to",
      2: "g7-7-1-hour-not-incremented-with-to",
      3: "g7-7-1-mixing-two-methods",
    },
    correctReasonFa: "دقیقهٔ ۲۵ در نیم‌ساعت اول است (twenty-five past eight) و در روش مستقیم می‌گوییم eight twenty-five (بدون o'clock).",
    fullSentenceEn: "It's twenty-five past eight. / It's eight twenty-five.",
  },
];
