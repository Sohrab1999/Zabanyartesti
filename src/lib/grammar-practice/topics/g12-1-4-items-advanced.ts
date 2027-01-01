/**
 * ۵ تمرین اصلی پیشرفته (`q6..q10`) برای مبحث [g12-1-4] (`grade-12:g12-1-4`):
 * وارونگی پس از `, nor` (با ۳ تلهٔ هم‌کد برای بازآموزی)، ربطی جفتی `neither...nor`،
 * وارونگی زمان گذشتهٔ `nor did`، خطایابی نگارشی (`although+but` / `comma-after-fanboys` / جفتی) و مرتب‌سازی+استدلال.
 */

import type { PracticeItem } from "../types";

export const G12_1_4_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-4-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "He doesn't eat cake, ________.",
    promptFa: "مثال خط ۹۹۷ منبع: کدام ادامه، قاعدهٔ وارونگی اجباری پس از «, nor» را دقیق رعایت کرده است؟",
    cueHighlight: "بند اول منفی + , nor + فعل کمکیِ مثبت (does) + فاعل (he) + فعل ساده (eat)",
    options: [
      "nor does he eat biscuits",
      "nor he eats biscuits",
      "nor he does eat biscuits",
      "nor eats he biscuits",
    ],
    acceptedAnswers: ["nor does he eat biscuits"],
    optionErrorMap: {
      1: "g12-1-4-nor-no-inversion",
      2: "g12-1-4-nor-no-inversion",
      3: "g12-1-4-nor-no-inversion",
    },
    correctReasonFa: "خط ۹۹۷ منبع: پس از «, nor» ترتیب جمله باید وارونه شود؛ یعنی فعل کمکیِ هم‌زمان (does) پیش از فاعل (he) می‌آید و فعل اصلی ساده می‌ماند.",
    fullSentenceEn: "He doesn't eat cake, nor does he eat biscuits.",
  },
  {
    id: "g12-1-4-q7",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "I want neither the cheesecake ___ the hot chocolate.",
    promptFa: "مثال رسمی خط ۱۰۴۳ کتاب: جفت ربطی «neither ... ___» را با واژهٔ هماهنگ کامل کنید:",
    cueHighlight: "زوج استاندارد neither همیشه «nor» است (نه or یا and)",
    acceptedAnswers: ["nor"],
    itemErrorRules: [
      { errorCode: "g12-1-4-correlative-mismatch", exactWrong: ["or", "and", "but"], pattern: /^(?:or|and|but)$/i },
    ],
    correctReasonFa: "طبق خطوط ۱۰۳۴ و ۱۰۴۳ منبع، حرف ربط جفتی منفی «neither ... nor» است و استفاده از or یا and نادرست است.",
    fullSentenceEn: "I want neither the cheesecake nor the hot chocolate.",
  },
  {
    id: "g12-1-4-q8",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "They didn't call us, nor ___ they send a message.",
    promptFa: "فعل کمکی مناسب برای تکمیل ساختار وارونهٔ «, nor» در زمان گذشتهٔ ساده را بنویسید:",
    cueHighlight: "بند اول گذشتهٔ ساده (didn't call) ← فعل کمکی مثبتِ گذشته پیش از they ← did",
    acceptedAnswers: ["did"],
    itemErrorRules: [
      { errorCode: "g12-1-4-nor-no-inversion", exactWrong: ["do", "does", "didn't", "didn't they", "sent"], pattern: /^(?:do|does|didn't|sent)$/i },
    ],
    correctReasonFa: "بند نخست در زمان گذشتهٔ ساده (didn't call) است؛ بنابراین پس از «, nor» فعل کمکیِ مثبتِ گذشته یعنی «did» پیش از فاعل they می‌آید.",
    fullSentenceEn: "They didn't call us, nor did they send a message.",
  },
  {
    id: "g12-1-4-q9",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the sentence that is grammatically and punctuationally accurate:",
    promptFa: "کدام جمله از نظر نگارش، نقطه‌گذاری FANBOYS، ربطی‌های جفتی و قاعدهٔ «although» کاملاً درست است؟",
    cueHighlight: "بررسی ۳ تلهٔ کلاسیک: تداخل although+but | کاما بعد از so | جفت غلط neither...or",
    options: [
      "Although it was raining heavily, we went to the stadium.",
      "Although it was raining heavily, but we went to the stadium.",
      "He was very hungry so, he ate all the food.",
      "I want neither the cheesecake or the hot chocolate.",
    ],
    acceptedAnswers: ["Although it was raining heavily, we went to the stadium."],
    optionErrorMap: {
      1: "g12-1-4-although-with-but",
      2: "g12-1-4-comma-after-fanboys",
      3: "g12-1-4-correlative-mismatch",
    },
    correctReasonFa: "تنها گزینهٔ اول بدون خطاست؛ گزینه‌های دیگر به‌ترتیب دچار تداخل فارسی «although + but»، کاما پس از «so,» و جفت ناهماهنگ «neither ... or» هستند.",
    fullSentenceEn: "Although it was raining heavily, we went to the stadium.",
  },
  {
    id: "g12-1-4-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    promptEn: "Arrange the blocks to build the textbook compound sentence with ', nor + inversion':",
    promptFa: "تکه‌ها را مرتب کنید تا جملهٔ رسمی خط ۱۰۰۲ کتاب با ساختار وارونهٔ «, nor is it» ساخته شود:",
    cueHighlight: "Switzerland isn't + in the European Union, + nor is it + a member + of NATO.",
    wordBank: ["nor is it", "of NATO.", "Switzerland isn't", "a member", "in the European Union,"],
    acceptedAnswers: [
      "Switzerland isn't in the European Union, nor is it a member of NATO.",
      "Switzerland isn't in the European Union, nor is it a member of NATO",
    ],
    itemErrorRules: [
      { errorCode: "g12-1-4-nor-no-inversion", pattern: /\bnor\s+it\s+is\b/i },
    ],
    reasoningQuestionFa: "چرا در این جمله ترتیب «nor is it» را انتخاب کردی و از چه رابطه‌ای استفاده شد؟",
    reasoningChoicesFa: [
      "بند اول منفی است و پس از «, nor» فعل کمکی to be (is) باید پیش از فاعل (it) وارونه شود",
      "چون هر دو جمله مثبت بودند، ترتیب معمولی فاعل و فعل را حفظ کردم",
      "حدسی مرتب کردم و از قاعدهٔ وارونگی «nor» مطمئن نیستم",
    ],
    correctReasonFa: "خط ۱۰۰۲ منبع: بند نخست منفی (isn't) است و در بند دوم پس از «, nor» فعل «is» پیش از فاعل «it» قرار گرفته است.",
    fullSentenceEn: "Switzerland isn't in the European Union, nor is it a member of NATO.",
  },
];
