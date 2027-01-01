/**
 * تمرین‌های تقویتی پس از بازآموزی (Reinforcement) و تمرین‌های انتقالی پس از پلهٔ ۳ (Transfer)
 * برای مبحث [l1-g2] (`vision-one:l1-g2`) — برگرفته از تست‌های درس ۱ و جمرساک درس ۲ کتاب Vision 1.
 */

import type { PracticeItem } from "../types";

export const V1_L1_G2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l1-g2-ref-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "This textbook has ___ (a / an) unit about saving nature.",
    promptFa: "تمرین تقویتی ۱: با توجه به اولین صدای تلفظ‌شده در unit، حرف تعریف درست را بنویسید.",
    cueHighlight: "unit (/juː/)",
    acceptedAnswers: ["a"],
    itemErrorRules: [
      { errorCode: "l1g2-a-an-by-letter-not-sound", exactWrong: ["an", "an unit"] },
    ],
    correctReasonFa: "واژهٔ unit با صدای بی‌صدای /j/ آغاز می‌شود؛ بنابراین a unit درست است نه an unit.",
    fullSentenceEn: "This textbook has a unit about saving nature.",
  },
  {
    id: "v1-l1-g2-ref-2",
    difficulty: "medium",
    format: "word-order",
    origin: "textbook",
    promptEn: "تمرین تقویتی ۲: عبارت اسمی را مطابق رمز «جمرساک» مرتب کنید (تست جمرساک درس ۲):",
    promptFa: "معرف + کیفیت + سن + جنس + اسم.",
    cueHighlight: "جنس (wooden) دقیقاً کنار house",
    wordBank: ["wooden", "a", "house", "old", "beautiful"],
    acceptedAnswers: ["a beautiful old wooden house"],
    itemErrorRules: [{ errorCode: "l1g2-adjective-order-jamersak", pattern: /.+/ }],
    correctReasonFa: "در رمز جمرساک: معرف (a) + کیفیت (beautiful) + سن (old) + جنس (wooden) + اسم (house).",
    fullSentenceEn: "They live in a beautiful old wooden house.",
  },
];

export const V1_L1_G2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l1-g2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "My brother has a ___ cat.",
    promptFa: "تمرین انتقالی در بافت تازه (تست جمرساک درس ۲): ترتیب درست صفات را انتخاب کنید.",
    cueHighlight: "کیفیت ← اندازه ← رنگ ← ملیت ← cat",
    options: [
      "pretty big brown Asian",
      "pretty big Asian brown",
      "big pretty brown Asian",
      "big brown pretty Asian",
    ],
    acceptedAnswers: ["pretty big brown Asian"],
    optionErrorMap: {
      1: "l1g2-adjective-order-jamersak",
      2: "l1g2-adjective-order-jamersak",
      3: "l1g2-adjective-order-jamersak",
    },
    correctReasonFa: "در رمز جمرساک از چپ به راست: کیفیت (pretty) + اندازه (big) + رنگ (brown) + ملیت (Asian) + cat.",
    fullSentenceEn: "My brother has a pretty big brown Asian cat.",
  },
  {
    id: "v1-l1-g2-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Most of the professors who are going ___ us English at university are from ___ Mexico and ___ USA.",
    promptFa: "تمرین انتقالی در بافت تازه (تست درس ۱): ترکیب درست فعل و حروف تعریف نام کشورها را انتخاب کنید.",
    cueHighlight: "going ___ · ___ Mexico · ___ USA",
    options: [
      "teach / a / the",
      "to teach / - / the",
      "to teach / - / an",
      "teach / the / an",
    ],
    acceptedAnswers: ["to teach / - / the"],
    optionErrorMap: {
      0: "l1g2-article-first-vs-second-mention",
      2: "l1g2-a-an-by-letter-not-sound",
      3: "l1g2-article-first-vs-second-mention",
    },
    correctReasonFa: "بعد از going کلمهٔ to لازم است (to teach)، پیش از Mexico حرف تعریف نمی‌آید (-) و برای USA حرف تعریف the به کار می‌رود.",
    fullSentenceEn: "Most of the professors who are going to teach us English at university are from Mexico and the USA.",
  },
];
