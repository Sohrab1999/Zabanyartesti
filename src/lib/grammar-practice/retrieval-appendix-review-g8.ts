/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g8-0-1]` (ضمائم پایه هشتم).
 * دو جمله دربارهٔ برنامهٔ یک روز کاری هفته (`on + Day`) و برنامهٔ آخر هفته (`Saturday/Sunday/weekends`).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG801WeekdaySentence,
  analyzeG801WeekendSentence,
  detectLowercaseDayOrMonthError,
  detectWeekdayWeekendConfusionError,
  detectWrongPrepositionForDaysError,
} from "./appendix-review-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkWeekday(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG801WeekdaySentence(trimmed);
  const prepErr = detectWrongPrepositionForDaysError(trimmed);
  const caseErr = detectLowercaseDayOrMonthError(trimmed);
  return [
    mkCheck(
      "g8-0-1-wd-on-day",
      "کاربرد on پیش از یک روز کاری هفته (Monday تا Friday) با حرف بزرگ",
      a.hasOnPrepositionWithCapitalWeekday,
      "حرف اضافهٔ on همراه با یکی از روزهای کاری هفته (Monday تا Friday) و حرف بزرگ اول به‌درستی نوشته شده است.",
      "از یکی از ۵ روز کاری تقویم بین‌المللی (Monday, Tuesday, Wednesday, Thursday, Friday) همراه با حرف اضافهٔ on استفاده کنید (مانند on Monday).",
    ),
    mkCheck(
      "g8-0-1-wd-no-err",
      "نبود خطای حرف اضافه (in/at) و حرف کوچک در نام روز هفته",
      a.avoidsPrepAndCaseErrors,
      "حرف اضافه و بزرگ‌نویسی ابتدای نام روز کاملاً مطابق نکات صفحهٔ ۹۶ رعایت شده‌اند.",
      prepErr
        ? "پیش از روزهای هفته به جای in یا at همیشه از on استفاده کنید (on Tuesday، نه in Tuesday)."
        : caseErr
          ? "نام روزهای هفته همیشه با حرف بزرگ آغاز می‌شوند (Monday، نه monday)."
          : "حرف اضافهٔ on و حرف بزرگ ابتدای روز هفته (و املای صحیح forty در صورت کاربرد عدد) را بررسی کنید.",
    ),
    mkCheck(
      "g8-0-1-wd-complete",
      "کامل بودن جملهٔ برنامهٔ هفتگی (حداقل ۴ واژه)",
      a.hasCompleteWeeklyActivity,
      "جملهٔ کامل و معناداری دربارهٔ برنامهٔ روز کاری هفته نوشته شده است.",
      "جملهٔ کامل‌تری (حداقل ۴ واژه) بنویسید؛ مثلاً I go to school on Monday.",
    ),
  ];
}

function checkWeekend(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG801WeekendSentence(trimmed);
  const confusion = detectWeekdayWeekendConfusionError(trimmed);
  const caseErr = detectLowercaseDayOrMonthError(trimmed);
  return [
    mkCheck(
      "g8-0-1-we-target",
      "اشاره به آخر هفتهٔ بین‌المللی با on (on weekends یا on Saturday/Sunday)",
      a.hasCapitalSatSunOrWeekendsWithOn,
      "عبارت آخر هفته (on weekends یا on Saturday / on Sunday) به‌درستی در جمله به کار رفته است.",
      "برای آخر هفته از ترکیب on weekends یا نام یکی از دو روز تعطیل تقویم بین‌المللی (on Saturday یا on Sunday) استفاده کنید.",
    ),
    mkCheck(
      "g8-0-1-we-no-confusion",
      "تمایز دقیق آخر هفتهٔ بین‌المللی (شنبه/یکشنبه) از پنجشنبه و جمعه و رعایت حرف بزرگ",
      a.avoidsIranianWeekendAndCaseErrors,
      "استاندارد تقویم بین‌المللی (Saturday و Sunday به‌عنوان آخر هفته)، حرف اضافهٔ on و بزرگ‌نویسی رعایت شده است.",
      confusion || /\b(?:thursday|friday)\b/i.test(trimmed)
        ? "در متن انگلیسی کتاب، پنجشنبه و جمعه جزء weekdays هستند؛ آخر هفته (weekends) شامل Saturday و Sunday است."
        : caseErr
          ? "حرف اول Saturday یا Sunday را با حرف بزرگ بنویسید."
          : "پیش از Saturday / Sunday / weekends به جای in یا at از حرف اضافهٔ on استفاده کنید.",
    ),
    mkCheck(
      "g8-0-1-we-complete",
      "کامل بودن جملهٔ برنامهٔ آخر هفته (حداقل ۴ واژه)",
      a.hasCompleteWeekendPlan,
      "جملهٔ کوتاه و کاملی دربارهٔ فعالیت آخر هفته نوشته‌اید.",
      "یک جملهٔ کامل حداقل ۴کلمه‌ای بنویسید؛ مثلاً We stay home on weekends. یا I play football on Sunday.",
    ),
  ];
}

export function checkAppendixReviewG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-0-1-weekend-sentence"
      ? checkWeekend(trimmed)
      : checkWeekday(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
