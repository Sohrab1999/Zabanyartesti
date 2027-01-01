/**
 * ۲ تمرین تقویتی (Reinforcement) پس از بازآموزی و ۲ تمرین انتقالی (Transfer)
 * برای مبحث [g11-1-3] اعداد و ترتیب اجزای جمله (`grade-11:g11-1-3`)
 * با پوشش عین‌به‌عین ۲ تست واقعی `QUESTIONS_COMPREHENSIVE` (خطوط ۴۹ و ۵۰) و تله‌های ص ۲۷ و ۳۳.
 */

import type { PracticeItem } from "../types";

export const G11_1_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-1-3-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "کدام جمله هم در کاربرد عدد و هم در قید تکرار منفی‌ساز کاملاً درست است؟",
    promptFa: "تمرین تقویتی ۱ (برگرفته از خطوط ۴۳۹ و ۵۱۸ منبع — تلهٔ four these و don't rarely): گزینهٔ کاملاً درست را انتخاب کنید:",
    cueHighlight: "four interesting books (نه four these) | I rarely watch (بدون don't)",
    options: [
      "I bought four interesting books and I rarely watch TV.",
      "I bought four these books and I rarely watch TV.",
      "I bought four interesting books and I don't rarely watch TV.",
      "I bought four-interesting-books and I never don't watch TV.",
    ],
    acceptedAnswers: ["I bought four interesting books and I rarely watch TV."],
    optionErrorMap: {
      1: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
      2: "g11-1-3-double-negative-with-seldom-rarely-hardly",
      3: "g11-1-3-double-negative-with-seldom-rarely-hardly",
    },
    correctReasonFa: "بین عدد و اسم فقط صفت توصیفی می‌آید (four interesting books، نه four these) و قید منفی‌ساز rarely با فعل مثبت بدون don't به کار می‌رود.",
    fullSentenceEn: "I bought four interesting books and I rarely watch TV.",
  },
  {
    id: "g11-1-3-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "___ (How many / How much) cups of coffee do you drink, and ___ (How often / How much) do you have Math?",
    promptFa: "تمرین تقویتی ۲ (برگرفته از خطوط ۵۲۸ و ۵۴۵ منبع): دو عبارت پرسشی را با « / » جدا کنید (مثلاً How many / How often).",
    cueHighlight: "cups of coffee (واحد جمع) → How many | تعداد دفعات تکرار → How often",
    acceptedAnswers: ["How many / How often", "How many, How often"],
    itemErrorRules: [
      {
        errorCode: "g11-1-3-how-much-before-measure-unit",
        exactWrong: ["How much / How often", "How much, How often", "How much / How much", "How many / How much"],
        pattern: /\bhow\s+much\b/i,
      },
    ],
    correctReasonFa: "پیش از واحد شمارش جمع (cups of coffee) حتماً How many می‌آید و برای پرسش بسامد تکرار درس ریاضی از How often استفاده می‌شود.",
    fullSentenceEn: "How many cups of coffee do you drink, and How often do you have Math?",
  },
];

export const G11_1_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-1-3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "قید حالت (adverb of manner) در جملهٔ «My friend can speak French fluently.» کدام است؟",
    promptFa: "تمرین انتقالی ۱ (تست واقعی آزمون جامع پایانی — خط ۴۹): کدام بخش چگونگی انجام فعل را بیان می‌کند؟",
    cueHighlight: "چگونه صحبت می‌کند؟ → fluently (قید حالت)",
    options: ["fluently", "My friend", "French", "can speak"],
    acceptedAnswers: ["fluently"],
    optionErrorMap: {
      1: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
      2: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
      3: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
    },
    correctReasonFa: "fluently قید حالت است زیرا پاسخ پرسش «چگونه فرانسوی صحبت می‌کند؟» را می‌دهد و پس از مفعول (French) آمده است.",
    fullSentenceEn: "My friend can speak French fluently.",
  },
  {
    id: "g11-1-3-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "قید زمان (adverb of time) در جملهٔ «Last week, I saw my English teacher in the street.» کدام است؟",
    promptFa: "تمرین انتقالی ۲ (تست واقعی آزمون جامع پایانی — خط ۵۰): کدام بخش زمان انجام فعل را نشان می‌دهد؟",
    cueHighlight: "قید زمان می‌تواند در ابتدای جمله قرار گیرد → Last week",
    options: ["Last week", "I saw", "my English teacher", "in the street"],
    acceptedAnswers: ["Last week"],
    optionErrorMap: {
      1: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
      2: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
      3: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
    },
    correctReasonFa: "Last week قید زمان است و طبق نکتهٔ ص ۳۲ کتاب، قید زمان به‌طور طبیعی می‌تواند در ابتدا یا انتهای جمله قرار گیرد.",
    fullSentenceEn: "Last week, I saw my English teacher in the street.",
  },
];
