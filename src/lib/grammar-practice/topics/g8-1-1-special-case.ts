/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-1-1] (صفحات ۱۵ تا ۱۷ کتاب):
 * تقابل کلیدی کشور با from در برابر ملیت بدون from + شکل‌های خاص ملیت (France/French, Spain/Spanish, England/British-English) و نبود مخفف برای am not.
 */

import type { SpecialCaseModule } from "../types";

export const G8_1_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-1-1-sc-country-from-vs-nationality",
  titleFa: "مورد ویژه: تقابل from + کشور در برابر ملیت بدون from و شکل‌های ویژهٔ ملیت",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۱، صفحات ۱۶ و ۱۷: بیان کشور و ملیت و پاسخ‌های منفی)",
  generalRuleFa:
    "برای معرفی زادگاه با نام کشور، از فعل to be به همراه from پیش از نام کشور استفاده می‌کنیم: I am from Iran. / She is from Spain.",
  specialConditionFa:
    "شرط ویژهٔ منبع: (۱) هنگام استفاده از صفت ملیت، حرف اضافهٔ from کاملاً حذف می‌شود (She is Spanish، نه She is from Spanish)؛ (۲) ملیت کشورهایی مانند France ← French، England ← English/British و China ← Chinese تغییر شکلی خاص دارند؛ (۳) در جملات منفی am not مخفف تک‌کلمه‌ای ندارد و به شکل I'm not به کار می‌رود.",
  generalLabelFa: "ساختار با نام کشور (نیازمند from):",
  specialLabelFa: "ساختار با صفت ملیت (بدون from و با شکل خاص):",
  comparisons: [
    {
      generalEn: "You are from Brazil.",
      specialEn: "You are Brazilian.",
      noteFa: "طبق مقایسهٔ صریح صفحهٔ ۱۷ کتاب: با کشور Brazil حتماً from می‌آید، اما با ملیت Brazilian کلمهٔ from حذف می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "She is from France. / He isn't from England.",
      specialEn: "She is French. / I'm not from China.",
      noteFa: "صفت ملیت France برابر French و صفت ملیت England برابر English (یا British) است؛ همچنین am not شکل مخفف ندارد و به صورت I'm not نوشته می‌شود.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g8-1-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Which sentence correctly uses a nationality without 'from'?",
    promptFa: "کدام جمله از نظر قانون «کشور با from، ملیت بدون from» (صفحهٔ ۱۷) کاملاً درست است؟",
    cueHighlight: "ملیت بدون from می‌آید و نام کشور با from",
    options: [
      "She is Spanish.",
      "She is from Spanish.",
      "She is Spain.",
      "She isn't from Spanish.",
    ],
    acceptedAnswers: ["She is Spanish."],
    optionErrorMap: {
      1: "g8-1-1-from-with-nationality",
      2: "g8-1-1-missing-from-before-country",
      3: "g8-1-1-from-with-nationality",
    },
    correctReasonFa: "در جملهٔ She is Spanish. چون Spanish صفت ملیت است، بدون from و با حرف بزرگ نوشته شده است.",
    fullSentenceEn: "She is Spanish.",
  },
  focusedHintFa:
    "قانون دوگانهٔ صفحهٔ ۱۷ را به خاطر بسپارید: برای کشور از from استفاده کنید (from Spain)، اما برای ملیت هرگز from نیاورید (Spanish).",
  consolidationItems: [
    {
      id: "g8-1-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      caseSensitive: true,
      promptEn: "She is from France. She is ___.",
      promptFa: "با توجه به جملهٔ She is from France. صفت ملیت درست را با حرف بزرگ در جای‌خالی بنویسید:",
      cueHighlight: "نکتهٔ تبدیل ویژه: کشور France ← صفت ملیت French (بدون from)",
      acceptedAnswers: ["French"],
      itemErrorRules: [
        { errorCode: "g8-1-1-from-with-nationality", pattern: /\bfrom\b/i },
        { errorCode: "g8-1-1-country-nationality-form-swap", exactWrong: ["France", "Franceish", "Francese", "Franch"], pattern: /^(?:france|franceish|francese|franch)$/i },
        { errorCode: "g8-1-1-to-be-or-capital-error", exactWrong: ["french"], pattern: /^french$/ },
      ],
      correctReasonFa: "صفت ملیت کشور France برابر French است و بدون from با حرف بزرگ نوشته می‌شود.",
      fullSentenceEn: "She is French.",
    },
    {
      id: "g8-1-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "textbook",
      caseSensitive: true,
      promptEn: "They are Chinese. They are ___ China.",
      promptFa: "با توجه به صفت ملیت Chinese، کلمهٔ جاافتاده پیش از نام کشور China را بنویسید:",
      cueHighlight: "هنگام آوردن نام کشور (China) پس از فعل to be، چه حرف اضافه‌ای لازم است؟",
      acceptedAnswers: ["from"],
      itemErrorRules: [
        { errorCode: "g8-1-1-country-nationality-form-swap", exactWrong: ["Chinese", "china"], pattern: /^chinese$/i },
      ],
      correctReasonFa: "پیش از نام کشور China باید حرف اضافهٔ from قرار گیرد: They are from China.",
      fullSentenceEn: "They are from China.",
    },
    {
      id: "g8-1-1-sc1-c3",
      difficulty: "hard",
      format: "mcq",
      origin: "textbook",
      promptEn: "Choose the correct negative sentence with 'I' (page 16):",
      promptFa: "مطابق نکتهٔ جملات منفی صفحهٔ ۱۶ کتاب، کدام جمله برای ضمیر I درست است؟",
      cueHighlight: "تذکر صفحهٔ ۱۶: am not مخفف ندارد؛ می‌توانیم بنویسیم I'm not from ...",
      options: [
        "I'm not from China.",
        "I amn't from China.",
        "I isn't from China.",
        "I'm not from Chinese.",
      ],
      acceptedAnswers: ["I'm not from China."],
      optionErrorMap: {
        1: "g8-1-1-to-be-or-capital-error",
        2: "g8-1-1-to-be-or-capital-error",
        3: "g8-1-1-from-with-nationality",
      },
      correctReasonFa: "برای منفی کردن I am فقط I am not یا شکل کوتاه I'm not به کار می‌رود و am not مخفف تک‌کلمه‌ای ندارد.",
      fullSentenceEn: "I'm not from China.",
    },
  ],
};
