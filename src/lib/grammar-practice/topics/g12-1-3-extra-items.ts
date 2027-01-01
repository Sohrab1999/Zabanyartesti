/**
 * تمرین‌های تقویتی (`ref-1..ref-2`) و انتقالی (`tr-1..tr-2`) برای مبحث [g12-1-3] (`grade-12:g12-1-3`).
 * شامل تقابل فوری `do/make`، پذیرش دوصورتی `take turn/turns`، کلوزتست سلامت و دوگانهٔ رسمی `all over/around`.
 */

import type { PracticeItem } from "../types";

export const G12_1_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-3-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Before you ________ your homework, please don't ________ a noise in the library.",
    promptFa: "تقویتی ۱ (تقابل فوری do در برابر make — ردیف‌های ۸۲۳ و ۸۴۵ جدول منبع):",
    cueHighlight: "تکلیف ← do homework | سر و صدا کردن ← make a noise",
    options: ["do / make", "make / do", "do / do", "take / make"],
    acceptedAnswers: ["do / make"],
    optionErrorMap: {
      1: "g12-1-3-make-do-swap",
      2: "g12-1-3-make-do-swap",
      3: "g12-1-3-literal-persian-verb",
    },
    correctReasonFa: "در جدول کتاب، تکلیف انجام دادن «do homework» و سر و صدا کردن «make a noise» است.",
    fullSentenceEn: "Before you do your homework, please don't make a noise in the library.",
  },
  {
    id: "g12-1-3-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "The students decided to ___ so everyone could use the lab computer fairly.",
    promptFa: "تقویتی ۲ (ردیف ۸۵۱ جدول کتاب «به نوبت عمل کردن» — هر دو صورت چاپی و انگلیسی استاندارد پذیرفته است):",
    cueHighlight: "هم صورت چاپی کتاب (take turn) و هم صورت معیار انگلیسی (take turns) صحیح هستند",
    acceptedAnswers: ["take turn", "take turns"],
    itemErrorRules: [
      { errorCode: "g12-1-3-make-do-swap", exactWrong: ["do turn", "do turns", "make turn", "make turns"], pattern: /^(?:do|make)\s+turns?$/i },
      { errorCode: "g12-1-3-literal-persian-verb", exactWrong: ["get turn", "get turns", "give turn", "give turns"], pattern: /^(?:get|give)\s+turns?$/i },
    ],
    correctReasonFa: "در چاپ کتاب (خط ۸۵۱) «take turn» و در انگلیسی معیار «take turns» رایج است؛ هر دو صورت کاملاً پذیرفته می‌شوند.",
    fullSentenceEn: "The students decided to take turn / take turns so everyone could use the lab computer fairly.",
  },
];

export const G12_1_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-3-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "To prevent a heart ___ and high blood ___, doctors give health ___ to follow a ___ diet.",
    promptFa: "انتقالی ۱ (کلوزتست موضوعی سلامت — ردیف‌های ۸۰۸، ۸۱۵، ۸۴۷ و ۸۶۹ جدول کتاب):",
    cueHighlight: "heart attack | blood pressure | health advice | balanced diet",
    options: [
      "attack / pressure / advice / balanced",
      "strike / pressure / advice / fast",
      "attack / stress / news / quick",
      "problem / pressure / advice / heavy",
    ],
    acceptedAnswers: ["attack / pressure / advice / balanced"],
    optionErrorMap: {
      1: "g12-1-3-intensifier-swap",
      2: "g12-1-3-intensifier-swap",
      3: "g12-1-3-intensifier-swap",
    },
    correctReasonFa: "چهار هم‌آیندی رسمی خوشهٔ سلامت در جدول منبع «heart attack»، «blood pressure»، «health advice» و «balanced diet» هستند.",
    fullSentenceEn: "To prevent a heart attack and high blood pressure, doctors give health advice to follow a balanced diet.",
  },
  {
    id: "g12-1-3-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "People ___ the world enjoy telling stories and learning foreign languages.",
    promptFa: "انتقالی ۲ (پذیرش هر دو هم‌آیند رسمی ردیف ۸۶۳ جدول کتاب برای «سراسر دنیا»):",
    cueHighlight: "در ردیف ۸۶۳ جدول منبع هر دو عبارت all over و around صحیح و پذیرفته هستند",
    acceptedAnswers: ["all over", "around"],
    itemErrorRules: [
      { errorCode: "g12-1-3-wrong-preposition", exactWrong: ["at", "on", "of", "by"], pattern: /^(?:at|on|of|by)$/i },
    ],
    correctReasonFa: "ردیف ۸۶۳ جدول کتاب هر دو هم‌آیندی «all over the world» و «around the world» را کاملاً معتبر می‌داند.",
    fullSentenceEn: "People all over / around the world enjoy telling stories and learning foreign languages.",
  },
];
