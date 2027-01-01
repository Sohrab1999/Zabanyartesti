/**
 * تمرین‌های تقویتی (پس از بازآموزی) و انتقالی (بافت جدید و تست رسمی `L59`) مبحث [g12-3-2].
 */

import type { PracticeItem } from "../types";

export const G12_3_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-3-2-ref-1",
    difficulty: "easy",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Some useful information ________ at the beginning of this book. (can / find)",
    promptFa: "تقویتی ۱ — قفل قالب `[Modal] + [be] + [P.P.]` (برگرفته از تست خط ۵۵ منبع): جای خالی را بدون حذف «be» کامل کنید:",
    cueHighlight: "Modal (can) + be + P.P. (found)",
    acceptedAnswers: ["can be found"],
    itemErrorRules: [
      { errorCode: "g12-3-2-missing-be", exactWrong: ["can found"], pattern: /^can\s+found$/i },
      { errorCode: "g12-3-2-v1-instead-of-pp", exactWrong: ["can be find"], pattern: /^can\s+be\s+find$/i },
    ],
    correctReasonFa: "حضور «be» میان فعل ناقص «can» و شکل سوم «found» دقیقاً رعایت شد: «can be found».",
    fullSentenceEn: "Some useful information can be found at the beginning of this book.",
  },
  {
    id: "g12-3-2-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Plastic bottles ________ into the river. (can / not / throw)",
    promptFa: "تقویتی ۲ — مجهول منفی با «can» (مخفف `can't` یا `cannot` هر دو پذیرفته می‌شوند):",
    cueHighlight: "cannot / can't + be + P.P. (thrown)",
    acceptedAnswers: ["cannot be thrown", "can't be thrown", "can not be thrown"],
    itemErrorRules: [
      { errorCode: "g12-3-2-missing-be", pattern: /^can(?:not|'t|\s+not)\s+thrown$/i },
      { errorCode: "g12-3-2-v1-instead-of-pp", pattern: /^can(?:not|'t|\s+not)\s+be\s+throw$/i },
    ],
    correctReasonFa: "صورت منفی مجهول با «can» می‌شود «cannot be thrown / can't be thrown» (هم «be» و هم شکل سوم «thrown»).",
    fullSentenceEn: "Plastic bottles cannot be thrown into the river.",
  },
];

export const G12_3_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-3-2-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Recently, an experiment________ on bacteria to discover the probable role of harmful bacteria in causing some diseases.",
    promptFa: "انتقالی ۱ — تست رسمی درس ۳ (ص ۱۴۹ کتاب، خط ۵۹): با قید «Recently» و فاعل غیرکنندهٔ «an experiment»، کدام گزینه درست است؟",
    cueHighlight: "an experiment (پذیرنده = مجهول) + Recently ← has been done (سه گزینهٔ دیگر معلوم‌اند)",
    options: ["has done", "can do", "has been done", "may do"],
    acceptedAnswers: ["has been done"],
    optionErrorMap: {
      0: "g12-3-2-active-for-passive",
      1: "g12-3-2-active-for-passive",
      3: "g12-3-2-active-for-passive",
    },
    correctReasonFa:
      "سه گزینهٔ «has done / can do / may do» همگی معلوم‌اند در حالی که آزمایش «انجام شده است»؛ پس مجهول حال کامل با «Recently» یعنی «has been done» پاسخ درست است.",
    fullSentenceEn: "Recently, an experiment has been done on bacteria to discover the probable role of harmful bacteria in causing some diseases.",
  },
  {
    id: "g12-3-2-tr-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "We have to save renewable energy. -> Renewable energy ________ for the future. (have to / save)",
    promptFa: "انتقالی ۲ — مجهول با «have to / has to» (بلوک ۸ منبع + موضوع درس ۳ `Renewable Energy`):",
    cueHighlight: "Renewable energy (مفرد) ← has to + be + P.P. (saved)",
    acceptedAnswers: ["has to be saved"],
    itemErrorRules: [
      { errorCode: "g12-3-2-missing-be", pattern: /^(?:has|have)\s+to\s+saved$/i },
      { errorCode: "g12-3-2-v1-instead-of-pp", pattern: /^(?:has|have)\s+to\s+be\s+save$/i },
    ],
    correctReasonFa: "«Renewable energy» غیرقابل‌شمارش و مفرد است؛ پس «have to» به «has to» تبدیل شده و سپس «be saved» می‌آید.",
    fullSentenceEn: "Renewable energy has to be saved for the future.",
  },
];
