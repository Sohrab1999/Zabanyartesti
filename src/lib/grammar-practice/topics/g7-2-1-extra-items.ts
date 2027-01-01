/**
 * تمرین‌های تقویتی (پس از بازآموزی جدول ۲×۲ صفات اشاره) و انتقالی (پس از پلهٔ ۳) مبحث `[g7-2-1]`.
 */

import type { PracticeItem } from "../types";

export const G7_2_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-2-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "This is a book here. / ___ are books here.",
    promptFa: "تقویتی ۱ — جملهٔ اول مفرد نزدیک است؛ برای شکل جمع نزدیک در جملهٔ دوم کدام گزینه دقیق است؟",
    cueHighlight: "جمع (are / books) + نزدیک (here) ← These",
    options: ["This", "These", "That", "Those"],
    acceptedAnswers: ["These"],
    optionErrorMap: {
      0: "g7-2-1-this-these-spelling",
      2: "g7-2-1-number-mismatch",
      3: "g7-2-1-distance-mismatch",
    },
    correctReasonFa: "در جملهٔ دوم فعل are و اسم جمع books همراه با قید here آمده‌اند؛ بنابراین These دقیق است.",
    fullSentenceEn: "These are books here.",
  },
  {
    id: "g7-2-1-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___ boys over there are my classmates.",
    promptFa: "تقویتی ۲ — به پسرانی که آن طرف (over there) هستند اشاره می‌کنیم؛ جای‌خالی را با صفت اشارهٔ درست پر کنید:",
    cueHighlight: "اسم جمع boys + قید دور over there ← Those",
    acceptedAnswers: ["those"],
    itemErrorRules: [
      { errorCode: "g7-2-1-distance-mismatch", exactWrong: ["these"], pattern: /^these$/i },
      { errorCode: "g7-2-1-this-these-spelling", exactWrong: ["that"], pattern: /^that$/i },
      { errorCode: "g7-2-1-number-mismatch", exactWrong: ["this"], pattern: /^this$/i },
    ],
    correctReasonFa: "برای جمعِ دور (boys + over there) از صفت اشارهٔ Those استفاده می‌کنیم: Those boys over there are my classmates.",
    fullSentenceEn: "Those boys over there are my classmates.",
  },
];

export const G7_2_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-2-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "___ is your father over there.",
    promptFa: "انتقالی ۱ — مطابق جملهٔ هم‌کتاب کتاب، برای اشاره به پدر در فاصلهٔ دور کدام گزینه درست است؟",
    cueHighlight: "مفرد (is / father) + دور (over there) ← That",
    options: ["This", "That", "These", "Those"],
    acceptedAnswers: ["That"],
    optionErrorMap: {
      0: "g7-2-1-distance-mismatch",
      2: "g7-2-1-number-mismatch",
      3: "g7-2-1-this-these-spelling",
    },
    correctReasonFa: "در جملهٔ هم‌کتاب «That is your father.» برای اشاره به یک نفر در فاصلهٔ دور از That استفاده می‌شود.",
    fullSentenceEn: "That is your father over there.",
  },
  {
    id: "g7-2-1-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the ONLY sentence with accurate number and distance agreement in both parts:",
    promptFa: "انتقالی ۲ — کدام گزینه در هر دو بخش جمله تطابق تعداد (مفرد/جمع) و فاصله (here / over there) را دقیق رعایت کرده است؟",
    cueHighlight: "here ← This/These | over there ← That/Those | مفرد ← is | جمع ← are",
    options: [
      "This are my pens here and that is a tree over there.",
      "Those are my pens here and this is a tree over there.",
      "These are my pens here and that is a tree over there.",
      "These is my pens here and those is a tree over there.",
    ],
    acceptedAnswers: ["These are my pens here and that is a tree over there."],
    optionErrorMap: {
      0: "g7-2-1-this-these-spelling",
      1: "g7-2-1-distance-mismatch",
      3: "g7-2-1-number-mismatch",
    },
    correctReasonFa: "گزینهٔ سوم هم جمع نزدیک (These are my pens here) و هم مفرد دور (that is a tree over there) را دقیق به کار برده است.",
    fullSentenceEn: "These are my pens here and that is a tree over there.",
  },
];
