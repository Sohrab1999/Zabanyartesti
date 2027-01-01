/**
 * تمرین‌های تقویتی (پس از بازآموزی) و انتقالی (تثبیت در بافت تازه) مبحث `[g7-3-1]`.
 * شامل پوشش املای forty (اولویت fourty بر خطای املایی) و تست خط ۳۹ درس ۳.
 */

import type { PracticeItem } from "../types";

export const G7_3_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-3-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct ordinal spelling for 12th (دوازدهم):",
    promptFa: "صورت درست عدد ترتیبی «دوازدهم» (12th) کدام است؟",
    cueHighlight: "در ۱۲م حروف ve در twelve به f تبدیل می‌شود ← twelfth",
    options: ["twelfth", "twelveth", "twelve-th", "twelve"],
    acceptedAnswers: ["twelfth"],
    optionErrorMap: { 1: "g7-3-1-regularized-ordinal", 2: "g7-3-1-regularized-ordinal", 3: "g7-3-1-cardinal-vs-ordinal" },
    correctReasonFa: "برای ساختن عدد ترتیبی ۱۲م، حروف ve در twelve به f تبدیل شده و th می‌گیرد: twelfth.",
    fullSentenceEn: "12th = twelfth",
  },
  {
    id: "g7-3-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Write the ordinal number 21st (بیست‌ویکم) in English words:",
    promptFa: "صورت حروفی «بیست‌ویکم» (21st) را به انگلیسی بنویسید:",
    cueHighlight: "ده‌تایی ساده (twenty) + خط‌تیره + یکان ترتیبی (first)",
    acceptedAnswers: ["twenty-first"],
    itemErrorRules: [
      { errorCode: "g7-3-1-regularized-ordinal", exactWrong: ["twenty-oneth", "twentieth-first", "twentieth-one", "twenty-one-th"], pattern: /^(?:twenty-oneth|twenty-one-th|twentieth-first|twentieth-one)$/i },
      { errorCode: "g7-3-1-and-in-two-digit", exactWrong: ["twenty and first", "twenty first", "twenty and one"], pattern: /^twenty(?:\s+and)?\s+(?:first|one)$/i },
      { errorCode: "g7-3-1-cardinal-vs-ordinal", exactWrong: ["twenty-one"], pattern: /^twenty-one$/i },
    ],
    correctReasonFa: "در ۲۱م ده‌تاییِ ساده (twenty) با خط‌تیره به first متصل می‌شود: twenty-first.",
    fullSentenceEn: "21st = twenty-first",
  },
];

export const G7_3_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-3-1-tr-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Write the cardinal number 40 in English words:",
    promptFa: "عدد اصلی 40 را به حروف انگلیسی بنویسید:",
    cueHighlight: "املای خاص ۴۰: حرف u حذف می‌شود ← forty",
    acceptedAnswers: ["forty"],
    itemErrorRules: [
      { errorCode: "g7-3-1-teen-ty-confusion", exactWrong: ["fourty", "fourteen", "four-ty"], pattern: /^(?:fourty|fourteen|four-ty)$/i },
      { errorCode: "g7-3-1-cardinal-vs-ordinal", exactWrong: ["fortieth", "fourtieth"], pattern: /^fou?rtieth$/i },
    ],
    correctReasonFa: "املای رسمی عدد ۴۰ در انگلیسی بدون حرف u است: forty (نه fourty و نه fourteen).",
    fullSentenceEn: "40 = forty",
  },
  {
    id: "g7-3-1-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Which sentence uses an ordinal number (عدد ترتیبی)?",
    promptFa: "در کدام جمله از عدد ترتیبی (ordinal) استفاده شده است؟ (تست درس ۳)",
    cueHighlight: "عدد ترتیبی برای رتبه یا تاریخ است نه شمارش تعداد",
    options: ["My birthday is on the third of May.", "I have three books.", "She is ten years old.", "Two boys are here."],
    acceptedAnswers: ["My birthday is on the third of May."],
    optionErrorMap: { 1: "g7-3-1-cardinal-vs-ordinal", 2: "g7-3-1-cardinal-vs-ordinal", 3: "g7-3-1-cardinal-vs-ordinal" },
    correctReasonFa: "در جملهٔ اول واژهٔ third (سوم) عدد ترتیبی برای بیان تاریخ است؛ بقیه جمله‌ها دارای اعداد اصلی (three, ten, Two) هستند.",
    fullSentenceEn: "My birthday is on the third of May.",
    reasoningQuestionFa: "چگونه در این جمله عدد ترتیبی را از اعداد اصلی تشخیص دادید؟",
    reasoningChoicesFa: [
      "واژهٔ third پس از the برای بیان روز سوم ماه آمده است و ترتیب را نشان می‌دهد، نه تعداد را",
      "چون third در وسط جمله قرار گرفته است و اعداد اصلی فقط اول جمله می‌آیند",
      "چون نام ماه May آمده است و هر عددی کنار ماه باشد ترتیبی است حتی three",
    ],
  },
];
