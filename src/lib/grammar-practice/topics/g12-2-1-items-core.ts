/**
 * ۵ تمرین اصلی نخست (`q1..q5`) برای مبحث [g12-2-1] (`grade-12:g12-2-1`):
 * شامل ۳ تست عینی و رسمی درس ۲ (`QUESTIONS_LESSON_2` خطوط ۵۰، ۴۸، ۴۶)،
 * تست رسمی امتحان نهایی خرداد ۱۴۰۱ (`QUESTIONS_COMPREHENSIVE` خط ۲۹) و تمرین مالکیت `whose` (خط ۱۱۹۵ منبع).
 */

import type { PracticeItem } from "../types";

export const G12_2_1_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-1-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "That young man ________ saved our brother's life on that car accident is very brave.",
    promptFa: "تست رسمی درس ۲ پایه دوازدهم (خط ۵۰): مرجع انسان (young man) + فعل مستقیم (saved)؛ کدام ضمیر فاعلی درست است؟",
    cueHighlight: "انسان (young man) + فعل مستقیم (saved) ← ضمیر موصولی فاعلی «who»",
    options: ["which", "whose", "who", "whom"],
    acceptedAnswers: ["who"],
    optionErrorMap: {
      0: "g12-2-1-who-vs-whose-possession",
      1: "g12-2-1-who-vs-whose-possession",
      3: "g12-2-1-resumptive-pronoun",
    },
    correctReasonFa: "تست رسمی خط ۵۰ درس ۲: مرجع انسان (That young man) است و بلافاصله بعد از جای خالی فعل (saved) آمده؛ پس ضمیر فاعلی «who» درست است.",
    fullSentenceEn: "That young man who saved our brother's life on that car accident is very brave.",
  },
  {
    id: "g12-2-1-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Those are the boxes ________ were sent to us last month.",
    promptFa: "تست رسمی درس ۲ پایه دوازدهم (خط ۴۸): مرجع غیرانسان (the boxes)؛ کدام ضمیر موصولی مناسب است؟",
    cueHighlight: "غیرانسان (the boxes) + فعل (were sent) ← which",
    options: ["which", "who", "whose", "whom"],
    acceptedAnswers: ["which"],
    optionErrorMap: {
      1: "g12-2-1-who-vs-whose-possession",
      2: "g12-2-1-who-vs-whose-possession",
      3: "g12-2-1-who-vs-whose-possession",
    },
    correctReasonFa: "تست رسمی خط ۴۸ درس ۲: مرجع غیرانسان (boxes) است و پس از جای خالی فعل مجهول (were sent) آمده؛ بنابراین «which» صحیح است.",
    fullSentenceEn: "Those are the boxes which were sent to us last month.",
  },
  {
    id: "g12-2-1-q3",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "The woman ________ my sister met in the hospital is a nurse.",
    promptFa: "تست رسمی امتحان نهایی خرداد ۱۴۰۱ (خط ۲۹ جامع): مرجع انسان (The woman) + فاعل و فعل (my sister met)؛ کدام گزینه درست است؟",
    cueHighlight: "انسان (The woman) + فاعل و فعل (my sister met) ← نقش مفعولی «whom»",
    options: ["which", "whom", "whose", "where"],
    acceptedAnswers: ["whom"],
    optionErrorMap: {
      0: "g12-2-1-who-vs-whose-possession",
      2: "g12-2-1-who-vs-whose-possession",
      3: "g12-2-1-where-with-verb-or-prep",
    },
    correctReasonFa: "تست رسمی امتحان نهایی خرداد ۱۴۰۱: مرجع انسان (The woman) مفعولِ فعل «met» است (زیرا فاعلِ my sister پس از جای خالی آمده)؛ پس «whom» درست است.",
    fullSentenceEn: "The woman whom my sister met in the hospital is a nurse.",
  },
  {
    id: "g12-2-1-q4",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "The man ___ house is very big is my uncle.",
    promptFa: "مثال رسمی خط ۱۱۹۵ کتاب: میان «The man» و «house» رابطهٔ مالکیت وجود دارد؛ ضمیر موصولی دقیق را بنویسید:",
    cueHighlight: "اسم مالک (The man) + ___ + اسمِ متعلق (house) ← whose",
    acceptedAnswers: ["whose"],
    itemErrorRules: [
      { errorCode: "g12-2-1-who-vs-whose-possession", exactWrong: ["who", "whom", "which", "that"], pattern: /^(?:who|whom|which|that)$/i },
    ],
    correctReasonFa: "طبق خط ۱۱۹۵ منبع، برای نشان دادن مالکیت میان دو اسم («مردی که خانه‌اش بسیار بزرگ است») فقط از «whose» استفاده می‌کنیم.",
    fullSentenceEn: "The man whose house is very big is my uncle.",
  },
  {
    id: "g12-2-1-q5",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "An actor with ________ Asghar Farhadi had previously worked contacted him about the role.",
    promptFa: "تست رسمی درس ۲ پایه دوازدهم (خط ۴۶): بلافاصله پس از حرف اضافهٔ «with» برای مرجع انسان کدام ضمیر مجاز است؟",
    cueHighlight: "حرف اضافهٔ چسبیده (with) + مرجع انسان (An actor) ← فقط whom (who و that ممنوع)",
    options: ["whom", "who", "which", "that"],
    acceptedAnswers: ["whom"],
    optionErrorMap: {
      1: "g12-2-1-prep-with-who-or-that",
      2: "g12-2-1-prep-with-who-or-that",
      3: "g12-2-1-prep-with-who-or-that",
    },
    correctReasonFa: "تست رسمی خط ۴۶ درس ۲: بلافاصله پس از حرف اضافه (with) هرگز «who» و «that» به کار نمی‌روند و برای مرجع انسان فقط «whom» درست است.",
    fullSentenceEn: "An actor with whom Asghar Farhadi had previously worked contacted him about the role.",
  },
];
