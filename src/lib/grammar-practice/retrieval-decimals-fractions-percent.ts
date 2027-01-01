/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳بخشی مبحث `[g7-3-2]` (پایه هفتم، درس ۳، صفحات ۶۱ و ۶۲).
 * محور ۱: خوانش عدد اعشاری | محور ۲: خوانش کسر | محور ۳: خوانش درصد.
 */

import {
  analyzeDecimalReading,
  analyzeFractionReading,
  analyzePercentReading,
} from "./decimals-fractions-percent";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function makeCheck(id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildDecimalChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeDecimalReading(sentence);
  const pointOk = r.hasPointKeyword && r.hasIntegerOrLeadingPoint;
  const digitsOk = r.hasDigitByDigitAfterPoint;
  const cleanOk = pointOk && digitsOk && !r.hasWholeNumberError;

  return [
    makeCheck(
      "g7-3-2-ret-dec-point",
      "کاربرد درست واژهٔ point برای ممیز اعشار و بخش پیش از آن",
      pointOk,
      pointOk
        ? "واژهٔ point برای جدا کردن ممیز اعشار به‌درستی به کار رفته است."
        : "برای ممیز اعشار از واژهٔ point استفاده کنید (مانند one point zero eight یا naught point zero five؛ نه comma یا dot).",
    ),
    makeCheck(
      "g7-3-2-ret-dec-digits",
      "خوانش تک‌تک رقم‌های پس از ممیز (بدون عدد چندرقمی)",
      digitsOk,
      r.hasWholeNumberError
        ? "رقم‌های بعد از point را هرگز به‌صورت عدد چندرقمی نخوانید؛ به‌جای point fourteen یا point fifty بگویید point one four یا point five zero."
        : digitsOk
          ? "رقم‌های پس از ممیز به‌صورت تک‌رقمی و دقیق خوانده شده‌اند."
          : "پس از point هر رقم را جداگانه به حروف بنویسید (مانند zero eight یا two five).",
    ),
    makeCheck(
      "g7-3-2-ret-dec-clean",
      "ساختار کامل و استاندارد عدد اعشاری انگلیسی",
      cleanOk,
      cleanOk
        ? "خوانش عدد اعشاری شما کاملاً دقیق و مطابق الگوی درس ۳ است."
        : "الگوی کامل را بررسی کنید: بخش صحیح (یا naught/zero) + point + تک‌تک رقم‌های اعشار.",
    ),
  ];
}

function buildFractionChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeFractionReading(sentence);
  const numeratorOk = r.hasValidNumeratorAndDenominator;
  const denominatorOk = r.hasValidNumeratorAndDenominator && !r.hasBothCardinalError;
  const specialOk = numeratorOk && !r.hasOneSecondError && !r.hasBothCardinalError;

  return [
    makeCheck(
      "g7-3-2-ret-frac-numerator",
      "حضور صورت (عدد اصلی) و مخرج (عدد ترتیبی یا half)",
      numeratorOk,
      r.hasOneSecondError
        ? "برای کسر 1/2 هرگز one second نمی‌گوییم؛ استثنای درست آن one half است."
        : r.hasBothCardinalError
          ? "در کسر فقط صورت عدد اصلی است و مخرج باید عدد ترتیبی باشد (مانند one third یا three fourths نه three four)."
          : numeratorOk
            ? "ترکیب صورت (عدد اصلی) و مخرج استاندارد به‌درستی نوشته شده است."
            : "یک کسر انگلیسی بنویسید که صورت آن عدد اصلی و مخرج آن ترتیبی یا half باشد (مانند It is one third. یا It is three fourths.).",
    ),
    makeCheck(
      "g7-3-2-ret-frac-denominator",
      "رعایت الگوی مخرج ترتیبی (و پذیرش هر دو صورت کتاب و استاندارد)",
      denominatorOk,
      denominatorOk
        ? "مخرج کسر به‌درستی به شکل ترتیبی (یا half/quarter) آمده است."
        : "مخرج را به‌صورت عدد ترتیبی بنویسید: third، fourth/fourths، fifth/fifths، sixth/sixths یا half.",
    ),
    makeCheck(
      "g7-3-2-ret-frac-special",
      "پرهیز از خطای رایج دو عدد اصلی و استثنای one second",
      specialOk,
      specialOk
        ? r.isHalfExceptionUsed
          ? "آفرین! استثنای one half را کاملاً درست به کار برده‌اید."
          : "ساختار کسر بدون خطای two-cardinal یا one second کاملاً درست است."
        : "مطمئن شوید مخرج عدد اصلی نباشد (نه one three و نه three four) و برای 1/2 حتماً one half بنویسید.",
    ),
  ];
}

function buildPercentChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzePercentReading(sentence);
  const numberOk = r.hasNumberBeforePercent;
  const positionOk = r.hasPercentKeyword && !r.hasPercentBeforeNumberError;
  const cleanOk = numberOk && positionOk && !r.hasWholeNumberDecimalError;

  return [
    makeCheck(
      "g7-3-2-ret-pct-number",
      "نوشتن درست عدد (صحیح یا اعشاری) به حروف انگلیسی پیش از percent",
      numberOk,
      r.hasWholeNumberDecimalError
        ? "در درصد اعشاری نیز رقم‌های بعد از point تک‌رقمی خوانده می‌شوند (مانند thirty-six point two five percent)."
        : numberOk
          ? "بخش عددی درصد به‌صورت استاندارد و پیش از percent نوشته شده است."
          : "ابتدا عدد را به حروف بنویسید (مانند seventy-five یا thirty-six point two five) و سپس percent بیاورید.",
    ),
    makeCheck(
      "g7-3-2-ret-pct-position",
      "جایگاه درست واژهٔ مفرد percent در پایان عبارت (پس از عدد)",
      positionOk,
      r.hasPercentBeforeNumberError
        ? "در انگلیسی برخلاف فارسی «درصد» همیشه پس از عدد و به صورت مفرد می‌آید: seventy-five percent (نه percent seventy-five و نه percents)."
        : positionOk
          ? "واژهٔ مفرد percent در جایگاه درست (انتهای عبارت) قرار دارد."
          : "واژهٔ percent را بدون s جمع و دقیقاً بعد از عدد اضافه کنید.",
    ),
    makeCheck(
      "g7-3-2-ret-pct-clean",
      "ساختار کامل و استاندارد خوانش درصد انگلیسی",
      cleanOk,
      cleanOk
        ? "خوانش درصد شما کاملاً دقیق و مطابق جدول صفحه ۶۲ کتاب است."
        : "الگوی کامل درصد را بررسی کنید: عدد به حروف + percent (مانند It is seventy-five percent.).",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۳بخشی مبحث `[g7-3-2]` */
export function checkDecimalsFractionsPercentRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const cleaned = sentence.trim();
  const checks =
    field.targetTense === "g7-3-2-fraction-reading"
      ? buildFractionChecks(cleaned)
      : field.targetTense === "g7-3-2-percent-reading"
        ? buildPercentChecks(cleaned)
        : buildDecimalChecks(cleaned);
  return { fieldId: field.id, sentence: cleaned, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
