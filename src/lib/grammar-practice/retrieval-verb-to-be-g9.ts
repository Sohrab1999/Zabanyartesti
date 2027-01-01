/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-1-2] (فعل to be در حال و گذشته — پایه نهم).
 * بخش ۱: بیان وضعیت خود در حال (I am / I'm) و گذشته (I was).
 * بخش ۲: بیان وضعیت دوستان/جمع در حال (are) و گذشته (were).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG912FriendsAreWere,
  analyzeG912SelfAmWas,
  detectIWereInPastError,
  detectMixingPresentAndPastBeError,
  detectPluralSingularBeMismatchError,
  detectUsingDidOrDoWithToBeError,
} from "./verb-to-be-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseToBeError(text: string): string | undefined {
  if (detectIWereInPastError(text)) {
    return "در گذشته ساده، was گذشتهٔ am است؛ پس به جای I were حتماً بنویسید I was.";
  }
  if (detectUsingDidOrDoWithToBeError(text)) {
    return "فعل to be هرگز با do / does / did به کار نمی‌رود؛ خود am/is/are/was/were را منفی یا سؤالی کنید.";
  }
  if (detectMixingPresentAndPastBeError(text)) {
    return "قید زمان جمله با زمان فعل to be سازگار نیست (today/now با am/is/are و yesterday/last night با was/were).";
  }
  if (detectPluralSingularBeMismatchError(text)) {
    return "تطابق فاعل و فعل to be را بررسی کنید: they/we/you/friends -> are / were و I/he/she/it -> was.";
  }
  return undefined;
}

function checkSelfAmWas(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG912SelfAmWas(trimmed);
  const specificErr = diagnoseToBeError(trimmed);
  return [
    mkCheck(
      "g9-1-2-self-am",
      "بیان وضعیت امروز خود با شکل حال فعل to be (I am / I'm)",
      a.hasSelfPresentAm,
      "بخش زمان حال با عبارت I am / I'm به‌درستی نوشته شده است.",
      "مکان یا وضعیت امروز خودتان را با I am یا I'm بنویسید؛ مثلاً I am at school today.",
    ),
    mkCheck(
      "g9-1-2-self-was",
      "بیان وضعیت دیروز خود با شکل گذشتهٔ درست (I was)",
      a.hasSelfPastWas,
      "گذشتهٔ I با شکل درست was به‌درستی به کار رفته است.",
      "وضعیت دیروز خودتان را با I was بنویسید (توجه: در گذشته برای I از was استفاده می‌شود، نه were).",
    ),
    mkCheck(
      "g9-1-2-self-clean",
      "تطابق زمانی و پرهیز از I were یا آوردن do/did با to be",
      a.hasNoToBeErrors,
      "صرف فعل to be و تطابق قید زمان در هر دو بخش کاملاً دقیق است.",
      specificErr ?? "تطابق قید زمان (today با am و yesterday با was) و سلامت جمله را بررسی کنید.",
    ),
  ];
}

function checkFriendsAreWere(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG912FriendsAreWere(trimmed);
  const specificErr = diagnoseToBeError(trimmed);
  return [
    mkCheck(
      "g9-1-2-friends-are",
      "بیان وضعیت جمع در حال ساده با شکل درست are",
      a.hasPluralPresentAre,
      "شکل حال جمع (are) به‌درستی برای دوستان به کار رفته است.",
      "دربارهٔ وضعیت امروز دوستانتان با My friends are ... یا They are ... بنویسید.",
    ),
    mkCheck(
      "g9-1-2-friends-were",
      "بیان وضعیت جمع در گذشته ساده با شکل درست were",
      a.hasPluralPastWere,
      "شکل گذشتهٔ جمع (were) به‌درستی به کار رفته است.",
      "دربارهٔ وضعیت دیروز دوستانتان با they were ... یا my friends were ... بنویسید.",
    ),
    mkCheck(
      "g9-1-2-friends-clean",
      "سلامت دستوری (نبود they was یا did در کنار to be)",
      a.hasNoToBeErrors,
      "تطابق فاعل جمع با are/were و قید زمان کاملاً درست است.",
      specificErr ?? "بررسی کنید برای جمع در حال از are و در گذشته از were بدون do/did استفاده کرده باشید.",
    ),
  ];
}

export function checkVerbToBeG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-1-2-friends-are-were"
      ? checkFriendsAreWere(trimmed)
      : checkSelfAmWas(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
