/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-6-1]` (سؤال با Where و What).
 * منطبق با قرارداد `RetrievalCheckItem` و بدون وابستگی به React/DOM یا بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeWhatDoingQuestion,
  analyzeWhereLocationQuestion,
  detectKeptPlaceInWhereQuestionError,
  detectMissingDoDoesInWhereQuestionError,
  detectWhatVsWhereConfusionError,
  detectWrongWhWordOrderError,
} from "./where-and-what-questions";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function buildWhereLocationChecks(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeWhereLocationQuestion(trimmed);
  const keptPlace = detectKeptPlaceInWhereQuestionError(trimmed);
  const missingDo = detectMissingDoDoesInWhereQuestionError(trimmed);
  const wrongOrder = detectWrongWhWordOrderError(trimmed);
  const whConfusion = detectWhatVsWhereConfusionError(trimmed);

  return [
    mkCheck(
      "g7-6-1-where-starter",
      "آغاز پرسش مکان با کلمهٔ پرسشی درست Where",
      a.startsWithWhereQuestion,
      "پرسش مکان به‌درستی با کلمهٔ پرسشی Where آغاز شده است.",
      whConfusion
        ? "برای پرسش از مکان باید از Where استفاده کنید (نه What) و اگر دنبال فعالیت هستید از What ... doing? استفاده کنید."
        : "جملهٔ پرسشی مکان را با Where آغاز کنید (مانند Where is Ali? یا Where do they live?).",
    ),
    mkCheck(
      "g7-6-1-where-aux-order",
      "قرارگیری فعل کمکی مناسب (am/is/are یا do/does) پیش از فاعل",
      a.hasValidAuxBeforeSubject,
      "فعل کمکی مناسب (to be یا do/does) با وارونگی درست پیش از فاعل قرار گرفته است.",
      missingDo
        ? "در پرسش مکان با فعل اصلی مانند live، حتماً پیش از فاعل فعل کمکی do یا does بیاورید و فعل اصلی را ساده بنویسید (مانند Where do they live?)."
        : wrongOrder
          ? "پس از Where ابتدا فعل کمکی و سپس فاعل می‌آید (به‌جای Where Ali is? بنویسید Where is Ali?)."
          : "الگوی Where + am/is/are + Subject یا Where + do/does + Subject + Base Verb را رعایت کنید.",
    ),
    mkCheck(
      "g7-6-1-where-omit-place",
      "حذف کامل عبارت مکان پاسخ از داخل جملهٔ پرسشی",
      a.omitsLocationPhrase,
      "عبارت مکان پاسخ به‌درستی از داخل پرسش Where حذف شده است.",
      keptPlace
        ? "هنگام ساختن سؤال با Where باید عبارت مکان پاسخ (مانند in Karaj، in Tehran یا in the kitchen) را کاملاً حذف کنید."
        : "در پرسش با Where هیچ قید مکانی با in، at یا on داخل جملهٔ سؤالی نیاورید (مانند Where is Ali?).",
    ),
  ];
}

function buildWhatDoingChecks(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeWhatDoingQuestion(trimmed);
  const whConfusion = detectWhatVsWhereConfusionError(trimmed);
  const wrongOrder = detectWrongWhWordOrderError(trimmed);

  return [
    mkCheck(
      "g7-6-1-what-starter",
      "آغاز پرسش فعالیت با کلمهٔ پرسشی درست What (نه Where)",
      a.startsWithWhat,
      "پرسش فعالیت به‌درستی با کلمهٔ پرسشی What آغاز شده است.",
      whConfusion
        ? "برای پرسیدن «چه کاری در حال انجام دادن است؟» از What استفاده می‌کنیم نه Where (مانند What is she doing?)."
        : "جملهٔ پرسشی فعالیت را با What آغاز کنید (مانند What is she doing? یا What are they doing?).",
    ),
    mkCheck(
      "g7-6-1-what-be-order",
      "وارونگی درست فعل am/is/are پیش از فاعل و هماهنگی شمار",
      a.hasValidBeBeforeSubject,
      "فعل کمکی am/is/are با هماهنگی کامل پیش از فاعل قرار گرفته است.",
      wrongOrder
        ? "در جملهٔ سؤالی، فعل کمکی باید قبل از فاعل بیاید (به‌جای What they are doing? بنویسید What are they doing?)."
        : "پس از What فعل کمکی هماهنگ (am/is/are) و سپس فاعل بیاورید (مانند What is she doing? یا What are they doing?).",
    ),
    mkCheck(
      "g7-6-1-what-doing-end",
      "حضور واژهٔ doing در پایان پرسش برای کار در حال انجام",
      a.hasDoingEnding,
      "واژهٔ doing به‌درستی در پایان پرسش حال استمراری به کار رفته است.",
      "برای پرسش دربارهٔ کاری که کسی الان انجام می‌دهد، جمله را با doing? تمام کنید (مانند What is she doing?).",
    ),
  ];
}

export function checkWhereAndWhatQuestionsRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g7-6-1-what-doing-activity-question"
      ? buildWhatDoingChecks(trimmed)
      : buildWhereLocationChecks(trimmed);
  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
