/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳زمانه مبحث `[g7-7-1]` (بیان ساعت).
 * ارزیابی هر دو روش past/to و خواندن مستقیم برای ساعت‌های 3:15، 8:30 و 9:40.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import {
  analyzeDualMethodTimeSentence,
  detectHourNotIncrementedWithToError,
  detectMinuteNotSubtractedWithToError,
  detectMixingTwoTimeMethodsError,
  detectReversedOrderInPastToError,
  type RetrievalTimeTarget,
} from "./telling-the-time";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

interface TimeSpec {
  target: RetrievalTimeTarget;
  pastToHintFa: string;
  pastToPassFa: string;
  directPassFa: string;
  directHintFa: string;
  sampleBoth: string;
}

const TIME_SPECS: Record<string, TimeSpec> = {
  "g7-7-1-time-3-15-both-methods": {
    target: "3:15",
    pastToPassFa: "روش past با پذیرش quarter past three یا a quarter past three به‌درستی نوشته شده است.",
    pastToHintFa: "برای روش past در ساعت 3:15 بنویسید It's quarter past three. (یا It's a quarter past three.).",
    directPassFa: "روش خواندن مستقیم ارقام (three fifteen) به‌درستی آورده شده است.",
    directHintFa: "در بخش دوم، روش مستقیم ارقام را هم اضافه کنید: It's three fifteen.",
    sampleBoth: "It's quarter past three. / It's three fifteen.",
  },
  "g7-7-1-time-8-30-both-methods": {
    target: "8:30",
    pastToPassFa: "روش past با ساختار درست half past eight (بدون half to) نوشته شده است.",
    pastToHintFa: "برای ساعت 8:30 در روش اول باید از half past eight استفاده کنید (هرگز half to ننویسید).",
    directPassFa: "روش خواندن مستقیم ارقام (eight thirty) به‌درستی آورده شده است.",
    directHintFa: "روش مستقیم ارقام را هم در کنار روش اول اضافه کنید: It's eight thirty.",
    sampleBoth: "It's half past eight. / It's eight thirty.",
  },
  "g7-7-1-time-9-40-both-methods": {
    target: "9:40",
    pastToPassFa: "روش to با تفریق دقیقه از ۶۰ (twenty) و افزایش ساعت (ten نه nine) کاملاً درست است.",
    pastToHintFa: "در ساعت 9:40 دقیقه بالای ۳۰ است: 60-40=20 و ساعت بعدی 9+1=10 می‌شود (It's twenty to ten.).",
    directPassFa: "روش خواندن مستقیم ارقام (nine forty) به‌درستی آورده شده است.",
    directHintFa: "روش مستقیم ارقام را هم بنویسید: It's nine forty.",
    sampleBoth: "It's twenty to ten. / It's nine forty.",
  },
};

function buildTimeChecks(trimmed: string, spec: TimeSpec): RetrievalCheckItem[] {
  const a = analyzeDualMethodTimeSentence(trimmed, spec.target);
  const badHour = spec.target === "9:40" && detectHourNotIncrementedWithToError(trimmed, "ten", "nine");
  const badMin = detectMinuteNotSubtractedWithToError(trimmed);
  const badOrder = detectReversedOrderInPastToError(trimmed);
  const badMix = detectMixingTwoTimeMethodsError(trimmed);

  let guardHintFa = `هر دو روش ساعت ${spec.target} را کاملاً جدا از هم بنویسید (${spec.sampleBoth}).`;
  if (badHour) {
    guardHintFa = "در ساعت 9:40 با کلمهٔ to باید به ساعت بعدی اشاره کنید (twenty to ten، نه twenty to nine).";
  } else if (badMin) {
    guardHintFa = "پیش از to باید ۶۰ منهای دقیقه را بنویسید (twenty به جای forty).";
  } else if (badOrder) {
    guardHintFa = "در روش past و to همیشه ابتدا دقیقه و سپس ساعت می‌آید (quarter past three نه three past quarter).";
  } else if (badMix) {
    guardHintFa = "کلمهٔ o'clock را همراه دقیقه نیاورید و عبارت‌های دو روش را ترکیب نکنید (eight half یا nine forty o'clock نادرست است).";
  }

  return [
    mkCheck(
      `g7-7-1-${spec.target}-past-to`,
      `درستی روش past/to برای ساعت ${spec.target}`,
      a.hasValidPastTo,
      spec.pastToPassFa,
      spec.pastToHintFa,
    ),
    mkCheck(
      `g7-7-1-${spec.target}-direct`,
      `درستی روش خواندن مستقیم ارقام برای ساعت ${spec.target}`,
      a.hasValidDirect,
      spec.directPassFa,
      spec.directHintFa,
    ),
    mkCheck(
      `g7-7-1-${spec.target}-no-mix`,
      "نبود ترکیب نادرست دو روش، وارونگی ترتیب یا خطای افزایش ساعت",
      a.noMixingOrWrongTo,
      "هر دو روش بدون o'clock اضافه، وارونگی دقیقه/ساعت و خطای ساعت بعدی به‌درستی تفکیک شده‌اند.",
      guardHintFa,
    ),
  ];
}

export function checkTellingTheTimeRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const spec = TIME_SPECS[field.targetTense] ?? TIME_SPECS["g7-7-1-time-3-15-both-methods"];
  const checks = buildTimeChecks(trimmed, spec);
  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
