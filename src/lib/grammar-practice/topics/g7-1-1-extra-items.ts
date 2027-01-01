/**
 * تمرین‌های تقویتی (پس از بازآموزی الگوی دوخطی مکالمه) و انتقالی (پس از پلهٔ ۳) مبحث `[g7-1-1]`.
 */

import type { PracticeItem } from "../types";

export const G7_1_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-1-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the completely accurate full-name dialogue from Lesson 1:",
    promptFa: "تقویتی ۱ — کدام مکالمهٔ معرفی کامل (بر پایهٔ مثال صفحه ۴۹ کتاب) هم فعل is در سؤال را دارد و هم پاسخ درست معرفی خود را؟",
    cueHighlight: "سؤال با What is / What's + پاسخ معرفی کامل با I am Hassan Lotfi.",
    options: [
      "A: What your name? — B: I am Hassan Lotfi.",
      "A: What is your name? — B: I am Hassan Lotfi.",
      "A: What is your name? — B: Your name is Hassan Lotfi.",
      "A: Whats' your name? — B: I am Hassan Lotfi.",
    ],
    acceptedAnswers: ["A: What is your name? — B: I am Hassan Lotfi."],
    optionErrorMap: {
      0: "g7-1-1-missing-verb-is",
      2: "g7-1-1-your-my-no-shift",
      3: "g7-1-1-missing-verb-is",
    },
    correctReasonFa: "سؤال «What is your name?» فعل is را به‌درستی دارد و پاسخ «I am Hassan Lotfi.» الگوی استاندارد معرفی خود در صفحه ۴۹ کتاب است.",
    fullSentenceEn: "A: What is your name? — B: I am Hassan Lotfi.",
  },
  {
    id: "g7-1-1-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "A: What's your first name? — B: ___ first name is Reza.",
    promptFa: "تقویتی ۲ — جای‌خالی پاسخ مکالمه را با تبدیل درست your به صفت ملکی گوینده کامل کنید:",
    cueHighlight: "تبدیل your در سؤال ← My پیش از first name (بدون حساسیت به حروف بزرگ)",
    acceptedAnswers: ["my"],
    itemErrorRules: [
      { errorCode: "g7-1-1-your-my-no-shift", exactWrong: ["your", "i"], pattern: /^(?:your|i)$/i },
    ],
    correctReasonFa: "در پاسخ به «What's your first name?» باید your را به My تبدیل کنیم: My first name is Reza.",
    fullSentenceEn: "A: What's your first name? — B: My first name is Reza.",
  },
];

export const G7_1_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-1-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Full name on card: «Reza Karimi» — Which sentence introduces both parts accurately?",
    promptFa: "انتقالی ۱ — بر روی کارت دانش‌آموزی نام «Reza Karimi» نوشته شده است؛ کدام جمله هر دو بخش را دقیق و بدون جابه‌جایی بیان می‌کند؟",
    cueHighlight: "Reza = first name | Karimi = last name | هر دو بخش با My",
    options: [
      "My first name is Karimi and my last name is Reza.",
      "My first name is Reza and my last name is Karimi.",
      "Your first name is Reza and your last name is Karimi.",
      "My last name is Reza and my family name is Karimi.",
    ],
    acceptedAnswers: ["My first name is Reza and my last name is Karimi."],
    optionErrorMap: {
      0: "g7-1-1-first-last-swap",
      2: "g7-1-1-your-my-no-shift",
      3: "g7-1-1-first-last-swap",
    },
    correctReasonFa: "در نام «Reza Karimi»، نام کوچک Reza و نام خانوادگی Karimi است و هر دو با My بیان می‌شوند.",
    fullSentenceEn: "My first name is Reza and my last name is Karimi.",
  },
  {
    id: "g7-1-1-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Which trio of English phrases ALL mean «نام خانوادگی» according to page 49?",
    promptFa: "انتقالی ۲ — طبق درسنامهٔ صفحه ۴۹ کتاب، کدام سه عبارت انگلیسی هر سه به معنی «نام خانوادگی» هستند؟",
    cueHighlight: "سه معادل رسمی نام خانوادگی در کتاب: last name / family name / surname",
    options: [
      "first name / last name / surname",
      "last name / family name / surname",
      "first name / family name / your name",
      "name / first name / surname",
    ],
    acceptedAnswers: ["last name / family name / surname"],
    optionErrorMap: {
      0: "g7-1-1-first-last-swap",
      2: "g7-1-1-first-last-swap",
      3: "g7-1-1-first-last-swap",
    },
    correctReasonFa: "در صفحه ۴۹ کتاب هر سه عبارت last name، family name و surname به‌عنوان معادل‌های نام خانوادگی معرفی شده‌اند.",
    fullSentenceEn: "last name = family name = surname",
  },
];
