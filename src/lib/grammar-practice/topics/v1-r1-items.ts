/**
 * پرسش‌های تشخیصی آغازین و ۶ تمرین مرحله‌بندی‌شده (۳ سطح × ۳ قالب) برای مبحث r1.
 * شامل تفکیک شفاف مثال‌های منبع جزوه (textbook) از تمرین‌های تکمیلی (supplementary).
 */

import type { DiagnosticItem, PracticeItem } from "../types";

export const V1_R1_DIAGNOSTIC_ITEMS: readonly DiagnosticItem[] = [
  {
    id: "r1-diag-1",
    promptFa: "کدام جفت قید زمان نشانهٔ «حال ساده (عادت و تکرار)» است و کدام نشانهٔ «حال استمراری (اکنون)»؟",
    promptEn: "each day / on Fridays  ↔  right now / at the moment",
    options: [
      "each day و on Fridays ← حال ساده | right now و at the moment ← حال استمراری",
      "each day و on Fridays ← حال استمراری | right now و at the moment ← حال ساده",
      "هر دو گروه فقط برای حال ساده به کار می‌روند",
    ],
    correctIndex: 0,
    explanationFa:
      "each day و روزهای جمع مثل on Fridays نشان‌دهندهٔ تکرار (حال ساده) هستند، اما right now و at the moment لحظهٔ اکنون (حال استمراری) را نشان می‌دهند.",
  },
  {
    id: "r1-diag-2",
    promptFa: "در دو ساختار زیر، کدام گزینه هر دو نکتهٔ «does + فعل ساده» و «جایگاه قید تکرار کنار is» را درست رعایت کرده است؟",
    promptEn: "Does she usually ___ pizza?  /  He ___ tired.",
    options: [
      "eat / is usually",
      "eats / usually is",
      "eat / usually is",
    ],
    correctIndex: 0,
    explanationFa:
      "بعد از Does همیشه شکل سادهٔ فعل (eat) می‌آید و قید تکرار (usually) بعد از فعل to be یعنی is قرار می‌گیرد.",
  },
];

export const V1_R1_MAIN_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-r1-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "He ___ football in the park each day.",
    promptFa: "گزینهٔ درست را بر اساس فاعل و قید زمان جمله انتخاب کنید.",
    cueHighlight: "each day",
    options: ["plays", "is playing", "play", "playing"],
    acceptedAnswers: ["plays"],
    optionErrorMap: {
      1: "r1-tense-confusion",
      2: "r1-missing-third-person-s",
      3: "r1-missing-be-in-continuous",
    },
    transferItemId: "v1-r1-tr-1",
    reasoningQuestionFa: "کدام عبارت در جمله، زمان فعل را مشخص کرد؟",
    reasoningChoicesFa: [
      "قید تکرار each day (عادت روزانه)",
      "مکان in the park",
      "مفعول football",
    ],
    correctReasonFa:
      "قید each day عادت روزانه را نشان می‌دهد (حال ساده) و چون فاعل He سوم شخص مفرد است، فعل plays با s می‌آید.",
    fullSentenceEn: "He plays football in the park each day.",
  },
  {
    id: "v1-r1-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "They ___ dinner right now.",
    promptFa: "با توجه به لحظهٔ اکنون و جمع بودن فاعل، گزینهٔ صحیح را برگزینید.",
    cueHighlight: "right now",
    options: ["are eating", "eat", "eating", "is eating"],
    acceptedAnswers: ["are eating"],
    optionErrorMap: {
      1: "r1-tense-confusion",
      2: "r1-missing-be-in-continuous",
      3: "r1-wrong-be-agreement",
    },
    transferItemId: "v1-r1-tr-2",
    reasoningQuestionFa: "چرا از are eating استفاده کردیم؟",
    reasoningChoicesFa: [
      "وجود right now (هم‌اکنون) + فاعل جمع They",
      "وجود کلمهٔ dinner",
      "چون همهٔ جمله‌های انگلیسی are می‌گیرند",
    ],
    correctReasonFa:
      "قید right now نشان‌دهندهٔ حال استمراری است و برای فاعل جمع They از are + eating استفاده می‌کنیم.",
    fullSentenceEn: "They are eating dinner right now.",
  },
  {
    id: "v1-r1-q3",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "She ___ (not / drink) coffee on Fridays.",
    promptFa: "جای خالی را با شکل منفی مناسب پر کنید (شکل کامل و مخفف هر دو پذیرفته می‌شوند).",
    cueHighlight: "on Fridays",
    acceptedAnswers: ["doesn't drink", "does not drink"],
    itemErrorRules: [
      { errorCode: "r1-double-inflection-with-does", exactWrong: ["doesn't drinks", "does not drinks"] },
      { errorCode: "r1-missing-third-person-s", exactWrong: ["don't drink", "do not drink", "not drinks", "not drink"] },
      { errorCode: "r1-tense-confusion", exactWrong: ["isn't drinking", "is not drinking", "aren't drinking"] },
    ],
    transferItemId: "v1-r1-tr-3",
    reasoningQuestionFa: "کدام نشانه باعث شد از doesn't drink (حال سادهٔ منفی) استفاده کنید؟",
    reasoningChoicesFa: [
      "on Fridays (عادت هفتگی) + فاعل She",
      "کلمهٔ coffee",
      "منفی بودن جمله همیشه حال استمراری است",
    ],
    correctReasonFa:
      "on Fridays بیانگر عادت هفتگی است؛ برای منفی کردن حال ساده با She از doesn't + شکل سادهٔ فعل (drink) استفاده می‌کنیم.",
    fullSentenceEn: "She doesn't drink coffee on Fridays.",
  },
  {
    id: "v1-r1-q4",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Look! The bus ___ (come) at the moment.",
    promptFa: "فعل داخل پرانتز را در زمان درست صرف کنید.",
    cueHighlight: "Look! / at the moment",
    acceptedAnswers: ["is coming", "'s coming"],
    itemErrorRules: [
      { errorCode: "r1-tense-confusion", exactWrong: ["comes", "come"] },
      { errorCode: "r1-missing-be-in-continuous", exactWrong: ["coming"] },
      { errorCode: "r1-wrong-be-agreement", exactWrong: ["are coming", "am coming"] },
    ],
    transferItemId: "v1-r1-tr-2",
    correctReasonFa:
      "نشانه‌های Look! و at the moment لحظهٔ اکنون را نشان می‌دهند و برای فاعل مفرد The bus از is coming استفاده می‌شود.",
    fullSentenceEn: "Look! The bus is coming at the moment.",
  },
  {
    id: "v1-r1-q5",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Please be quiet! We ___ (work + در حال حاضر).",
    promptFa: "فعل work را به حال استمراری ببرید و عبارت «در حال حاضر» (at present یا at the present) را کنار آن بنویسید.",
    cueHighlight: "at present / at the present",
    acceptedAnswers: [
      "are working at present",
      "are working at the present",
      "'re working at present",
      "'re working at the present",
    ],
    itemErrorRules: [
      { errorCode: "r1-tense-confusion", pattern: /\b(?:work|works)\b/i },
      { errorCode: "r1-missing-be-in-continuous", pattern: /^\s*working\b/i },
      { errorCode: "r1-wrong-be-agreement", pattern: /^\s*(?:is|am)\s+working\b/i },
    ],
    transferItemId: "v1-r1-tr-2",
    correctReasonFa:
      "با فاعل We از are working استفاده می‌کنیم و هر دو صورت at present و at the present (صورت کتاب) معتبر هستند.",
    fullSentenceEn: "Please be quiet! We are working at present.",
  },
  {
    id: "v1-r1-q6",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    promptEn: "واژه‌ها را به ترتیب صحیح بچینید تا جملهٔ پرسشی بسازید:",
    promptFa: "به جایگاه Does، قید تکرار usually و شکل سادهٔ فعل eat دقت کنید.",
    cueHighlight: "Does + subject + usually + V1",
    wordBank: ["Does", "she", "usually", "eat", "pizza", "for lunch", "?"],
    acceptedAnswers: [
      "Does she usually eat pizza for lunch?",
      "Does she usually eat pizza for lunch",
    ],
    itemErrorRules: [
      {
        errorCode: "r1-freq-adverb-order",
        exactWrong: [
          "Does usually she eat pizza for lunch?",
          "Does she eat usually pizza for lunch?",
        ],
        pattern: /\b(?:does\s+usually|eat\s+usually)\b/i,
      },
      { errorCode: "r1-double-inflection-with-does", pattern: /\beats\b/i },
      { errorCode: "r1-tense-confusion", pattern: /\beating\b/i },
    ],
    transferItemId: "v1-r1-tr-3",
    correctReasonFa:
      "در سؤال حال ساده با she، ابتدا Does و فاعل می‌آید، سپس قید تکرار usually و پس از آن شکل سادهٔ فعل eat قرار می‌گیرد.",
    fullSentenceEn: "Does she usually eat pizza for lunch?",
  },
];
