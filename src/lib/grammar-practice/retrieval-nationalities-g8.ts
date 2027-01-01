/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g8-1-1]` (بیان ملیت‌ها — پایه هشتم).
 * دو جمله دربارهٔ بیان کشور مبدأ (`be + from + Country`) و بیان ملیت بدون `from` (`be + Nationality`).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG811CountrySentence,
  analyzeG811NationalitySentence,
  detectCountryNationalitySwapError,
  detectFromWithNationalityError,
  detectMissingFromBeforeCountryError,
  detectToBeOrCapitalNationalityError,
} from "./nationalities-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkCountrySentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG811CountrySentence(trimmed);
  const fromNat = detectFromWithNationalityError(trimmed);
  const missingFrom = detectMissingFromBeforeCountryError(trimmed);
  const toBeOrCase = detectToBeOrCapitalNationalityError(trimmed);
  return [
    mkCheck(
      "g8-1-1-country-from",
      "ساختار درست فعل to be + from + نام کشور با حرف بزرگ",
      a.hasBeAndFromWithCapitalCountry,
      "فعل to be و حرف اضافهٔ from پیش از نام کشور با حرف بزرگ به‌درستی به کار رفته‌اند.",
      fromNat
        ? "پس از from باید نام کشور (مانند Iran یا France) بیاید، نه صفت ملیت (مانند Iranian یا French)."
        : "برای بیان کشور، از الگوی Subject + am/is/are + from + Country با حرف بزرگ استفاده کنید (مانند She is from France.).",
    ),
    mkCheck(
      "g8-1-1-country-no-err",
      "مطابقت فاعل و فعل to be، بزرگ‌نویسی کشور و پرهیز از صفت ملیت بعد از from",
      a.avoidsNationalityAfterFromAndAgreementErrors,
      "توافق فعل to be با فاعل، حرف بزرگ نام کشور و ساختار from + کشور کاملاً دقیق است.",
      missingFrom
        ? "قبل از نام کشور حتماً حرف اضافهٔ from را بیاورید (She is from Spain، نه She is Spain)."
        : toBeOrCase
          ? "مطابقت am/is/are با فاعل و بزرگ بودن حرف اول نام کشور (مانند Iran, Brazil) را بررسی کنید."
          : "صورت درست کشور را پس از from بدون تغییر به صورت ملیت بنویسید.",
    ),
    mkCheck(
      "g8-1-1-country-complete",
      "کامل بودن جملهٔ بیان کشور مبدأ (حداقل ۴ واژه)",
      a.hasCompleteOriginSentence,
      "جملهٔ کامل و استانداردی برای بیان کشور مبدأ نوشته‌اید.",
      "یک جملهٔ کامل حداقل ۴کلمه‌ای بنویسید؛ مثلاً She is from Spain. یا I am from Iran.",
    ),
  ];
}

function checkNationalitySentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG811NationalitySentence(trimmed);
  const hasFrom = /\bfrom\b/i.test(trimmed);
  const swapErr = detectCountryNationalitySwapError(trimmed);
  const toBeOrCase = detectToBeOrCapitalNationalityError(trimmed);
  return [
    mkCheck(
      "g8-1-1-nat-no-from",
      "کاربرد فعل to be + صفت ملیت با حرف بزرگ و بدون from",
      a.hasBeWithCapitalNationality,
      "صفت ملیت با حرف بزرگ و همراه با فعل to be (و بدون from) به‌درستی نوشته شده است.",
      hasFrom
        ? "برای بیان ملیت نباید از from استفاده کنید؛ مثلاً بنویسید She is Spanish. (نه She is from Spanish)."
        : "جمله‌ای با Subject + am/is/are + صفت ملیت با حرف بزرگ بنویسید (مانند They are Chinese.).",
    ),
    mkCheck(
      "g8-1-1-nat-no-err",
      "درستی صورت صفت ملیت، مطابقت to be و بزرگ‌نویسی حرف اول ملیت",
      a.avoidsFromAndAgreementErrors,
      "صفت ملیت، مطابقت فعل to be و حذف کامل from کاملاً مطابق درسنامه رعایت شده‌اند.",
      hasFrom
        ? "هنگام استفاده از صفت ملیت (Iranian, Spanish, Chinese) کلمهٔ from را حذف کنید."
        : swapErr
          ? "شکل صحیح صفت ملیت را بررسی کنید (France ← French، China ← Chinese، Spain ← Spanish، Brazil ← Brazilian)."
          : toBeOrCase
            ? "حرف اول صفت ملیت باید بزرگ باشد (Iranian, French) و فعل to be با فاعل هماهنگ باشد."
            : "جمله را با ساختار Subject + be + Nationality بازبینی کنید.",
    ),
    mkCheck(
      "g8-1-1-nat-complete",
      "کامل بودن جملهٔ بیان ملیت (حداقل ۳ واژه)",
      a.hasCompleteNationalitySentence,
      "جملهٔ کامل و معناداری برای بیان ملیت نوشته شده است.",
      "یک جملهٔ کامل بنویسید؛ مثلاً They are Chinese. یا She is Spanish.",
    ),
  ];
}

export function checkNationalitiesG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-1-1-nationality-sentence"
      ? checkNationalitySentence(trimmed)
      : checkCountrySentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
