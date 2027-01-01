/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-7-1] (سرگرمی‌ها و وقت آزاد — پایه هشتم).
 * بخش ۱: بیان سرگرمی خود با الگوی I enjoy + Verb-ing.
 * بخش ۲: پرسش برگشتی از مخاطب با الگوی How about you?
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG871EnjoyHobbySentence,
  analyzeG871HowAboutYouQuestion,
  detectBaseOrToVerbAfterEnjoyError,
  detectMissingSpellingRuleInRidingRunningError,
} from "./hobbies-free-time-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkEnjoyHobby(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG871EnjoyHobbySentence(trimmed);
  const enjoyErr = detectBaseOrToVerbAfterEnjoyError(trimmed);
  const spellErr = detectMissingSpellingRuleInRidingRunningError(trimmed);
  return [
    mkCheck(
      "g8-7-1-enjoy-lead",
      "آغاز جملهٔ بیان سرگرمی با عبارت هدف درس (I enjoy ...)",
      a.hasEnjoyLead,
      "جمله به‌درستی با عبارت I enjoy آغاز شده است.",
      "پاسخ سرگرمی خود را با عبارت I enjoy شروع کنید؛ مثلاً I enjoy searching the web.",
    ),
    mkCheck(
      "g8-7-1-enjoy-ing",
      "آوردن شکل فعل -ingدار پس از enjoy (بدون to یا شکل ساده)",
      a.hasValidGerundAfterEnjoy,
      "پس از enjoy شکل -ingدار فعل به‌درستی به کار رفته است.",
      enjoyErr
        ? "پس از enjoy هرگز to یا فعل ساده نیاورید؛ فقط شکل Verb-ing مجاز است (مثلاً searching / reading / playing)."
        : "پس از I enjoy یک فعالیت وقت فراغت با پسوند -ing بنویسید؛ مثلاً I enjoy reading books.",
    ),
    mkCheck(
      "g8-7-1-enjoy-clean",
      "رعایت املای درست -ing (مانند riding / running) و سلامت جمله",
      a.hasNoHobbyErrors,
      "املای فعل‌های -ingدار و ساختار جمله کاملاً استاندارد است.",
      spellErr
        ? "به قواعد املای -ing دقت کنید: ride -> riding (حذف e) و run -> running (دو برابر شدن n)."
        : "بررسی کنید پس از enjoy فقط فعل -ingدار آورده باشید.",
    ),
  ];
}

function checkHowAboutYou(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG871HowAboutYouQuestion(trimmed);
  return [
    mkCheck(
      "g8-7-1-return-pattern",
      "ساخت پرسش برگشتی استاندارد با عبارت How about you?",
      a.hasHowAboutYou,
      "پرسش برگشتی به‌درستی با الگوی How about you? ساخته شده است.",
      "برای برگرداندن سؤال به طرف مقابل بنویسید: How about you? (یا How about you, Samira?).",
    ),
    mkCheck(
      "g8-7-1-return-qmark",
      "پایان‌بندی جملهٔ پرسشی با علامت سؤال (?)",
      a.endsWithQuestionMark,
      "علامت سؤال انگلیسی در پایان پرسش برگشتی رعایت شده است.",
      "علامت سؤال (?) را در پایان پرسش How about you? فراموش نکنید.",
    ),
    mkCheck(
      "g8-7-1-return-clean",
      "سلامت ساختاری پرسش برگشتی و پرهیز از ترکیب‌های غلط",
      a.hasNoReturnQuestionError,
      "ساختار پرسش برگشتی کاملاً صحیح و روان است.",
      "از ساختار کوتاه و دقیق How about you? استفاده کنید.",
    ),
  ];
}

export function checkHobbiesFreeTimeG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-7-1-how-about-you"
      ? checkHowAboutYou(trimmed)
      : checkEnjoyHobby(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
