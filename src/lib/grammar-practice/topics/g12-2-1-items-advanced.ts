/**
 * ۵ تمرین اصلی پیشرفته (`q6..q10`) برای مبحث [g12-2-1] (`grade-12:g12-2-1`):
 * حذف ضمیر تکراری (۳ تلهٔ هم‌کد برای بازآموزی)، جای‌خالی مفعولی باز (`whom/who/that`)،
 * کاربرد «what» بدون مرجع، خطایابی جامع کنکوری (کاما/حرف اضافه/where) و مرتب‌سازی+استدلال (`two of whom`).
 */

import type { PracticeItem } from "../types";

export const G12_2_1_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-1-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the grammatically accurate combined sentence (without any repeated pronoun):",
    promptFa: "بر اساس نکتهٔ ۵ کتاب (خطوط ۱۲۱۶–۱۲۳۰)، کدام جمله بدون خطای «ضمیر تکراری» به‌درستی ترکیب شده است؟",
    cueHighlight: "پس از which / who / whom هرگز ضمیر تکراری (it / he / him) نمی‌آوریم",
    options: [
      "This is the dress which I bought in Paris last summer.",
      "This is the dress which I bought it in Paris last summer.",
      "Raman is the boy who he plays the guitar well.",
      "The man whom we saw him yesterday was my uncle.",
    ],
    acceptedAnswers: ["This is the dress which I bought in Paris last summer."],
    optionErrorMap: {
      1: "g12-2-1-resumptive-pronoun",
      2: "g12-2-1-resumptive-pronoun",
      3: "g12-2-1-resumptive-pronoun",
    },
    correctReasonFa: "تنها گزینهٔ اول ضمیر مفعولی تکراری را حذف کرده است؛ در سه گزینهٔ دیگر ضمایر تکراریِ it، he و him باعث نادرستی جمله شده‌اند.",
    fullSentenceEn: "This is the dress which I bought in Paris last summer.",
  },
  {
    id: "g12-2-1-q7",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "The man ___ you met at school yesterday is an English teacher.",
    promptFa: "جای خالی مفعولیِ انسان (بدون حرف اضافه و بدون کاما): ضمیر موصولی مناسب را بنویسید (در این بافت باز whom، who و that هر سه مجازند):",
    cueHighlight: "انسان (The man) + فاعل و فعل (you met) ← whom (معیار رسمی) یا who / that",
    acceptedAnswers: ["whom", "who", "that"],
    itemErrorRules: [
      { errorCode: "g12-2-1-who-vs-whose-possession", exactWrong: ["whose", "which", "where", "what"], pattern: /^(?:whose|which|where|what)$/i },
    ],
    correctReasonFa: "در جای‌خالی باز برای مفعول انسان بدون حرف اضافه و کاما، «whom» پاسخ رسمی و «who / that» نیز در گرامر معیار پذیرفته می‌شوند (اما which/whose/where غلط‌اند).",
    fullSentenceEn: "The man whom you met at school yesterday is an English teacher.",
  },
  {
    id: "g12-2-1-q8",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "I can't tell you ___ he wanted me to do.",
    promptFa: "نکتهٔ ۷ کتاب (خط ۱۳۰۸ منبع): پیش از جای خالی هیچ اسم مرجعی نیامده است؛ کدام ضمیر به معنای «آنچه / چیزی که» درست است؟",
    cueHighlight: "نبود اسم مرجع پیش از جای خالی ← what (= the thing which)",
    acceptedAnswers: ["what"],
    itemErrorRules: [
      { errorCode: "g12-2-1-prep-with-who-or-that", exactWrong: ["which", "that", "who", "whom"], pattern: /^(?:which|that|who|whom)$/i },
    ],
    correctReasonFa: "طبق نکتهٔ ۷ (خط ۱۳۰۸ منبع)، چون هیچ اسم مرجعی پیش از جای خالی نیست، برای بیان «آنچه / چیزی که» فقط «what» صحیح است.",
    fullSentenceEn: "I can't tell you what he wanted me to do.",
  },
  {
    id: "g12-2-1-q9",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the sentence that is completely accurate in standard and exam grammar:",
    promptFa: "خطایابی جامع کنکوری: کدام جمله از هر سه تلهٔ «کاما + that»، «حرف اضافه + that» و «where ... in» مصون است؟",
    cueHighlight: "بررسی ۳ تله: پس از کاما هرگز that نیاور | پس از حرف اضافه فقط whom/which | با in انتهایی which بیاور",
    options: [
      "My uncle, who was born in Hong Kong, lived most of his life overseas.",
      "My uncle, that was born in Hong Kong, lived most of his life overseas.",
      "The music to that I listened last night was very relaxing.",
      "This is the city where he was born in.",
    ],
    acceptedAnswers: ["My uncle, who was born in Hong Kong, lived most of his life overseas."],
    optionErrorMap: {
      1: "g12-2-1-that-after-comma",
      2: "g12-2-1-prep-with-who-or-that",
      3: "g12-2-1-where-with-verb-or-prep",
    },
    correctReasonFa: "تنها گزینهٔ اول بی‌نقص است؛ گزینه‌های دیگر به‌ترتیب دچار خطاهای «, that»، «to that» و «where ... in» هستند.",
    fullSentenceEn: "My uncle, who was born in Hong Kong, lived most of his life overseas.",
  },
  {
    id: "g12-2-1-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    promptEn: "Arrange the blocks to build the textbook sentence with 'two of whom':",
    promptFa: "تکه‌ها را مرتب کنید تا جملهٔ رسمی خط ۱۳۲۲ کتاب با ساختار کنکوری «two of whom» ساخته شود:",
    cueHighlight: "She has + three brothers, + two of whom + are in the army.",
    wordBank: ["two of whom", "are in the army.", "She has", "three brothers,"],
    acceptedAnswers: [
      "She has three brothers, two of whom are in the army.",
      "She has three brothers, two of whom are in the army",
    ],
    itemErrorRules: [
      { errorCode: "g12-2-1-prep-with-who-or-that", pattern: /\btwo\s+of\s+(?:who|that|them)\b/i },
    ],
    reasoningQuestionFa: "چرا در این ساختار پس از «two of» حتماً از «whom» استفاده شده است و نه «who / them»؟",
    reasoningChoicesFa: [
      "زیرا مرجع انسان است (brothers) و بلافاصله پس از حرف اضافهٔ «of» برای پیوند دو بند فقط «whom» مجاز است",
      "چون «whom» همیشه قبل از فعل اصلی به کار می‌رود و ربطی به حرف اضافه ندارد",
      "حدسی مرتب کردم و علت انتخاب «of whom» را دقیق نمی‌دانم",
    ],
    correctReasonFa: "خط ۱۳۲۲ منبع: پس از کمیت‌نما و حرف اضافهٔ «of» (مانند two of / most of) برای انسان فقط «whom» و برای اشیا فقط «which» به کار می‌رود.",
    fullSentenceEn: "She has three brothers, two of whom are in the army.",
  },
];
