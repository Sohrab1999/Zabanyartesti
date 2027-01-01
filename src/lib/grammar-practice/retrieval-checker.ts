/**
 * بررسی‌کنندهٔ ساختاری آفلاین و کمکی برای تمرین بازیابی دو جمله‌ای پایان مبحث.
 * کاملاً قاعده‌محور، محترمانه و بدون قفل کردن مسیر یادگیری.
 */

import { normalizeApostrophesAndSpaces } from "./normalizer";
import { dispatchRetrievalByPrefix } from "./retrieval-dispatch";
import type { RetrievalPromptField } from "./types";

export interface RetrievalCheckItem {
  id: string;
  labelFa: string;
  passed: boolean;
  severity: "pass" | "hint";
  feedbackFa: string;
}

export interface RetrievalSentenceFeedback {
  fieldId: string;
  sentence: string;
  isReady: boolean;
  checks: readonly RetrievalCheckItem[];
  disclaimerFa: string;
}

const RETRIEVAL_DISCLAIMER_FA =
  "این بررسی ساختاریِ کمکی صرفاً برای تثبیت شخصی شماست و معیار قفل‌کننده یا نمره‌گذار نهایی نیست.";

const HABIT_CUE_RE =
  /\b(on (?:fridays?|mondays?|tuesdays?|wednesdays?|thursdays?|saturdays?|sundays?|weekends?)|every\s+\w+|each\s+\w+|always|usually|often|sometimes|never|rarely|seldom|hardly ever)\b/i;

const MOMENT_CUE_RE =
  /\b(at the moment|right now|at the present|at present|now|currently|listen|look)\b/i;

const NON_VERB_S_WORDS = new Set([
  "always", "sometimes", "fridays", "mondays", "tuesdays", "wednesdays", "thursdays",
  "saturdays", "sundays", "weekends", "bus", "gas", "class", "tennis", "chess", "dress",
  "news", "physics", "maths", "friends", "parents", "books", "games", "his", "this",
  "us", "yes", "its", "hers", "ours", "yours", "theirs", "mrs", "ms", "as",
]);

const NON_PARTICIPLE_ING_WORDS = new Set([
  "morning", "evening", "thing", "nothing", "something", "everything", "anything",
  "boring", "interesting", "exciting", "amazing", "tiring", "surprising", "during",
  "spring", "building", "wedding", "meeting", "king", "ring", "wing", "ceiling",
  "bring", "sing", "sting", "swing", "cling", "fling", "sling", "string", "wring",
]);

function hasDoubleInflectionWithDoes(text: string): boolean {
  const re = /\b(?:does|doesn't|does not)\s+(?:[a-z]+\s+){0,2}([a-z]{2,}s)\b/gi;
  let match: RegExpExecArray | null = re.exec(text);
  while (match !== null) {
    if (!NON_VERB_S_WORDS.has(match[1]!.toLowerCase())) return true;
    match = re.exec(text);
  }
  return false;
}

function findParticipleIngWords(text: string): string[] {
  return (text.toLowerCase().match(/\b[a-z]{2,}ing\b/g) ?? []).filter((w) => !NON_PARTICIPLE_ING_WORDS.has(w));
}

function hasBePlusIng(text: string): boolean {
  const re = /\b(?:am|is|are|isn't|aren't|[a-z]+'(?:m|s|re))\s+(?:not\s+)?(?:(?:still|just|currently|now|always)\s+)?([a-z]{2,}ing)\b/gi;
  let match: RegExpExecArray | null = re.exec(text);
  while (match !== null) {
    if (!NON_PARTICIPLE_ING_WORDS.has(match[1]!.toLowerCase())) return true;
    match = re.exec(text);
  }
  return false;
}

function matchesRequiredCues(lower: string, field: RetrievalPromptField): boolean {
  if (field.requiredCues.some((cue) => lower.includes(cue.toLowerCase()))) return true;
  return field.targetTense === "present-simple" ? HABIT_CUE_RE.test(lower) : MOMENT_CUE_RE.test(lower);
}

/** بررسی ساختاری آفلاین یک جملهٔ آزاد بازیابی بر اساس زمان هدف */
export function checkRetrievalSentence(
  rawSentence: string,
  field: RetrievalPromptField,
): RetrievalSentenceFeedback {
  const sentence = normalizeApostrophesAndSpaces(rawSentence);
  const lower = sentence.toLowerCase();
  const wordCount = sentence ? sentence.split(/\s+/).length : 0;

  if (wordCount < 3) {
    return {
      fieldId: field.id, sentence, isReady: false, disclaimerFa: RETRIEVAL_DISCLAIMER_FA,
      checks: [{
        id: "min-length", labelFa: "ساختار جملهٔ کامل", passed: false, severity: "hint",
        feedbackFa: "برای بررسی بهتر، یک جملهٔ کامل انگلیسی (حداقل ۳ واژه با فاعل و فعل) بنویسید.",
      }],
    };
  }

  const delegated = dispatchRetrievalByPrefix(sentence, lower, field, RETRIEVAL_DISCLAIMER_FA);
  if (delegated) return delegated;

  const cuePassed = matchesRequiredCues(lower, field);
  const checks: RetrievalCheckItem[] = [];
  if (field.targetTense === "present-simple") {
    const doubleInflection = hasDoubleInflectionWithDoes(lower);
    const continuousClash = hasBePlusIng(lower);
    checks.push(
      {
        id: "habit-cue", labelFa: "نشانهٔ عادت یا تکرار", passed: cuePassed, severity: cuePassed ? "pass" : "hint",
        feedbackFa: cuePassed
          ? "نشانهٔ زمان عادت یا تکرار (مانند on Fridays / every / usually) به‌خوبی در جمله هست."
          : "پیشنهاد: یک نشانهٔ عادت مانند on Fridays، every day یا usually به جمله اضافه کنید.",
      },
      {
        id: "no-does-vs", labelFa: "نبود s اضافه بعد از does/doesn't", passed: !doubleInflection, severity: doubleInflection ? "hint" : "pass",
        feedbackFa: doubleInflection
          ? "بعد از does یا doesn't، فعل اصلی باید به شکل ساده (بدون s/es) بیاید."
          : "خطای صرف مضاعف با does/doesn't دیده نشد.",
      },
      {
        id: "no-continuous-clash", labelFa: "هماهنگی زمان حال ساده با قید عادت", passed: !continuousClash, severity: continuousClash ? "hint" : "pass",
        feedbackFa: continuousClash
          ? "ساختار am/is/are + V-ing برای لحظهٔ اکنون است؛ برای عادت‌های تکراری از حال ساده استفاده کنید."
          : "ساختار جمله با زمان حال ساده (عادت) هم‌خوانی دارد.",
      },
    );
  } else {
    const hasFullContinuous = hasBePlusIng(lower);
    const missingBe = !hasFullContinuous && findParticipleIngWords(lower).length > 0;
    checks.push(
      {
        id: "moment-cue", labelFa: "نشانهٔ لحظهٔ اکنون", passed: cuePassed, severity: cuePassed ? "pass" : "hint",
        feedbackFa: cuePassed
          ? "نشانهٔ زمان حال استمراری (مانند right now / at the moment / at present) در جمله هست."
          : "پیشنهاد: از نشانه‌ای مانند right now، at the moment، at present یا at the present استفاده کنید.",
      },
      {
        id: "be-plus-ing", labelFa: "ساختار am/is/are + V-ing", passed: hasFullContinuous, severity: hasFullContinuous ? "pass" : "hint",
        feedbackFa: hasFullContinuous
          ? "الگوی am/is/are + V-ing برای بیان کارِ در حال انجام به‌درستی به کار رفته است."
          : missingBe
            ? "فعل ing-دار دیده می‌شود، اما فعل کمکی am / is / are قبل از آن جا افتاده است."
            : "برای بیان کاری که همین الان در حال انجام است از الگوی am/is/are + V-ing استفاده کنید.",
      },
    );
  }

  return {
    fieldId: field.id, sentence, isReady: checks.every((c) => c.passed),
    checks, disclaimerFa: RETRIEVAL_DISCLAIMER_FA,
  };
}

/** بررسی هم‌زمان تمام جمله‌های تمرین بازیابی یک مبحث */
export function checkRetrievalSubmission(
  answers: Readonly<Record<string, string>>,
  fields: readonly RetrievalPromptField[],
): readonly RetrievalSentenceFeedback[] {
  return fields.map((field) => checkRetrievalSentence(answers[field.id] ?? "", field));
}
