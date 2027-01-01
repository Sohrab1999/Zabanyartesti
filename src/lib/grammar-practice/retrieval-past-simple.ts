/**
 * بررسی‌کنندهٔ ساختاری آفلاین برای تمرین بازیابی ۳ جمله‌ای زمان گذشته ساده (مبحث r2).
 * یک جملهٔ مثبت، یک جملهٔ منفی و یک جملهٔ سؤالی با افعال بی‌قاعدهٔ جدول کتاب.
 */

import {
  findIrregularBaseVerbsUsed,
  findIrregularPastVerbsUsed,
  findRegularizedIrregulars,
  hasDidWithPastVerb,
} from "./irregular-verb-detector";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const PAST_CUE_RE =
  /\b(yesterday|last\s+(?:night|week|month|year|friday|monday|summer|winter|weekend)|ago|in\s+(?:19|20)\d{2})\b/i;

const DID_WITH_BE_OR_ADJ_RE =
  /\b(?:did|didn't|did not)\s+(?:(?:i|you|he|she|it|we|they)\s+)?(?:was|were|be|am|is|are|tired|ready|happy|sad|angry|hungry|late|sick|busy|at\s+home|in\s+the\s+park|interesting)\b/i;

const NEGATIVE_DID_RE = /\b(?:didn't|did not)\b/i;
const QUESTION_DID_RE = /^(?:(?:what|where|when|why|who|how(?:\s+\w+)?)\s+)?did\b/i;

export function checkPastSimpleRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks: RetrievalCheckItem[] = [];
  const regularized = findRegularizedIrregulars(lower);
  const didWithPast = hasDidWithPastVerb(lower);
  const didWithBe = DID_WITH_BE_OR_ADJ_RE.test(lower);
  const pastIrregulars = findIrregularPastVerbsUsed(lower);
  const baseIrregulars = findIrregularBaseVerbsUsed(lower);
  const hasPastCue = PAST_CUE_RE.test(lower);

  if (field.targetTense === "past-simple-affirmative") {
    const hasV2 = pastIrregulars.length > 0 && regularized.length === 0;
    checks.push({
      id: "irregular-v2",
      labelFa: "استفاده از شکل دوم (V2) فعل بی‌قاعده",
      passed: hasV2,
      severity: hasV2 ? "pass" : "hint",
      feedbackFa:
        regularized.length > 0
          ? `فعل «${regularized[0]}» بی‌قاعده است و با -ed ساخته نمی‌شود؛ شکل دوم آن را از جدول افعال بی‌قاعده بنویسید.`
          : hasV2
            ? `شکل دوم فعل بی‌قاعده (${pastIrregulars[0]}) به‌درستی در جملهٔ مثبت به کار رفته است.`
            : "پیشنهاد: در این جملهٔ مثبت از شکل دوم یکی از افعال بی‌قاعده (مانند ate، went، drank یا bought) استفاده کنید.",
    });

    checks.push({
      id: "past-cue",
      labelFa: "نشانهٔ زمان گذشته",
      passed: hasPastCue,
      severity: hasPastCue ? "pass" : "hint",
      feedbackFa: hasPastCue
        ? "نشانهٔ زمان گذشته (مانند yesterday / last ... / ago) جمله را شفاف کرده است."
        : "پیشنهاد: افزودن یک قید زمان گذشته مانند yesterday، last night یا two days ago جمله را کامل‌تر می‌کند.",
    });
  } else if (field.targetTense === "past-simple-negative") {
    const hasNeg = NEGATIVE_DID_RE.test(lower);
    checks.push({
      id: "didnt-structure",
      labelFa: "ساختار منفی didn't / did not",
      passed: hasNeg && !didWithBe,
      severity: hasNeg && !didWithBe ? "pass" : "hint",
      feedbackFa: didWithBe
        ? "کنار صفت، مکان یا was/were از didn't استفاده نکنید؛ از wasn't / weren't استفاده کنید."
        : hasNeg
          ? "ساختار منفی گذشته ساده (didn't / did not) به‌درستی به کار رفته است."
          : "برای منفی کردن فعل اصلی در گذشته ساده از didn't یا did not قبل از شکل سادهٔ فعل استفاده کنید.",
    });

    const cleanBaseAfterDid = hasNeg && !didWithPast && regularized.length === 0;
    checks.push({
      id: "v1-after-didnt",
      labelFa: "شکل سادهٔ فعل (V1) بعد از didn't",
      passed: cleanBaseAfterDid,
      severity: cleanBaseAfterDid ? "pass" : "hint",
      feedbackFa:
        regularized.length > 0
          ? `صورت «${regularized[0]}» نادرست است؛ بعد از didn't همیشه شکل سادهٔ فعل (V1) می‌آید.`
          : didWithPast
            ? "بعد از didn't فعل اصلی نباید دوباره به شکل گذشته (V2 یا -ed) برود؛ آن را به V1 برگردانید."
            : hasNeg
              ? "فعل پس از didn't بدون صرف مضاعف و به‌صورت ساده آمده است."
              : "ابتدا didn't و سپس شکل سادهٔ فعل را بنویسید (مثلاً didn't go).",
    });

    const usesIrregular = baseIrregulars.length > 0;
    checks.push({
      id: "irregular-v1-neg",
      labelFa: "به‌کارگیری فعل بی‌قاعدهٔ جدول کتاب",
      passed: usesIrregular,
      severity: usesIrregular ? "pass" : "hint",
      feedbackFa: usesIrregular
        ? `فعل بی‌قاعدهٔ «${baseIrregulars[0]}» به‌شکل ساده در جملهٔ منفی استفاده شده است.`
        : "پیشنهاد: از یکی از افعال بی‌قاعدهٔ جدول کتاب (مانند go، eat، drink، buy یا see) به شکل ساده استفاده کنید.",
    });
  } else {
    const hasQDid = QUESTION_DID_RE.test(lower);
    checks.push({
      id: "did-question-structure",
      labelFa: "ساختار پرسشی Did + فاعل + V1",
      passed: hasQDid && !didWithBe,
      severity: hasQDid && !didWithBe ? "pass" : "hint",
      feedbackFa: didWithBe
        ? "برای صفت، مکان یا حالت (مانند tired یا at home) به جای Did از Was / Were استفاده کنید."
        : hasQDid
          ? "شروع پرسشی با Did به‌درستی رعایت شده است."
          : "برای ساخت جملهٔ پرسشی با فعل اصلی در گذشته ساده، جمله را با Did (یا کلمهٔ پرسشی + did) آغاز کنید.",
    });

    const cleanBaseAfterDid = hasQDid && !didWithPast && regularized.length === 0;
    checks.push({
      id: "v1-after-did-q",
      labelFa: "شکل سادهٔ فعل (V1) پس از Did",
      passed: cleanBaseAfterDid,
      severity: cleanBaseAfterDid ? "pass" : "hint",
      feedbackFa:
        regularized.length > 0
          ? `صورت «${regularized[0]}» نادرست است؛ پس از Did باید شکل سادهٔ فعل (V1) بیاید.`
          : didWithPast
            ? "نشانهٔ زمان گذشته را Did گرفته است؛ فعل اصلی باید به شکل ساده (V1) برگردد (مثلاً Did she drink)."
            : hasQDid
              ? "فعل اصلی پس از Did به‌درستی به شکل ساده (V1) آمده است."
              : "پس از Did و فاعل، شکل سادهٔ فعل را قرار دهید (مثلاً Did you buy ...?).",
    });

    const usesIrregular = baseIrregulars.length > 0;
    checks.push({
      id: "irregular-v1-q",
      labelFa: "به‌کارگیری فعل بی‌قاعدهٔ جدول کتاب",
      passed: usesIrregular,
      severity: usesIrregular ? "pass" : "hint",
      feedbackFa: usesIrregular
        ? `فعل بی‌قاعدهٔ «${baseIrregulars[0]}» به‌شکل ساده در پرسش استفاده شده است.`
        : "پیشنهاد: در این پرسش یکی از افعال بی‌قاعدهٔ کتاب (مانند drink، go، eat، write یا take) را به شکل ساده به کار ببرید.",
    });
  }

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
