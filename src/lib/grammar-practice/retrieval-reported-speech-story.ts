/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [story-g-2]
 * (نقل‌قول مستقیم و غیرمستقیم در دیالوگ‌های داستانی — hill-*).
 * بخش ۱: جملهٔ خبریِ گزارش‌شده (پذیرش هم با that و هم بدون that) با عقب‌بردن زمان و تغییر ضمیر.
 * بخش ۲: نقل‌قول پرسشی (wh-word یا if/whether) با ترتیب خبری (Subject + Verb) و بدون علامت سؤال.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeStoryReportedQuestion,
  analyzeStoryReportedStatement,
  detectStoryNoBackshiftError,
  detectStoryPresentReportingBackshiftError,
  detectStoryPronounNotShiftedError,
  detectStoryQuestionOrderKeptError,
} from "./reported-speech-story";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseStoryG2Error(text: string): string | undefined {
  if (detectStoryQuestionOrderKeptError(text)) {
    return "در نقل‌قول سؤالی ترتیب باید خبری (Subject + Verb) باشد و do/does/did حذف شود؛ مثلاً She asked him where he had bought the ticket.";
  }
  if (detectStoryPronounNotShiftedError(text)) {
    return "وقتی گوینده he/she است، ضمایر I و my باید به he/she و his/her تبدیل شوند؛ مثلاً He said that he was looking for his hat.";
  }
  if (detectStoryNoBackshiftError(text)) {
    return "پس از فعل گزارشی گذشته (said / told) زمان فعل یک پله عقب می‌رود: am/is → was، will → would، can → could.";
  }
  if (detectStoryPresentReportingBackshiftError(text)) {
    return "وقتی فعل گزارشی زمان حال است (He says)، زمان فعل داخل نقل‌قول عقب نمی‌رود: He says that he is...";
  }
  return undefined;
}

function checkStatementSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeStoryReportedStatement(trimmed);
  const specificErr = diagnoseStoryG2Error(trimmed);
  return [
    mkCheck(
      "story-g-2-reporting-past",
      "استفاده از فعل گزارشی گذشته (said / told)",
      a.hasPastReportingVerb,
      "فعل گزارشی گذشته (said / told) به‌درستی آمده است و حضور that اختیاری است.",
      "جمله را با فعل گزارشی گذشته مثل He said (that)... یا Ali told me (that)... شروع کنید.",
    ),
    mkCheck(
      "story-g-2-backshift",
      "عقب‌بردن یک‌پله‌ای زمان فعل (was/were/would/could/had+P.P./V2)",
      a.hasBackshiftedVerb,
      "زمان فعل پس از فعل گزارشی به‌درستی یک پله به گذشته رفته است.",
      "زمان فعل را یک پله عقب ببرید؛ مثلاً He said that he was looking for his hat. یا Ali said he would help me.",
    ),
    mkCheck(
      "story-g-2-stmt-clean",
      "هماهنگی ضمیر با گوینده و پرهیز از ماندن زمان حال پس از said",
      a.hasNoErrors,
      "ضمایر و زمان نقل‌قول کاملاً هماهنگ و بدون خطا هستند.",
      specificErr ?? "بررسی کنید I/my با گوینده هماهنگ شده و زمان حال (am/is/will/can) باقی نمانده باشد.",
    ),
  ];
}

function checkQuestionSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeStoryReportedQuestion(trimmed);
  const specificErr = diagnoseStoryG2Error(trimmed);
  return [
    mkCheck(
      "story-g-2-asked",
      "استفاده از فعل گزارشی پرسشی (asked / wondered)",
      a.hasAskedVerb,
      "فعل گزارشی پرسشی (asked) به‌درستی به کار رفته است.",
      "سؤال گزارش‌شده را با She asked him... یا He asked if... شروع کنید.",
    ),
    mkCheck(
      "story-g-2-indirect-order",
      "ترتیب خبری (Subject + Verb) پس از wh-word یا if/whether",
      a.hasIndirectClause,
      "ترتیب فاعل و فعل پس از کلمهٔ پرسشی یا if/whether دقیقاً خبری است.",
      "پس از where/what/when/if/whether اول فاعل و بعد فعل بیاورید (مثلاً where he had bought / if she was ready).",
    ),
    mkCheck(
      "story-g-2-q-clean",
      "حذف علامت سؤال و پرهیز از ساختار معکوس (did/had + Subject)",
      a.hasNoErrors,
      "نقل‌قول پرسشی بدون علامت سؤال و بدون ترتیب سؤالی درست ساخته شده است.",
      specificErr ?? "در پایان نقل‌قول پرسشی نقطه بگذارید و از علامت سؤال (?) استفاده نکنید.",
    ),
  ];
}

export function checkReportedSpeechStoryRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "story-g-2-question-order"
      ? checkQuestionSentence(trimmed)
      : checkStatementSentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
