/**
 * تمرین‌های تقویتی (پس از بازآموزی جدول سه‌ستونهٔ `am / is / are`) و انتقالی (پس از پلهٔ ۳) مبحث `[g7-1-2]`.
 */

import type { PracticeItem } from "../types";

export const G7_1_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-1-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Ali ___ my classmate.",
    promptFa: "تقویتی ۱ — فاعل «Ali» نام یک نفر (معادل He) است؛ کدام شکل فعل to be درست است؟",
    cueHighlight: "اسم مفرد یک نفر (Ali = He) ← is",
    options: ["am", "is", "are", "be"],
    acceptedAnswers: ["is"],
    optionErrorMap: {
      0: "g7-1-2-be-agreement",
      2: "g7-1-2-be-agreement",
      3: "g7-1-2-be-agreement",
    },
    correctReasonFa: "اسم مفرد Ali هم‌ارز ضمیر He است و در زمان حال فعل is می‌گیرد: Ali is my classmate.",
    fullSentenceEn: "Ali is my classmate.",
  },
  {
    id: "g7-1-2-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "They ___ in the classroom.",
    promptFa: "تقویتی ۲ — جای‌خالی را با شکل درست فعل to be (کامل یا مخفف) برای فاعل جمع «They» پر کنید:",
    cueHighlight: "فاعل جمع They ← are یا 're (بدون حساسیت به حروف بزرگ)",
    acceptedAnswers: ["are", "'re"],
    itemErrorRules: [
      { errorCode: "g7-1-2-be-agreement", exactWrong: ["is", "am", "be", "'s", "'m"], pattern: /^(?:is|am|be|'s|'m)$/i },
    ],
    correctReasonFa: "برای ضمیر جمع They از فعل are (یا شکل مخفف 're) استفاده می‌کنیم: They are in the classroom.",
    fullSentenceEn: "They are in the classroom.",
  },
];

export const G7_1_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-1-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "We have many ___.",
    promptFa: "انتقالی ۱ — مطابق قاعدهٔ صفحه ۴۸ کتاب، کدام اسم پس از «many» به‌درستی قرار می‌گیرد؟",
    cueHighlight: "بعد از many همیشه اسم جمع (با -s / -es) می‌آید",
    options: ["book", "a book", "books", "pen"],
    acceptedAnswers: ["books"],
    optionErrorMap: {
      0: "g7-1-2-singular-after-many",
      1: "g7-1-2-singular-after-many",
      3: "g7-1-2-singular-after-many",
    },
    correctReasonFa: "بعد از واژهٔ many اسم قابل‌شمارش باید به صورت جمع بیاید؛ بنابراین books تنها گزینهٔ درست است.",
    fullSentenceEn: "We have many books.",
  },
  {
    id: "g7-1-2-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Let's talk to ___.",
    promptFa: "انتقالی ۲ — مطابق مثال صفحه ۴۸ کتاب، کدام ضمیر پس از حرف اضافهٔ «to» کاملاً درست است؟",
    cueHighlight: "بعد از حرف اضافهٔ to باید ضمیر مفعولی بیاید نه ضمیر فاعلی",
    options: ["he", "she", "him", "they"],
    acceptedAnswers: ["him"],
    optionErrorMap: {
      0: "g7-1-2-subject-pronoun-after-verb-prep",
      1: "g7-1-2-subject-pronoun-after-verb-prep",
      3: "g7-1-2-subject-pronoun-after-verb-prep",
    },
    correctReasonFa: "بعد از حرف اضافهٔ to ضمیر مفعولی him قرار می‌گیرد (Let's talk to him.) نه ضمایر فاعلی he / she / they.",
    fullSentenceEn: "Let's talk to him.",
  },
];
