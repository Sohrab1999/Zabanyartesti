/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-3-3]` (پایه هفتم، درس ۳، صفحات ۶۰ تا ۶۴).
 * محور ۱: پاسخ دربارهٔ روز کلاس انگلیسی با on + نام روز با حرف بزرگ (مانند We have English class on Monday.).
 * محور ۲: پاسخ دربارهٔ ماه تولد با in + نام ماه میلادی/شمسی با حرف بزرگ (مانند My birthday is in April. / It's in Bahman.).
 */

import {
  analyzeBirthdayMonthSentence,
  analyzeEnglishClassDaySentence,
} from "./days-and-months";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function makeCheck(id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildEnglishClassDayChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeEnglishClassDaySentence(sentence);
  const prepOk = r.hasOnBeforeDay;
  const capOk = r.hasCapitalizedDay;
  const clauseOk = r.hasCompleteClause && prepOk && capOk;

  return [
    makeCheck(
      "g7-3-3-ret-day-prep",
      "کاربرد دقیق حرف اضافهٔ on پیش از نام روز هفته",
      prepOk,
      r.hasInOnSwapError
        ? "برای روزهای هفته از حرف اضافهٔ on استفاده می‌کنیم نه in یا at (مانند on Monday نه in Monday)."
        : prepOk
          ? "حرف اضافهٔ on پیش از نام روز هفته به‌درستی به کار رفته است."
          : "نام یکی از روزهای هفته را پس از حرف اضافهٔ on بیاورید؛ مانند: on Monday یا on Tuesday.",
    ),
    makeCheck(
      "g7-3-3-ret-day-cap",
      "شروع نام روز هفته با حرف بزرگ (Monday, Tuesday, ...)",
      capOk,
      r.hasLowercaseDayError
        ? "حرف اول روزهای هفته در انگلیسی همیشه بزرگ نوشته می‌شود، حتی وسط جمله (Monday نه monday)."
        : capOk
          ? "بزرگ‌نویسی حرف اول روز هفته کاملاً دقیق رعایت شده است."
          : "نام روز هفته را با حرف اول بزرگ بنویسید؛ مانند: Saturday، Sunday، Monday یا Wednesday.",
    ),
    makeCheck(
      "g7-3-3-ret-day-clause",
      "ساختار جملهٔ کامل خبری انگلیسی (حداقل ۳ واژه با فعل)",
      clauseOk,
      clauseOk
        ? "جملهٔ پاسخ شما دربارهٔ روز کلاس انگلیسی کاملاً استاندارد و آماده است."
        : "پاسخ را در قالب یک جملهٔ کامل خبری بنویسید؛ مانند: We have English class on Monday.",
    ),
  ];
}

function buildBirthdayMonthChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeBirthdayMonthSentence(sentence);
  const prepOk = r.hasInBeforeMonth;
  const capOk = r.hasCapitalizedMonth;
  const clauseOk = r.hasCompleteClause && prepOk && capOk;

  return [
    makeCheck(
      "g7-3-3-ret-month-prep",
      "کاربرد دقیق حرف اضافهٔ in پیش از نام ماه (میلادی یا شمسی)",
      prepOk,
      r.hasInOnSwapError
        ? "قبل از نام ماه‌ها همیشه حرف اضافهٔ in می‌آید نه on یا at (مانند in April یا in Bahman نه on Bahman)."
        : prepOk
          ? "حرف اضافهٔ in پیش از نام ماه به‌درستی به کار رفته است."
          : "نام یک ماه میلادی یا شمسی را پس از حرف اضافهٔ in بیاورید؛ مانند: in April یا in Bahman.",
    ),
    makeCheck(
      "g7-3-3-ret-month-cap",
      "شروع نام ماه با حرف بزرگ (April, June, Bahman, Mehr, ...)",
      capOk,
      r.hasLowercaseMonthError
        ? "حرف اول نام ماه‌ها (چه میلادی و چه شمسی) همیشه بزرگ نوشته می‌شود، حتی وسط جمله (April / Bahman نه april / bahman)."
        : capOk
          ? "بزرگ‌نویسی حرف اول نام ماه کاملاً دقیق رعایت شده است."
          : "نام ماه را با حرف اول بزرگ بنویسید؛ مانند: April، June، Mehr، Aban یا Bahman.",
    ),
    makeCheck(
      "g7-3-3-ret-month-clause",
      "ساختار جملهٔ کامل پاسخ دربارهٔ ماه تولد (حداقل ۳ واژه)",
      clauseOk,
      clauseOk
        ? "جملهٔ پاسخ شما دربارهٔ ماه تولد کاملاً دقیق و مطابق الگوی درس ۳ است."
        : "پاسخ را به‌صورت جملهٔ کامل بنویسید؛ مانند: My birthday is in April. یا It's in Bahman.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-3-3]` */
export function checkDaysAndMonthsRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const cleaned = sentence.trim();
  const checks =
    field.targetTense === "g7-3-3-birthday-month-sentence"
      ? buildBirthdayMonthChecks(cleaned)
      : buildEnglishClassDayChecks(cleaned);
  return { fieldId: field.id, sentence: cleaned, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
