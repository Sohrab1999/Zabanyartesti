/**
 * تمرین‌های تقویتی (پس از بازآموزی قبل از فعل ↔ قبل از اسم) و انتقالی (پس از پلهٔ ۳) مبحث `[g7-0-3]`.
 * بدون ورود به تمایز پیشرفتهٔ its/it's پایه نهم.
 */

import type { PracticeItem } from "../types";

export const G7_0_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-0-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "___ book is on the desk. (کتابِ من)",
    promptFa: "تقویتی ۱ — در عبارت «___ book» («کتابِ من») کدام کلمه دقیقاً قبل از اسم book درست است؟",
    cueHighlight: "بعد از جای‌خالی اسم (book) آمده است ← صفت ملکی My",
    options: ["I", "My", "He", "She"],
    acceptedAnswers: ["My"],
    optionErrorMap: {
      0: "g7-0-3-subject-instead-of-possessive",
      2: "g7-0-3-subject-instead-of-possessive",
      3: "g7-0-3-subject-instead-of-possessive",
    },
    correctReasonFa: "چون بلافاصله بعد از جای‌خالی اسم book قرار دارد، برای بیان «کتابِ من» از صفت ملکی My استفاده می‌کنیم (نه ضمیر فاعلی I).",
    fullSentenceEn: "My book is on the desk.",
  },
  {
    id: "g7-0-3-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "They are brothers. ___ house is big. (خانهٔ آن‌ها)",
    promptFa: "تقویتی ۲ — جای‌خالی قبل از اسم «house» را با صفت ملکی متناظر با «They» کامل کنید:",
    cueHighlight: "ضمیر فاعلی They ← صفت ملکی قبل از اسم house: Their (بدون حساسیت به حروف بزرگ)",
    acceptedAnswers: ["their"],
    itemErrorRules: [
      { errorCode: "g7-0-3-subject-instead-of-possessive", exactWrong: ["they"], pattern: /^they$/i },
      { errorCode: "g7-0-3-gender-mismatch-he-she", exactWrong: ["our", "his", "her", "my"], pattern: /^(?:our|his|her|my)$/i },
    ],
    correctReasonFa: "برای مرجع جمع They، صفت ملکی که پیش از اسم house می‌آید Their است: Their house is big.",
    fullSentenceEn: "They are brothers. Their house is big.",
  },
];

export const G7_0_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-0-3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "This is a cat. ___ tail is long. (دُمِ آن)",
    promptFa: "انتقالی ۱ — برای اشاره به مالکیت یک حیوان («دُمِ آن بلند است») کدام صفت ملکی درست است؟",
    cueHighlight: "برای یک شیء یا حیوان (It) قبل از اسم tail ← صفت ملکی Its",
    options: ["It", "His", "Its", "Her"],
    acceptedAnswers: ["Its"],
    optionErrorMap: {
      0: "g7-0-3-subject-instead-of-possessive",
      1: "g7-0-3-gender-mismatch-he-she",
      3: "g7-0-3-gender-mismatch-he-she",
    },
    correctReasonFa: "برای یک شیء یا حیوان (cat) پیش از اسم tail از صفت ملکی Its استفاده می‌کنیم.",
    fullSentenceEn: "This is a cat. Its tail is long.",
  },
  {
    id: "g7-0-3-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Question: «What is he?» — Choose the accurate answer with subject pronoun and job:",
    promptFa: "انتقالی ۲ — کدام گزینه پاسخ کامل و درست برای پرسش «What is he?» است؟",
    cueHighlight: "پرسش دربارهٔ شغل یک آقا (he) ← پاسخ با ضمیر فاعلی He و عنوان شغل",
    options: [
      "His is a teacher.",
      "She is a teacher.",
      "He is a teacher.",
      "What is he a teacher?",
    ],
    acceptedAnswers: ["He is a teacher."],
    optionErrorMap: {
      0: "g7-0-3-subject-instead-of-possessive",
      1: "g7-0-3-gender-mismatch-he-she",
      3: "g7-0-3-what-keeps-answer",
    },
    correctReasonFa: "در پاسخ به «What is he?» از ضمیر فاعلی He (پیش از فعل is) همراه با عنوان شغل استفاده می‌کنیم: He is a teacher.",
    fullSentenceEn: "What is he? — He is a teacher.",
  },
];
