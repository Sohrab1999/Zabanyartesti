/**
 * تمرین‌های تقویتی (پس از بازآموزی جدول سه‌حالتهٔ خانم‌ها) و انتقالی (پس از پلهٔ ۳) مبحث `[g7-1-3]`.
 */

import type { PracticeItem } from "../types";

export const G7_1_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-1-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which matching of the three women's titles is completely accurate?",
    promptFa: "تقویتی ۱ — کدام تطبیق سه‌گانه برای القاب خانم‌ها در جدول صفحه ۵۰ کاملاً درست است؟",
    cueHighlight: "Mrs. = متأهل | Miss = مجرد | Ms. = وضعیت تأهل نامشخص",
    options: [
      "Mrs. = single | Miss = married | Ms. = unknown",
      "Mrs. = married | Miss = single | Ms. = unknown",
      "Mrs. = unknown | Miss = married | Ms. = single",
      "Mr. = married woman | Ms. = man",
    ],
    acceptedAnswers: ["Mrs. = married | Miss = single | Ms. = unknown"],
    optionErrorMap: {
      0: "g7-1-3-miss-mrs-ms-confusion",
      2: "g7-1-3-miss-mrs-ms-confusion",
      3: "g7-1-3-mr-mrs-confusion",
    },
    correctReasonFa: "در جدول سه‌حالتهٔ خانم‌ها: Mrs. برای متأهل، Miss (یا Miss.) برای مجرد و Ms. برای وضعیت تأهل نامشخص است.",
    fullSentenceEn: "Mrs. = married | Miss = single | Ms. = unknown",
  },
  {
    id: "g7-1-3-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___ Alavi is a new teacher. We do not know if she is married.",
    promptFa: "تقویتی ۲ — دربارهٔ تأهل معلم خانم علوی اطلاعی نداریم؛ جای‌خالی را با لقب درست (با نقطه یا بدون نقطه) پر کنید:",
    cueHighlight: "نشانهٔ «do not know if she is married» ← Ms. یا Ms",
    acceptedAnswers: ["ms.", "ms"],
    itemErrorRules: [
      {
        errorCode: "g7-1-3-miss-mrs-ms-confusion",
        exactWrong: ["mrs.", "mrs", "miss", "miss."],
        pattern: /^(?:mrs|miss)\.?$/i,
      },
      {
        errorCode: "g7-1-3-mr-mrs-confusion",
        exactWrong: ["mr.", "mr"],
        pattern: /^mr\.?$/i,
      },
    ],
    correctReasonFa: "چون وضعیت تأهل خانم علوی نامشخص است، از لقب Ms. (یا Ms) استفاده می‌کنیم.",
    fullSentenceEn: "Ms. Alavi is a new teacher. We do not know if she is married.",
  },
];

export const G7_1_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-1-3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "He is my teacher ___ Kamali.",
    promptFa: "انتقالی ۱ — مطابق مثال هم‌درس کتاب، کدام لقب با ضمیر مذکر «He» کاملاً هماهنگ است؟",
    cueHighlight: "ضمیر مذکر He ← همیشه Mr.",
    options: ["Mr.", "Mrs.", "Miss.", "Ms."],
    acceptedAnswers: ["Mr."],
    optionErrorMap: {
      1: "g7-1-3-mr-mrs-confusion",
      2: "g7-1-3-mr-mrs-confusion",
      3: "g7-1-3-mr-mrs-confusion",
    },
    correctReasonFa: "ضمیر He به یک آقا اشاره دارد؛ بنابراین در جملهٔ کتاب لقب Mr. پیش از Kamali قرار می‌گیرد.",
    fullSentenceEn: "He is my teacher Mr. Kamali.",
  },
  {
    id: "g7-1-3-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Nice to meet you, ___.",
    promptFa: "انتقالی ۲ — هنگام سلام و آشنایی با آقای کریمی، جایگاه درست لقب و نام خانوادگی کدام است؟",
    cueHighlight: "در انگلیسی لقب همیشه پیش از نام خانوادگی می‌آید: Mr. + Last Name",
    options: ["Karimi Mr.", "Mr. Karimi", "Mrs. Karimi (for a man)", "Karimi Mrs."],
    acceptedAnswers: ["Mr. Karimi"],
    optionErrorMap: {
      0: "g7-1-3-title-after-name",
      2: "g7-1-3-mr-mrs-confusion",
      3: "g7-1-3-title-after-name",
    },
    correctReasonFa: "لقب احترام Mr. همیشه دقیقاً پیش از نام خانوادگی قرار می‌گیرد: Nice to meet you, Mr. Karimi.",
    fullSentenceEn: "Nice to meet you, Mr. Karimi.",
  },
];
