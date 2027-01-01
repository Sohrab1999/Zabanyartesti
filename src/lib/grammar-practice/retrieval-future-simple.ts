/**
 * بررسی‌کنندهٔ ساختاری آفلاین و کمکی برای تمرین بازیابی ۳جمله‌ای آینده ساده (`l1-g1`).
 * پوشش سه شاخه: تصمیم لحظه‌ای/حدس (`will`)، برنامهٔ قطعی (`be going to`) و جدول زمانی رسمی (حال ساده).
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const WILL_MARKER_RE = /\b(?:will|won't|will not)\b|[a-z]+'ll\b/i;
const WILL_TO_VERB_RE = /(?:\b(?:will|won't|will not)|[a-z]+'ll)\s+to\s+[a-z]+\b/i;
const AFTER_WILL_WORD_RE = /(?:\b(?:will|won't|will not)|[a-z]+'ll)\s+(?:not\s+)?([a-z]{2,})\b/i;

const PROPER_GOING_TO_RE =
  /(?:\b(?:am|is|are|isn't|aren't)|[a-z]+'(?:m|s|re))\s+(?:not\s+)?going\s+to\s+([a-z]{2,})\b/i;
const QUESTION_GOING_TO_RE =
  /\b(?:am|is|are)\s+(?:[a-z]+\s+){1,3}going\s+to\s+([a-z]{2,})\b/i;
const UNCONJUGATED_BE_GOING_TO_RE = /\bbe\s+going\s+to\b/i;
const MISSING_TO_AFTER_GOING_RE =
  /(?:\b(?:am|is|are|isn't|aren't)|[a-z]+'(?:m|s|re))\s+(?:not\s+)?going\s+(?!to\b)(?:[a-z]{2,})\b/i;

const FUTURE_MODAL_FOR_TIMETABLE_RE = /\b(?:will|won't|going\s+to)\b|[a-z]+'ll\b/i;
const TIMETABLE_SUBJECT_RE =
  /\b(flight|train|bus|plane|movie|film|class|exam|lesson|concert|show|shop|store|library|museum|match|game|meeting)\b/i;
const TIMETABLE_VERB_RE =
  /\b(leaves?|departs?|arrives?|begins?|starts?|opens?|closes?|ends?|finishes?)\b/i;

const WILL_CUE_RE =
  /\b(tomorrow|next\s+\w+|tonight|soon|later|maybe|perhaps|probably|i\s+think|i\s+guess|i'm\s+not\s+sure|forgot|promise|really|now)\b/i;
const PLAN_CUE_RE =
  /\b(tomorrow|next\s+\w+|tonight|this\s+(?:weekend|evening|afternoon|friday|monday|week|month)|decided|planned|bought|look|clouds)\b/i;
const TIMETABLE_TIME_RE =
  /\b(at\s+\d{1,2}(?::\d{2})?|tomorrow|tonight|next\s+\w+|on\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?|this\s+(?:evening|afternoon|weekend))\b/i;

const BASE_ING_VERBS = new Set([
  "bring", "sing", "ring", "spring", "swing", "sting", "cling", "fling", "sling", "wring",
]);
const BASE_ED_VERBS = new Set([
  "need", "feed", "seed", "bleed", "speed", "breed", "heed", "succeed", "proceed", "exceed", "shed", "embed",
]);
const BASE_S_ALLOW = new Set([
  "always", "sometimes", "perhaps", "never", "focus", "plus", "this", "us", "yes",
]);

function isInflectedVerbWord(word: string | undefined): boolean {
  if (!word) return false;
  const w = word.toLowerCase();
  if (w.endsWith("ing") && w.length > 4 && !BASE_ING_VERBS.has(w)) return true;
  if (w.endsWith("ed") && w.length > 3 && !BASE_ED_VERBS.has(w)) return true;
  if (w.endsWith("s") && w.length > 2 && !w.endsWith("ss") && !BASE_S_ALLOW.has(w)) return true;
  return false;
}

function hasAnyCue(lower: string, field: RetrievalPromptField, fallback: RegExp): boolean {
  if (field.requiredCues.some((cue) => lower.includes(cue.toLowerCase()))) return true;
  return fallback.test(lower);
}

/** بررسی ساختاری آفلاین یک جملهٔ بازیابی آینده ساده (`future-will` / `future-going-to` / `future-timetable`) */
export function checkFutureSimpleRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks: RetrievalCheckItem[] = [];

  if (field.targetTense === "future-will") {
    const hasWill = WILL_MARKER_RE.test(lower);
    const afterWord = lower.match(AFTER_WILL_WORD_RE)?.[1];
    const hasBadForm = WILL_TO_VERB_RE.test(lower) || isInflectedVerbWord(afterWord);
    const hasCue = hasAnyCue(lower, field, WILL_CUE_RE);
    checks.push(
      {
        id: "will-marker",
        labelFa: "حضور will / 'll / won't",
        passed: hasWill,
        severity: hasWill ? "pass" : "hint",
        feedbackFa: hasWill
          ? "ساختار will / 'll / won't برای تصمیم لحظه‌ای یا حدس شخصی در جمله به کار رفته است."
          : "برای این جمله از ساختار will / 'll یا won't استفاده کنید (مثلاً I think I will call him tomorrow).",
      },
      {
        id: "will-base-verb",
        labelFa: "فعل ساده (V1) بعد از will",
        passed: hasWill && !hasBadForm,
        severity: hasWill && !hasBadForm ? "pass" : "hint",
        feedbackFa: hasBadForm
          ? "بعد از will هرگز to یا پسوندهای -s / -ing / -ed نیاورید؛ فقط شکل سادهٔ فعل (V1) درست است."
          : hasWill
            ? "شکل فعل بعد از will ساده و استاندارد به نظر می‌رسد."
            : "ابتدا will و سپس شکل سادهٔ فعل (V1) را بنویسید.",
      },
      {
        id: "will-cue",
        labelFa: "نشانهٔ تصمیم لحظه‌ای، حدس یا آینده",
        passed: hasCue,
        severity: hasCue ? "pass" : "hint",
        feedbackFa: hasCue
          ? "نشانهٔ بافتی یا قید زمان آینده (مانند maybe / I think / tomorrow / next week) در جمله هست."
          : "پیشنهاد: نشانه‌ای مانند maybe، I think، tomorrow یا next week برای شفاف شدن بافت اضافه کنید.",
      },
    );
  } else if (field.targetTense === "future-going-to") {
    const match = lower.match(PROPER_GOING_TO_RE) ?? lower.match(QUESTION_GOING_TO_RE);
    const hasProper = Boolean(match);
    const unconjugatedBe = UNCONJUGATED_BE_GOING_TO_RE.test(lower);
    const missingTo = !hasProper && MISSING_TO_AFTER_GOING_RE.test(lower);
    const missingBe = !hasProper && !unconjugatedBe && /\bgoing\s+to\b/i.test(lower);
    const badVerb = hasProper && isInflectedVerbWord(match?.[1]);
    const hasCue = hasAnyCue(lower, field, PLAN_CUE_RE);

    const formFeedback = hasProper && !badVerb
      ? "ساختار am/is/are + going to + V1 برای برنامهٔ ازپیش‌تعیین‌شده به‌درستی به کار رفته است."
      : unconjugatedBe
        ? "کلمهٔ be را صرف‌نشده رها نکنید؛ متناسب با فاعل از am / is / are پیش از going to استفاده کنید."
        : missingBe
          ? "فعل کمکی am / is / are پیش از going to جا افتاده است."
          : missingTo
            ? "کلمهٔ to بین going و فعل اصلی جا افتاده است (am/is/are + going to + V1)."
            : badVerb
              ? "بعد از going to همیشه شکل سادهٔ فعل (V1) می‌آید؛ پسوند اضافی را بردارید."
              : "برای بیان قصد و برنامهٔ قطعی از الگوی am/is/are + going to + V1 استفاده کنید.";

    checks.push(
      {
        id: "going-to-form",
        labelFa: "ساختار am/is/are + going to + V1",
        passed: hasProper && !badVerb,
        severity: hasProper && !badVerb ? "pass" : "hint",
        feedbackFa: formFeedback,
      },
      {
        id: "going-to-cue",
        labelFa: "قید زمان یا نشانهٔ برنامهٔ آینده",
        passed: hasCue,
        severity: hasCue ? "pass" : "hint",
        feedbackFa: hasCue
          ? "قید زمان آینده یا نشانهٔ قصد قبلی در جمله مشخص است."
          : "پیشنهاد: قید زمانی مانند next week، tomorrow یا tonight برای زمان برنامه اضافه کنید.",
      },
    );
  } else {
    const noFutureModal = !FUTURE_MODAL_FOR_TIMETABLE_RE.test(lower);
    const hasScheduleVerbOrSubject =
      TIMETABLE_VERB_RE.test(lower) && (TIMETABLE_SUBJECT_RE.test(lower) || /\b(?:does|do)\b/i.test(lower));
    const hasTimeCue = hasAnyCue(lower, field, TIMETABLE_TIME_RE);

    checks.push(
      {
        id: "timetable-simple-present",
        labelFa: "استفاده از حال ساده بدون will / going to",
        passed: noFutureModal,
        severity: noFutureModal ? "pass" : "hint",
        feedbackFa: noFutureModal
          ? "به‌درستی از will و going to برای جدول زمانی رسمی پرهیز کرده‌اید."
          : "برای ساعت رسمی حرکت قطار، پرواز، فیلم یا کلاس از حال ساده استفاده کنید نه will یا going to.",
      },
      {
        id: "timetable-schedule-pattern",
        labelFa: "موضوع و فعل جدول زمانی رسمی",
        passed: hasScheduleVerbOrSubject,
        severity: hasScheduleVerbOrSubject ? "pass" : "hint",
        feedbackFa: hasScheduleVerbOrSubject
          ? "واژهٔ برنامهٔ زمان‌بندی‌شده (مانند train / flight / class / movie) با فعل زمان حال ساده هماهنگ است."
          : "از یک برنامهٔ رسمی (flight / train / bus / class / movie) همراه فعل حال ساده (leaves / starts / begins / opens) استفاده کنید.",
      },
      {
        id: "timetable-time-cue",
        labelFa: "ساعت یا قید زمان آینده",
        passed: hasTimeCue,
        severity: hasTimeCue ? "pass" : "hint",
        feedbackFa: hasTimeCue
          ? "ساعت رسمی یا قید زمان آینده (مانند at 7:00 / tomorrow / tonight) در جمله دیده می‌شود."
          : "پیشنهاد: ساعت یا قید زمان آینده (مثل at 7:00 tomorrow یا tonight) را به جمله اضافه کنید.",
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
