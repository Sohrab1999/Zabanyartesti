/**
 * ۲ تمرین تقویتی (Reinforcement) پس از بازآموزی و ۲ تمرین انتقالی (Transfer)
 * برای مبحث [l4-g3] قیدهای حالت (`vision-one:l4-g3`).
 */

import type { PracticeItem } from "../types";

export const V1_L4_G3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l4-g3-ref-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Scientists test every new idea ___ (scientific).",
    promptFa: "تمرین تقویتی ۱: قاعدهٔ صفت‌های مختوم به ic (افزودن ally — خط ۴۰۵) را اجرا کنید.",
    cueHighlight: "scientific + ally → scientifically",
    acceptedAnswers: ["scientifically"],
    itemErrorRules: [
      { errorCode: "l4g3-ly-spelling-rule", exactWrong: ["scientificly", "scientificaly"] },
      { errorCode: "l4g3-adj-instead-of-adverb", exactWrong: ["scientific"] },
    ],
    correctReasonFa: "طبق فرمول خط ۴۰۵ کتاب، صفت‌های مختوم به ic با افزودن ally به قید تبدیل می‌شوند: scientifically.",
    fullSentenceEn: "Scientists test every new idea scientifically.",
  },
  {
    id: "v1-l4-g3-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "The food smells ___ and tastes ___!",
    promptFa: "تمرین تقویتی ۲: پس از دو فعل ربطی smells و tastes کدام جفت درست است؟",
    cueHighlight: "فعل ربطی (smells / tastes) + صفت",
    options: ["good / delicious", "well / deliciously", "good / deliciously", "well / delicious"],
    acceptedAnswers: ["good / delicious"],
    optionErrorMap: {
      1: "l4g3-adverb-after-linking-verb",
      2: "l4g3-adverb-after-linking-verb",
      3: "l4g3-adverb-after-linking-verb",
    },
    correctReasonFa: "هر دو فعل smells و tastes ربطی/حسی‌اند و ویژگی غذا را توصیف می‌کنند؛ پس هر دو جای‌خالی صفت می‌گیرند: good / delicious.",
    fullSentenceEn: "The food smells good and tastes delicious!",
  },
];

export const V1_L4_G3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l4-g3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Our new neighbor is very ___. She always speaks ___ to everyone.",
    promptFa: "تمرین انتقالی ۱: تفکیک صفت‌بودن friendly (پس از is) از قید حالت politely (پس از speaks):",
    cueHighlight: "is very + friendly (صفت) | speaks + politely (قید)",
    options: ["friendly / politely", "friendly / polite", "friendlyly / politely", "friend / polite"],
    acceptedAnswers: ["friendly / politely"],
    optionErrorMap: {
      1: "l4g3-adj-instead-of-adverb",
      2: "l4g3-regularized-irregular-adverb",
      3: "l4g3-adj-instead-of-adverb",
    },
    correctReasonFa: "طبق نکتهٔ خط ۴۲۷ کتاب، friendly (اسم + ly) صفت است و پس از is می‌آید، اما برای فعل speaks به قید politely نیاز داریم.",
    fullSentenceEn: "Our new neighbor is very friendly. She always speaks politely to everyone.",
  },
  {
    id: "v1-l4-g3-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which sentence is grammatically correct?",
    promptFa: "تمرین انتقالی ۲: جملهٔ درست را از نظر انتخاب قید بی‌قاعده و جایگاه پس از «فعل + مفعول» بیابید:",
    cueHighlight: "speaks + English + well (بدون شکستن فعل و مفعول)",
    options: ["She speaks English well.", "She speaks well English.", "She speaks English good.", "She speaks English goodly."],
    acceptedAnswers: ["She speaks English well."],
    optionErrorMap: {
      1: "l4g3-adverb-between-verb-and-object",
      2: "l4g3-adj-instead-of-adverb",
      3: "l4g3-regularized-irregular-adverb",
    },
    correctReasonFa: "قید حالت بی‌قاعدهٔ good برابر well است و باید پس از «فعل + مفعول» (speaks English) قرار بگیرد.",
    fullSentenceEn: "She speaks English well.",
  },
];
