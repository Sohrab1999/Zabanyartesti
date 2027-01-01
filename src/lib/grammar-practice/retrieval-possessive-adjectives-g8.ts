/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-3-1] (صفت‌های ملکی — پایه هشتم).
 * بخش ۱: جفت‌جمله با مالک They (They have ... Their ... is/are ...).
 * بخش ۲: جفت‌جمله با مالک He و اسم جمع/مفرد (He has ... His ... are/is ... بدون تلهٔ Their یا Her).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG831HePluralPair,
  analyzeG831TheyPair,
  detectChoosingTheirForPluralObjectError,
  detectHisHerGenderSwapError,
  detectStandalonePossessiveAdjError,
  detectSubjectPronounInsteadOfPossessiveError,
} from "./possessive-adjectives-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkTheyPair(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG831TheyPair(trimmed);
  const subjErr = detectSubjectPronounInsteadOfPossessiveError(trimmed);
  const standErr = detectStandalonePossessiveAdjError(trimmed);
  return [
    mkCheck(
      "g8-3-1-they-lead",
      "آغاز جفت‌جمله با مالک They (ساختار They have ...)",
      a.hasOwnerLeadSentence,
      "جملهٔ نخست با مالک They have به‌درستی نوشته شده است.",
      "ابتدا جملهٔ مالک را با They have ... بنویسید؛ مثلاً They have a house.",
    ),
    mkCheck(
      "g8-3-1-they-poss",
      "کاربرد صفت ملکی متناظر Their پیش از اسم در جملهٔ دوم",
      a.hasCorrectPossessiveBeforeNoun,
      "صفت ملکی Their پیش از اسم و همراه فعل مناسب به‌درستی به کار رفته است.",
      subjErr
        ? "پیش از اسم نباید ضمیر فاعلی (They) بیاورید؛ از صفت ملکی Their استفاده کنید."
        : "در جملهٔ دوم، صفت ملکی Their را دقیقاً پیش از اسم بیاورید (مثلاً Their house is big.).",
    ),
    mkCheck(
      "g8-3-1-they-clean",
      "پرهیز از صفت ملکی تنها در پایان جمله و خطای ضمیر فاعلی",
      a.hasNoPossessiveErrors,
      "ساختار صفت ملکی پیش از اسم کاملاً استاندارد و بدون خطا است.",
      standErr
        ? "صفت ملکی به‌تنهایی در آخر جمله نمی‌آید و حتماً باید پیش از یک اسم بنشیند."
        : "دقت کنید که در جملهٔ دوم صفت ملکی Their دقیقاً پیش از اسم مملوک آمده باشد.",
    ),
  ];
}

function checkHePluralPair(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG831HePluralPair(trimmed);
  const theirErr = detectChoosingTheirForPluralObjectError(trimmed);
  const swapErr = detectHisHerGenderSwapError(trimmed);
  const subjErr = detectSubjectPronounInsteadOfPossessiveError(trimmed);
  return [
    mkCheck(
      "g8-3-1-he-lead",
      "آغاز جفت‌جمله با مالک مفرد مذکر (ساختار He has ...)",
      a.hasOwnerLeadSentence,
      "جملهٔ نخست با مالک He has به‌درستی آغاز شده است.",
      "ابتدا جملهٔ مالک را با He has ... بنویسید؛ مثلاً He has two books.",
    ),
    mkCheck(
      "g8-3-1-he-poss",
      "انتخاب صفت ملکی His پیش از اسم (حتی برای مملوک جمع)",
      a.hasCorrectPossessiveBeforeNoun,
      "صفت ملکی His بر اساس مالک (He) پیش از اسم به‌درستی به کار رفته است.",
      theirErr
        ? "جمع بودن شیء باعث انتخاب their نمی‌شود؛ چون مالک He است باید His بنویسید."
        : swapErr
          ? "مالک جمله He (مذکر) است؛ به جای her از his استفاده کنید."
          : "در جملهٔ دوم صفت ملکی His را پیش از اسم بیاورید (مثلاً His books are new.).",
    ),
    mkCheck(
      "g8-3-1-he-clean",
      "پرهیز از ضمیر فاعلی پیش از اسم، تلهٔ their و صفت ملکی تنها",
      a.hasNoPossessiveErrors,
      "مطابقت مالک و صفت ملکی His و جایگاه پیش از اسم کاملاً دقیق است.",
      subjErr
        ? "پیش از اسم به جای ضمیر فاعلی He از صفت ملکی His استفاده کنید."
        : "صفت ملکی باید مطابق مالک (He ← His) و حتماً پیش از یک اسم نوشته شود.",
    ),
  ];
}

export function checkPossessiveAdjectivesG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-3-1-he-plural-pair"
      ? checkHePluralPair(trimmed)
      : checkTheyPair(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
