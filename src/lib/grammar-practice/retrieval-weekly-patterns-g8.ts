/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-2-3] (ایام هفته، شبانه‌روز و الگوها).
 * بخش ۱: پرسش برنامهٔ هفتگی با الگوی What days do you ...?
 * بخش ۲: پاسخ کامل با On <روزهای هفته> (و در صورت نیاز in the morning/afternoon/evening بدون خطای حرف اضافه).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG823OnDaysAnswer,
  analyzeG823WhatDaysQuestion,
  detectInBeforeDaysOrOnBeforeMorningError,
  detectOnBeforeEveryError,
  detectWhatVsWhenMismatchError,
} from "./weekly-patterns-g8";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkWhatDaysQuestion(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG823WhatDaysQuestion(trimmed);
  const mismatch = detectWhatVsWhenMismatchError(trimmed);
  const prepErr = detectInBeforeDaysOrOnBeforeMorningError(trimmed) || detectOnBeforeEveryError(trimmed);
  return [
    mkCheck(
      "g8-2-3-q-pattern",
      "آغاز سؤال با الگوی پرسش روزهای فعالیت (What days do you ...)",
      a.startsWithWhatDaysPattern,
      "پرسش به‌درستی با الگوی What days do you شروع شده است.",
      "برای پرسیدن روزهای انجام فعالیت، سؤال را با What days do you آغاز کنید.",
    ),
    mkCheck(
      "g8-2-3-q-activity",
      "ذکر فعالیت مشخص با فعل ساده و علامت سؤال در پایان جمله",
      a.hasActivityAndQuestionMark,
      "فعالیت مورد پرسش با فعل ساده و علامت ؟ به‌درستی نوشته شده است.",
      "بعد از What days do you یک فعالیت مشخص (مثل play sports یا study English) و در پایان ؟ بگذارید.",
    ),
    mkCheck(
      "g8-2-3-q-clean",
      "دوری از اشتباه الگوی What/When و خطای حروف اضافه on/in/every",
      a.hasNoPrepositionOrPatternError,
      "الگوی پرسش و حروف اضافه کاملاً درست و بدون تداخل هستند.",
      mismatch
        ? "پس از What days do you به جای do، خود فعل فعالیت را بیاورید (مثلاً What days do you play sports?)."
        : prepErr
          ? "قبل از روزهای هفته on و قبل از morning/afternoon/evening حرف اضافهٔ in می‌آید (پیش از every حرف اضافه نیاورید)."
          : "الگوی سؤال را دقیق و بدون خطای حرف اضافه بازبینی کنید.",
    ),
  ];
}

function checkOnDaysAnswer(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG823OnDaysAnswer(trimmed);
  const prepErr = detectInBeforeDaysOrOnBeforeMorningError(trimmed);
  const everyErr = detectOnBeforeEveryError(trimmed);
  return [
    mkCheck(
      "g8-2-3-a-on-day",
      "به‌کارگیری حرف اضافهٔ on پیش از روز یا روزهای هفته (On ...)",
      a.usesOnBeforeWeekday,
      "حرف اضافهٔ on پیش از نام روز هفته به‌درستی استفاده شده است.",
      prepErr
        ? "پیش از روزهای هفته به جای in باید از on استفاده کنید (مثلاً On Mondays and Fridays)."
        : "در پاسخ خود نام یک یا چند روز هفته را همراه با on بنویسید (مانند On Saturdays and Wednesdays.).",
    ),
    mkCheck(
      "g8-2-3-a-preps",
      "پرهیز از خطای on before morning و حذف on پیش از every",
      a.hasNoPrepositionErrors,
      "کاربرد حروف اضافهٔ on / in و ساختار زمانی جمله کاملاً استاندارد است.",
      everyErr
        ? "پیش از every هرگز حرف اضافهٔ on نمی‌آوریم (Every Sunday نه On every Sunday)."
        : "قبل از صبح/بعدازظهر/عصر از in استفاده کنید نه on، و قبل از روزهای هفته از on استفاده کنید.",
    ),
    mkCheck(
      "g8-2-3-a-complete",
      "کامل و خوانا بودن پاسخ برنامهٔ هفتگی با ذکر روزهای هفته",
      a.hasCompleteScheduleStatement,
      "پاسخ کامل و معناداری برای برنامهٔ هفتگی نوشته شده است.",
      "یک پاسخ کامل با ذکر روز هفته بنویسید؛ مثلاً On Mondays and Thursdays. یا I study English on Sundays.",
    ),
  ];
}

export function checkWeeklyPatternsG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-2-3-on-days-answer"
      ? checkOnDaysAnswer(trimmed)
      : checkWhatDaysQuestion(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
