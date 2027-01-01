/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-2-1] (زمان حال ساده — پایه هشتم).
 * بخش ۱: عادت روزانه دربارهٔ خود با جایگاه درست usually؛ بخش ۲: عادت روزانه دربارهٔ سوم شخص مفرد با فعل -s/-es/-ies.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG821SelfHabitSentence,
  analyzeG821ThirdPersonHabitSentence,
  detectAddingSToPluralVerbError,
  detectMissingSForSingularNameError,
  detectPresentContinuousForHabitError,
  detectUsuallyAfterVerbOrYSpellingError,
} from "./simple-present-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkSelfHabit(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG821SelfHabitSentence(trimmed);
  const contErr = detectPresentContinuousForHabitError(trimmed);
  const advOrSErr = detectUsuallyAfterVerbOrYSpellingError(trimmed) || detectAddingSToPluralVerbError(trimmed);
  return [
    mkCheck(
      "g8-2-1-self-usually",
      "جایگاه درست قید usually پیش از فعل ساده با فاعل I",
      a.startsWithIUsuallyAndBaseVerb,
      "ساختار I usually + فعل ساده به‌درستی در ابتدای جمله نوشته شده است.",
      "جمله را با I usually و یک فعل ساده آغاز کنید؛ مثلاً I usually read books in the morning.",
    ),
    mkCheck(
      "g8-2-1-self-no-err",
      "پرهیز از حال استمراری، پسوند -s با ضمیر I و پس‌افتادن usually",
      a.avoidsContinuousAndThirdPersonS,
      "فعل ساده بدون -s، جایگاه قید usually و زمان حال ساده به‌درستی رعایت شده‌اند.",
      contErr
        ? "برای عادت روزانه با usually از حال استمراری (am + V-ing) استفاده نکنید؛ فعل ساده بیاورید."
        : advOrSErr
          ? "قید usually پیش از فعل اصلی می‌آید (I usually read) و ضمیر I فعل بدون s می‌گیرد."
          : "جمله را با حال ساده و قید usually پیش از فعل اصلی بازبینی کنید.",
    ),
    mkCheck(
      "g8-2-1-self-complete",
      "کامل بودن جملهٔ عادت روزانه (حداقل ۴ واژه)",
      a.hasCompleteRoutineSentence,
      "جملهٔ کامل و معناداری دربارهٔ عادت روزانهٔ خود نوشته‌اید.",
      "جملهٔ کامل‌تری (حداقل ۴ واژه) بنویسید؛ مثلاً I usually read the newspaper in the morning.",
    ),
  ];
}

function checkThirdPersonHabit(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG821ThirdPersonHabitSentence(trimmed);
  const missingS = detectMissingSForSingularNameError(trimmed);
  const contErr = detectPresentContinuousForHabitError(trimmed);
  const yOrAdvErr = detectUsuallyAfterVerbOrYSpellingError(trimmed);
  return [
    mkCheck(
      "g8-2-1-3p-verb-s",
      "فاعل سوم شخص مفرد (مانند My friend / Ali / Sara) همراه با فعل دارای -s / -es / -ies",
      a.hasThirdPersonSubjectAndInflectedVerb,
      "فاعل سوم شخص مفرد و فعل صرف‌شده با پسوند سوم شخص به‌درستی به کار رفته‌اند.",
      missingS
        ? "برای فاعل سوم شخص مفرد (My friend / Ali / He / She) افزودن -s یا -es/-ies به پایان فعل الزامی است."
        : "جمله را با یک فاعل سوم شخص مفرد و فعل -s/-es/-ies دار بنویسید (مانند My friend studies every day.).",
    ),
    mkCheck(
      "g8-2-1-3p-cue-tense",
      "همراهی نشانهٔ تکرار (every day / usually / in the morning) و زمان حال ساده",
      a.hasHabitTimeCueAndSimplePresent,
      "نشانهٔ عادت روزانه و زمان حال ساده (بدون حال استمراری یا خطای املای -ies) دقیق رعایت شده است.",
      contErr
        ? "برای عادت روزانه با every day از حال استمراری (is + V-ing) استفاده نکنید."
        : yOrAdvErr
          ? "در افعالی مانند study پیش از افزودن es حرف y به i تبدیل می‌شود (studies) و قید usually پیش از فعل می‌آید."
          : "یک نشانهٔ عادت مانند every day یا usually به جمله اضافه کنید و از حال ساده استفاده کنید.",
    ),
    mkCheck(
      "g8-2-1-3p-complete",
      "کامل بودن جملهٔ عادت سوم شخص مفرد (حداقل ۴ واژه)",
      a.hasCompleteHabitSentence,
      "جملهٔ کامل و معناداری دربارهٔ عادت روزانهٔ یک شخص سوم مفرد نوشته شده است.",
      "یک جملهٔ کامل بنویسید؛ مثلاً Ali takes a shower every day. یا My friend plays football every day.",
    ),
  ];
}

export function checkSimplePresentG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-2-1-third-person-habit"
      ? checkThirdPersonHabit(trimmed)
      : checkSelfHabit(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
