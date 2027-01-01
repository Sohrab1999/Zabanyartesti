/**
 * تمرین‌های تقویتی (پس از بازآموزی) و انتقالی (پس از خطا) برای مبحث [g11-2-1] (`grade-11:g11-2-1`)
 * با پوشش عین‌به‌عین ۴ تست واقعی دیگر از `QUESTIONS_LESSON_2` (خطوط ۵۴، ۶۱، ۶۳ و ۶۵).
 */

import type { PracticeItem } from "../types";

export const G11_2_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-2-1-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Recently, using new kinds of technology such as smart phones, tablets ________ bad habits among teenagers.",
    promptFa: "تقویتی ۱ — تست واقعی درس ۲ (خط ۵۴): قید Recently و فاعل مصدری مفرد (using...) کدام شکل فعل را ایجاب می‌کند؟",
    cueHighlight: "Recently (حال کامل) + فاعل مفرد (using) → has created",
    options: ["created", "has created", "creating", "will create"],
    acceptedAnswers: ["has created"],
    optionErrorMap: {
      0: "g11-2-1-past-adverb-with-perfect",
      2: "g11-2-1-v2-or-base-instead-of-pp",
      3: "g11-2-1-past-adverb-with-perfect",
    },
    correctReasonFa: "قید Recently نشانهٔ زمان حال کامل است و هستهٔ فاعل یعنی اسم‌مصدر using مفرد محسوب می‌شود؛ پس has created درست است.",
    fullSentenceEn: "Recently, using new kinds of technology such as smart phones, tablets has created bad habits among teenagers.",
  },
  {
    id: "g11-2-1-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "This is the third time my car ________ down this month.",
    promptFa: "تقویتی ۲ — تست واقعی درس ۲ (خط ۶۱): پس از ساختار «This is the third time...» چه زمانی به کار می‌رود؟",
    cueHighlight: "This is the third time + my car (مفرد) → has broken",
    options: ["breaks", "broke", "breaking", "has broken"],
    acceptedAnswers: ["has broken"],
    optionErrorMap: {
      0: "g11-2-1-past-adverb-with-perfect",
      1: "g11-2-1-past-adverb-with-perfect",
      2: "g11-2-1-v2-or-base-instead-of-pp",
    },
    correctReasonFa: "طبق جدول صفحهٔ ۶۲ کتاب، بعد از عبارت «This is the first/second/third time...» همواره زمان حال کامل می‌آید (has broken).",
    fullSentenceEn: "This is the third time my car has broken down this month.",
  },
];

export const G11_2_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-2-1-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "My friend, Jack, is a better football player than I am, but in the last few months he ________ some trouble with his left knee.",
    promptFa: "انتقالی ۱ — تست واقعی درس ۲ (خط ۶۵): با عبارت «in the last few months» و فاعل he کدام گزینه درست است؟",
    cueHighlight: "in the last few months (دوره تا اکنون) + he → has had",
    options: ["will have", "have had", "is having", "has had"],
    acceptedAnswers: ["has had"],
    optionErrorMap: {
      0: "g11-2-1-past-adverb-with-perfect",
      1: "g11-2-1-subject-have-has-mismatch",
      2: "g11-2-1-past-adverb-with-perfect",
    },
    correctReasonFa: "عبارت in the last few months دورهٔ زمانی تا لحظهٔ حال است و با فاعل مفرد he شکل حال کامل فعل have یعنی has had می‌آید.",
    fullSentenceEn: "My friend, Jack, is a better football player than I am, but in the last few months he has had some trouble with his left knee.",
  },
  {
    id: "g11-2-1-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: \"Can I borrow your car?\"  B: \"________?\"",
    promptFa: "انتقالی ۲ — تست واقعی درس ۲ (خط ۶۳): برای پرسش از تجربهٔ رانندگی تا به حال کدام جملهٔ پرسشی درست است؟",
    cueHighlight: "پرسش تجربه تا اکنون → Have you ever + P.P. (driven)",
    options: [
      "Did you ever drive a car?",
      "Did you drive a car yet?",
      "Have you ever driven a car?",
      "Did you already driven a car?",
    ],
    acceptedAnswers: ["Have you ever driven a car?"],
    optionErrorMap: {
      0: "g11-2-1-yet-already-position-or-polarity",
      1: "g11-2-1-past-adverb-with-perfect",
      3: "g11-2-1-yet-already-position-or-polarity",
    },
    correctReasonFa: "پرسش دربارهٔ تجربه در طول زندگی با ساختار «Have you ever + شکل سوم فعل (driven)» ساخته می‌شود.",
    fullSentenceEn: "A: \"Can I borrow your car?\"  B: \"Have you ever driven a car?\"",
  },
];
