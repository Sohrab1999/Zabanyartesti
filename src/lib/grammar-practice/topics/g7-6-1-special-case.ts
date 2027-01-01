/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-6-1]` (صفحه ۸۹ جزوه، خطوط ۶۹۲–۶۹۳):
 * دو الگوی متفاوت سؤالی‌سازی با Where: جمله‌های دارای to be در برابر جمله‌های دارای فعل اصلی با do/does.
 */

import type { SpecialCaseModule } from "../types";

export const G7_6_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-6-1-sc-where-to-be-vs-do-does",
  titleFa: "مورد ویژه: دو الگوی سؤالی‌سازی با Where (با to be در برابر فعل اصلی با do/does)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۶، صفحه ۸۹: مثال‌های Where) + نکتهٔ تکمیلی does",
  generalRuleFa:
    "در هر جمله‌ای که با Where سؤالی می‌شود، ابتدا عبارت مکان پاسخ (مانند in Karaj یا in Tehran) به‌طور کامل از جمله حذف می‌شود و سپس فعل کمکی دقیقاً پیش از فاعل قرار می‌گیرد.",
  specialConditionFa:
    "اگر جمله فعل to be (am/is/are) داشته باشد، خودش به قبل از فاعل می‌آید (Where is Samira?). اما اگر فعل اصلی غیر از to be داشته باشد (مانند live)، باید فعل کمکی do یا does پیش از فاعل اضافه کنیم و فعل اصلی را ساده بیاوریم (Where do they live? / نکتهٔ تکمیلی: Where does Mina live?).",
  generalLabelFa: "جمله با فعل to be (جابه‌جایی خود is/are):",
  specialLabelFa: "جمله با فعل اصلی (افزودن do/does + فعل ساده):",
  comparisons: [
    {
      generalEn: "Samira is in Karaj. -> Where is Samira?",
      specialEn: "They live in Tehran. -> Where do they live?",
      noteFa: "در مثال اول فعل is داریم پس جابه‌جا می‌شود؛ در مثال دوم فعل اصلی live داریم پس فعل کمکی do اضافه می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "The books are on the desk. -> Where are the books?",
      specialEn: "Mina lives in Yazd. -> Where does Mina live?",
      noteFa: "نکتهٔ تکمیلی: برای سوم شخص مفرد با فعل اصلی از does استفاده می‌کنیم و s فعل lives حذف می‌شود (live).",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-6-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Make Where-questions for: (1) Reza is in the park.  (2) They live in Rasht.",
    promptFa: "کدام جفت سؤال با Where برای دو جملهٔ بالا کاملاً درست است؟",
    cueHighlight: "جملهٔ ۱ فعل is دارد و جملهٔ ۲ فعل اصلی live (نیازمند do)؛ مکان هر دو حذف می‌شود",
    options: [
      "Where is Reza? / Where do they live?",
      "Where is Reza in the park? / Where do they live in Rasht?",
      "Where is Reza? / Where they live?",
      "Where Reza is? / Where they do live?",
    ],
    acceptedAnswers: ["Where is Reza? / Where do they live?"],
    optionErrorMap: {
      1: "g7-6-1-keeping-place-in-question",
      2: "g7-6-1-missing-do-does",
      3: "g7-6-1-wrong-word-order",
    },
    correctReasonFa:
      "در جملهٔ اول فعل is به قبل از Reza می‌آید و in the park حذف می‌شود؛ در جملهٔ دوم فعل کمکی do پیش از they می‌آید و in Rasht حذف می‌شود.",
    fullSentenceEn: "Where is Reza? / Where do they live?",
  },
  focusedHintFa:
    "در جملهٔ اول فعل is داریم پس خودش جابه‌جا می‌شود (Where is Reza?). در جملهٔ دوم فعل اصلی live داریم پس حتماً به فعل کمکی do نیاز است (Where do they live?) و عبارت مکان هر دو جمله (in the park و in Rasht) باید حذف شود.",
  consolidationItems: [
    {
      id: "g7-6-1-sc1-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Mina lives in Yazd. -> ___",
      promptFa: "نکتهٔ تکمیلی: جملهٔ بالا را با Where و فعل کمکی does (بدون ذکر مکان) سؤالی کنید:",
      cueHighlight: "حذف in Yazd + افزودن does پیش از Mina + شکل سادهٔ live",
      acceptedAnswers: ["Where does Mina live?", "Where does Mina live"],
      itemErrorRules: [
        {
          errorCode: "g7-6-1-keeping-place-in-question",
          exactWrong: ["Where does Mina live in Yazd?", "Where does Mina live in Yazd"],
          pattern: /\bin\s+yazd\b/i,
        },
        {
          errorCode: "g7-6-1-missing-do-does",
          exactWrong: ["Where Mina lives?", "Where Mina lives", "Where does Mina lives?", "Where do Mina live?", "Where is Mina live?"],
          pattern: /^where\s+(?:mina\s+lives?|does\s+mina\s+lives|do\s+mina\s+live|is\s+mina\s+live)\??$/i,
        },
        {
          errorCode: "g7-6-1-wrong-word-order",
          exactWrong: ["Where Mina does live?"],
          pattern: /^where\s+mina\s+does\b/i,
        },
      ],
      correctReasonFa: "نکتهٔ تکمیلی: با حذف in Yazd و افزودن does پیش از Mina، پسوند s فعل lives حذف می‌شود: Where does Mina live?",
      fullSentenceEn: "Where does Mina live?",
    },
    {
      id: "g7-6-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "The books are on the desk. -> ___",
      promptFa: "جملهٔ بالا را با Where (بدون ذکر مکان) سؤالی کنید:",
      cueHighlight: "حذف on the desk + جابه‌جایی فعل are پیش از the books",
      acceptedAnswers: ["Where are the books?", "Where are the books"],
      itemErrorRules: [
        {
          errorCode: "g7-6-1-keeping-place-in-question",
          exactWrong: ["Where are the books on the desk?", "Where are the books on the desk"],
          pattern: /\bon\s+the\s+desk\b/i,
        },
        {
          errorCode: "g7-6-1-wrong-word-order",
          exactWrong: ["Where the books are?", "Where the books are"],
          pattern: /^where\s+the\s+books\s+are\??$/i,
        },
      ],
      correctReasonFa: "در جملهٔ دارای فعل are، عبارت مکان on the desk حذف می‌شود و are قبل از the books می‌آید: Where are the books?",
      fullSentenceEn: "Where are the books?",
    },
  ],
};
