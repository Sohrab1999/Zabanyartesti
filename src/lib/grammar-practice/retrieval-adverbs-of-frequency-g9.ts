/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-4-2] (قیدهای تکرار و جایگاه آن‌ها — پایه نهم).
 * بخش ۱: جمله با فعل اصلی (قید پیش از فعل اصلی) و جمله با to be (قید پس از to be).
 * بخش ۲: جمله با فعل کمکی/مدال (بین کمکی و اصلی) و یک جملهٔ سؤالی (قید پس از فاعل).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG942AuxAndQuestion,
  analyzeG942SimpleAndToBe,
  detectAdverbAfterMainVerbError,
  detectAdverbBeforeModalOrAuxError,
  detectAdverbBeforeToBeError,
  detectDoubleNegativeWithNeverError,
} from "./adverbs-of-frequency-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG942Error(text: string): string | undefined {
  if (detectAdverbBeforeToBeError(text)) {
    return "قید تکرار باید پس از فعل to be (am/is/are/was/were) قرار بگیرد؛ مثلاً He is always ill.";
  }
  if (detectAdverbAfterMainVerbError(text)) {
    return "قید تکرار باید پیش از فعل اصلی قرار بگیرد؛ مثلاً I always watch TV.";
  }
  if (detectAdverbBeforeModalOrAuxError(text)) {
    return "وقتی فعل کمکی (can, will, have, must...) داریم، قید تکرار بین کمکی و فعل اصلی قرار می‌گیرد؛ مثلاً He can never learn English.";
  }
  if (detectDoubleNegativeWithNeverError(text)) {
    return "کلمهٔ never خودش منفی است؛ پس doesn't/can't/not را کنار never نیاورید (She never listens / He can never learn).";
  }
  return undefined;
}

function checkSimpleAndToBe(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG942SimpleAndToBe(trimmed);
  const specificErr = diagnoseG942Error(trimmed);
  return [
    mkCheck(
      "g9-4-2-before-main",
      "قرار دادن قید تکرار پیش از فعل اصلی (قانون ۱)",
      a.hasBeforeMainVerb,
      "قید تکرار پیش از فعل اصلی به‌درستی نشسته است.",
      "جمله‌ای با فعل اصلی بنویسید که قید تکرار پیش از آن باشد؛ مثلاً I always watch TV.",
    ),
    mkCheck(
      "g9-4-2-after-be",
      "قرار دادن قید تکرار پس از فعل to be (قانون ۲)",
      a.hasAfterToBe,
      "قید تکرار پس از فعل to be کاملاً دقیق است.",
      "جمله‌ای با am/is/are/was/were بنویسید که قید تکرار پس از آن بیاید؛ مثلاً He is always ill.",
    ),
    mkCheck(
      "g9-4-2-r12-clean",
      "پرهیز از جابه‌جایی جایگاه قید یا نفی مضاعف با never",
      a.hasNoErrors,
      "هیچ خطایی در جایگاه قید تکرار قوانین ۱ و ۲ دیده نشد.",
      specificErr ?? "مطمئن شوید قید تکرار پیش از فعل اصلی و پس از to be قرار دارد.",
    ),
  ];
}

function checkAuxAndQuestion(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG942AuxAndQuestion(trimmed);
  const specificErr = diagnoseG942Error(trimmed);
  return [
    mkCheck(
      "g9-4-2-mid-aux",
      "قرار دادن قید تکرار بین فعل کمکی/مدال و فعل اصلی (قانون ۳)",
      a.hasBetweenAuxAndMain,
      "جایگاه قید تکرار میان فعل کمکی و فعل اصلی کاملاً درست است.",
      "جمله‌ای با can/will/have بنویسید که قید تکرار میان کمکی و فعل اصلی باشد؛ مثلاً She will always remember you.",
    ),
    mkCheck(
      "g9-4-2-question-subj",
      "قرار دادن قید تکرار پس از فاعل در جملهٔ سؤالی (قانون ۴)",
      a.hasQuestionAfterSubject,
      "جایگاه قید تکرار پس از فاعل در سؤال کاملاً دقیق است.",
      "یک سؤال بنویسید که قید تکرار پس از فاعل بیاید؛ مثلاً Are you often late? یا Why do you always get up early?",
    ),
    mkCheck(
      "g9-4-2-r34-clean",
      "پرهیز از آوردن قید پیش از کمکی یا نفی مضاعف با never",
      a.hasNoErrors,
      "جمله‌های قوانین ۳ و ۴ کاملاً سالم و بدون خطا هستند.",
      specificErr ?? "مطمئن شوید در سؤال قید بعد از فاعل است و با never از not/n't استفاده نکرده‌اید.",
    ),
  ];
}

export function checkAdverbsOfFrequencyG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-4-2-aux-question"
      ? checkAuxAndQuestion(trimmed)
      : checkSimpleAndToBe(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
