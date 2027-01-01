/**
 * بررسی‌کنندهٔ ساختاری آفلاین و قاعده‌محور برای تمرین بازیابی ۳جمله‌ای برنامهٔ سفر
 * در مبحث حروف اضافه زمان و مکان (`vision-one:l4-g2`).
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const ZERO_TIME_CUE_RE =
  /\b(?:today|yesterday|tomorrow|tonight|nowadays|(?:last|next|every)\s+(?:night|morning|afternoon|evening|day|week|weekend|month|year|summer|winter|spring|autumn|fall|monday|tuesday|wednesday|thursday|friday|saturday|sunday|holiday|vacation))\b/i;

const FORBIDDEN_PREP_BEFORE_ZERO_RE =
  /\b(?:in|on|at)\s+(?:today|yesterday|tomorrow|tonight|nowadays|last|next|every)\b/i;

const VALID_TIME_EXPR_RE =
  /\b(?:in\s+(?:january|february|march|april|may|june|july|august|september|october|november|december|farvardin|ordibehesht|khordad|tir|mordad|shahrivar|mehr|aban|azar|dey|bahman|esfand|spring|summer|autumn|fall|winter|the\s+(?:morning|afternoon|evening)|\d{4}s?)|on\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|vacation|holiday|(?:my|your|his|her|our|their|the)\s+(?:birthday|holiday|vacation)|\d{1,2}(?:st|nd|rd|th)?\s+of\s+[a-z]+|[a-z]+\s+\d{1,2})|at\s+(?:noon|night|midnight|sunset|sunrise|the\s+sunset|the\s+sunrise|the\s+age\s+of\s+\d+|\d{1,2}(?::\d{2})?\s*(?:o'clock|am|pm|a\.m\.|p\.m\.)?))\b/i;

const WRONG_TIME_SCALE_RE =
  /\b(?:(?:in|at)\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|in\s+(?:the\s+)?(?:night|noon|midnight|sunset|sunrise)|at\s+(?:spring|summer|autumn|fall|winter|january|february|march|april|may|june|july|august|september|october|november|december|khordad|shahrivar|\d{4})|in\s+(?:my|your|his|her|our|their)?\s*birthday)\b/i;

const VALID_PLACE_ROUTE_RE =
  /\b(?:from\s+[a-z][a-z\s]{1,22}\s+to\s+[a-z]{2,}|by\s+(?:bus|car|train|plane|taxi|subway|metro|bike|bicycle|ship|boat|ferry)|on\s+(?:the|a|my|our|this|that)\s+(?:bus|train|plane|ship|boat|subway)|at\s+(?:home|work|school|university|\d+\s+[a-z]+)|in\s+(?:tehran|iran|shiraz|mashhad|isfahan|tabriz|bukan|mazandaran|korea|france|germany|london|paris|the\s+(?:room|city|country|park|hotel|library|north|south)))\b/i;

const WRONG_TRANSPORT_RE =
  /\b(?:with\s+(?:a\s+|the\s+)?(?:bus|car|train|plane|taxi|subway|bike)|by\s+(?:the|a|an|my|his|her|our|their)\s+(?:bus|car|train|plane|taxi|subway|bike))\b/i;

const WRONG_PLACE_RE =
  /\b(?:in\s+(?:home|work)|at\s+(?:iran|tehran|shiraz|mashhad|isfahan|tabriz|bukan|mazandaran|korea|france|germany))\b/i;

/** بررسی ساختاری جملهٔ بازیابی حروف اضافه زمان و مکان (`l4-g2`) */
export function checkPrepositionsRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  const hasCompleteFrame = words.length >= 4;
  const checks: RetrievalCheckItem[] = [];

  if (field.targetTense === "prepositions-time-scale") {
    const hasValidTime = VALID_TIME_EXPR_RE.test(lower);
    const hasScaleClash = WRONG_TIME_SCALE_RE.test(lower);
    const hasZeroViolation = FORBIDDEN_PREP_BEFORE_ZERO_RE.test(lower);

    checks.push(
      {
        id: "prep-time-expr",
        labelFa: "کاربرد حرف اضافهٔ زمان (in / on / at)",
        passed: hasValidTime,
        severity: hasValidTime ? "pass" : "hint",
        feedbackFa: hasValidTime
          ? "عبارت زمان با حرف اضافهٔ مناسب هرم زمان (in / on / at) در جمله دیده می‌شود."
          : "پیشنهاد: یک عبارت زمان درست مانند in spring، on Friday evening یا at 8 o'clock در جمله به کار ببرید.",
      },
      {
        id: "prep-time-scale-clean",
        labelFa: "تطابق دقیق مقیاس زمان و رعایت استثناها",
        passed: !hasScaleClash && !hasZeroViolation,
        severity: hasScaleClash || hasZeroViolation ? "hint" : "pass",
        feedbackFa: hasZeroViolation
          ? "پیش از last / next / every / yesterday / tomorrow / today / tonight هرگز حرف اضافه (in/on/at) نمی‌آید."
          : hasScaleClash
            ? "مقیاس زمان ناهماهنگ است: روزها و «روز + بخش روز» با on (on Friday evening)، شب/غروب/ساعت با at و ماه/فصل/سال با in می‌آیند."
            : "هیچ خلط مقیاس زمانی یا حرف اضافهٔ ممنوعه دیده نشد.",
      },
      {
        id: "prep-time-complete",
        labelFa: "ساختار کامل جملهٔ انگلیسی",
        passed: hasCompleteFrame,
        severity: hasCompleteFrame ? "pass" : "hint",
        feedbackFa: hasCompleteFrame
          ? "جملهٔ کامل و روشن دربارهٔ زمان سفر نوشته شده است."
          : "برای تثبیت بهتر، جملهٔ کامل‌تری با فاعل، فعل و زمان سفر (حداقل ۴ واژه) بنویسید.",
      },
    );
  } else if (field.targetTense === "prepositions-place-route") {
    const hasPlaceOrRoute = VALID_PLACE_ROUTE_RE.test(lower);
    const hasTransportErr = WRONG_TRANSPORT_RE.test(lower);
    const hasPlaceErr = WRONG_PLACE_RE.test(lower);

    checks.push(
      {
        id: "prep-route-place",
        labelFa: "کاربرد مسیر، وسیله نقلیه یا مکان (from...to / by / in / at)",
        passed: hasPlaceOrRoute,
        severity: hasPlaceOrRoute ? "pass" : "hint",
        feedbackFa: hasPlaceOrRoute
          ? "ساختار مسیر (from...to)، وسیله نقلیه (by / on the bus) یا مکان به‌درستی در جمله هست."
          : "پیشنهاد: مسیر (from Tehran to Bukan)، وسیله نقلیه بدون معرف (by bus / by car) یا مکان (in Shiraz / at home) را در جمله بیاورید.",
      },
      {
        id: "prep-transport-place-clean",
        labelFa: "دقت حرف اضافهٔ وسیله نقلیه و مکان",
        passed: !hasTransportErr && !hasPlaceErr,
        severity: hasTransportErr || hasPlaceErr ? "hint" : "pass",
        feedbackFa: hasTransportErr
          ? "برای وسیله نقلیه بدون معرف از by استفاده می‌کنیم (by bus / by car، نه with bus یا by the bus) و با معرف از on the bus."
          : hasPlaceErr
            ? "دقت کنید: برای شهر و کشور از in (in Iran / in Tehran) و برای منزل/محل کار از at (at home / at work) استفاده می‌شود."
            : "خطای رایج وسیله نقلیه (with/by the) یا مکان (in home / at Iran) دیده نشد.",
      },
      {
        id: "prep-route-complete",
        labelFa: "ساختار کامل جملهٔ انگلیسی",
        passed: hasCompleteFrame,
        severity: hasCompleteFrame ? "pass" : "hint",
        feedbackFa: hasCompleteFrame
          ? "جملهٔ کامل و طبیعی دربارهٔ مسیر یا مکان سفر نوشته شده است."
          : "برای تثبیت بهتر، جملهٔ کامل‌تری (حداقل ۴ واژه) با فاعل و فعل بنویسید.",
      },
    );
  } else {
    const hasZeroCue = ZERO_TIME_CUE_RE.test(lower);
    const hasForbiddenPrep = FORBIDDEN_PREP_BEFORE_ZERO_RE.test(lower);

    checks.push(
      {
        id: "prep-zero-cue",
        labelFa: "وجود عبارت زمانی بدون حرف اضافه (next / last / every / tomorrow)",
        passed: hasZeroCue,
        severity: hasZeroCue ? "pass" : "hint",
        feedbackFa: hasZeroCue
          ? "عبارت زمانی بدون حرف اضافه (مانند next week / last year / tomorrow / every summer) در جمله هست."
          : "پیشنهاد: یکی از عبارات next week، last year، every summer، yesterday یا tomorrow را در جمله به کار ببرید.",
      },
      {
        id: "prep-zero-no-prep",
        labelFa: "رعایت استثنای حذف کامل حرف اضافه (خط ۳۷۶ منبع)",
        passed: !hasForbiddenPrep,
        severity: hasForbiddenPrep ? "hint" : "pass",
        feedbackFa: hasForbiddenPrep
          ? "طبق استثنای مهم منبع، قبل از last / next / every / today / yesterday / tomorrow / tonight هرگز in / on / at نمی‌آید (مثلاً last night ✓، نه at last night)."
          : "استثنای حذف حرف اضافه به‌درستی رعایت شده است.",
      },
      {
        id: "prep-zero-complete",
        labelFa: "ساختار کامل جملهٔ انگلیسی",
        passed: hasCompleteFrame,
        severity: hasCompleteFrame ? "pass" : "hint",
        feedbackFa: hasCompleteFrame
          ? "جملهٔ کامل سفر با عبارت زمانی بدون حرف اضافه نوشته شده است."
          : "برای تثبیت بهتر، جملهٔ کامل‌تری (حداقل ۴ واژه) با فاعل و فعل بنویسید.",
      },
    );
  }

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
