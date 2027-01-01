/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-3-1].
 */

import type { PracticeItem } from "../types";

export const G8_3_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-3-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the sentence that places the possessive adjective before a noun:",
    promptFa: "تمرین تقویتی ۱: بر اساس نکتهٔ ۱ صفحهٔ ۳۴، کدام جمله صفت ملکی را به‌درستی پیش از اسم آورده است؟",
    cueHighlight: "صفت ملکی (my / your / our) باید پیش از اسم بیاید و به‌تنهایی معنی ندارد",
    options: [
      "My bag is yellow.",
      "This bag is my.",
      "I bag is yellow.",
      "Bag my is yellow.",
    ],
    acceptedAnswers: ["My bag is yellow."],
    optionErrorMap: {
      1: "g8-3-1-standalone-possessive-adj",
      2: "g8-3-1-subject-pronoun-instead-of-possessive",
      3: "g8-3-1-standalone-possessive-adj",
    },
    correctReasonFa: "در جملهٔ My bag is yellow. صفت ملکی My دقیقاً پیش از اسم bag قرار گرفته است.",
    fullSentenceEn: "My bag is yellow.",
  },
  {
    id: "g8-3-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Sara has two brothers. ___ brothers are teachers.",
    promptFa: "تمرین تقویتی ۲: صفت ملکی مناسب را برای مالک Sara (مؤنث مفرد) پیش از brothers بنویسید:",
    cueHighlight: "مالک Sara (یک نفر، مؤنث) است؛ جمع بودن brothers آن را به their تبدیل نمی‌کند",
    acceptedAnswers: ["Her", "her"],
    itemErrorRules: [
      { errorCode: "g8-3-1-choosing-their-for-plural-object", exactWrong: ["Their", "their"], pattern: /^their$/i },
      { errorCode: "g8-3-1-his-her-gender-swap", exactWrong: ["His", "his"], pattern: /^his$/i },
      { errorCode: "g8-3-1-subject-pronoun-instead-of-possessive", exactWrong: ["She", "she"], pattern: /^she$/i },
    ],
    correctReasonFa: "چون مالک Sara (= she) است، برای اسم جمع brothers نیز صفت ملکی Her می‌آید.",
    fullSentenceEn: "Sara has two brothers. Her brothers are teachers.",
  },
];

export const G8_3_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-3-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the matching pair from the table (page 33): We -> ___ / You -> ___",
    promptFa: "تمرین انتقالی ۱: کدام جفت صفت ملکی با دو ضمیر فاعلی We و You مطابقت دارد؟",
    cueHighlight: "we (ما) ← ... | you (تو/شما) ← ...",
    options: [
      "our / your",
      "their / our",
      "us / you",
      "my / her",
    ],
    acceptedAnswers: ["our / your"],
    optionErrorMap: {
      1: "g8-3-1-choosing-their-for-plural-object",
      2: "g8-3-1-subject-pronoun-instead-of-possessive",
    },
    correctReasonFa: "طبق جدول صفحهٔ ۳۳، صفت ملکی we برابر با our و صفت ملکی you برابر با your است.",
    fullSentenceEn: "We have our books. You have your pens.",
  },
  {
    id: "g8-3-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the exact textbook sentence with 'Our house':",
    promptFa: "واژه‌های زیر را مرتب کنید تا جملهٔ دقیق صفحهٔ ۳۴ کتاب ساخته شود:",
    cueHighlight: "ترتیب درست: Our + house + is + in this street + .",
    wordBank: ["in this street", "Our", "is", "house", "."],
    acceptedAnswers: [
      "Our house is in this street.",
      "Our house is in this street .",
      "Our house is in this street",
    ],
    itemErrorRules: [
      { errorCode: "g8-3-1-standalone-possessive-adj", pattern: /^house\s+is\s+in\s+this\s+street\s+Our\b/i },
    ],
    correctReasonFa: "ترتیب استاندارد صفحهٔ ۳۴ عبارت است از: Our house is in this street.",
    fullSentenceEn: "Our house is in this street.",
  },
];
