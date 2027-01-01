/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-7-2]` (شماره تلفن و آدرس).
 * ارزیابی آدرس انگلیسی تازه و خوانش تک‌رقمی شماره تلفن ۷رقمی شامل صفر.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeEnglishAddressSentence,
  analyzeSevenDigitPhoneReading,
  detectMultiDigitPhoneReadingError,
  detectPersianAddressOrderError,
  detectStreetBeforeNameError,
} from "./phone-numbers-and-addresses";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function buildAddressChecks(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeEnglishAddressSentence(trimmed);
  const persianOrder = detectPersianAddressOrderError(trimmed);
  const streetBefore = detectStreetBeforeNameError(trimmed);

  const orderHint = persianOrder
    ? "ترتیب آدرس فارسی است؛ در انگلیسی باید از کوچک‌ترین واحد یعنی شماره پلاک شروع کنید (مانند 24 Azadi Street, Tehran.)."
    : "ابتدای آدرس را با شماره پلاک عددی آغاز کنید (مانند 24 در ابتدای 24 Azadi Street, Tehran.).";

  const streetHint = streetBefore
    ? "واژهٔ Street را قبل از نام خیابان نگذارید؛ نام خیابان اول می‌آید و سپس Street (مانند Azadi Street، نه Street Azadi)."
    : "نام خیابان را همراه با کلمهٔ Street بلافاصله پس از پلاک بنویسید (مانند 24 Azadi Street, Tehran.).";

  return [
    mkCheck(
      "g7-7-2-address-house-first",
      "آغاز آدرس با شماره پلاک (ترتیب کوچک به بزرگ)",
      a.startsWithHouseNumber,
      "آدرس به‌درستی از کوچک‌ترین واحد یعنی شماره پلاک آغاز شده است.",
      orderHint,
    ),
    mkCheck(
      "g7-7-2-address-street-after-name",
      "جایگاه درست Street پس از نام خیابان",
      a.hasStreetAfterName,
      "نام خیابان به‌درستی پیش از واژهٔ Street قرار گرفته است.",
      streetHint,
    ),
    mkCheck(
      "g7-7-2-address-area-last",
      "آمدن نام محله یا شهر در انتهای آدرس",
      a.hasDistrictOrCityAfterStreet,
      "بزرگ‌ترین واحد یعنی نام محله یا شهر در پایان آدرس پس از Street قرار گرفته است.",
      "در پایان آدرس پس از Street و ویرگول، نام محله یا شهر را بیاورید (مانند Tehran. یا Shiraz.).",
    ),
  ];
}

function buildPhoneChecks(trimmed: string): RetrievalCheckItem[] {
  const p = analyzeSevenDigitPhoneReading(trimmed);
  const hasMulti = detectMultiDigitPhoneReadingError(trimmed);

  const digitHint = hasMulti
    ? "در شماره تلفن انگلیسی نباید از اعداد چندرقمی مثل twenty یا eighty استفاده کنید؛ هر رقم را جداگانه بنویسید (مثلاً eight O four two nine O one)."
    : "تمام ارقام شماره تلفن را یک‌به‌یک با واژه‌های تک‌رقمی انگلیسی (one تا nine و O برای صفر) بنویسید.";

  const zeroPassMsg = p.usedZeroWordInsteadOfO
    ? "عدد صفر در شماره تلفن مشخص است؛ یادآوری آموزشی: در مکالمه و کتاب درسی به‌جای zero بیشتر از O (اُ) استفاده می‌کنیم."
    : "عدد صفر به‌درستی با O (یا oh) در خوانش شماره تلفن آمده است.";

  return [
    mkCheck(
      "g7-7-2-phone-single-digits",
      "خوانش تک‌رقمی بدون اعداد ده‌گان یا صدگان",
      p.onlySingleDigitWords,
      "همهٔ بخش‌ها به‌صورت تک‌رقمی و بدون ترکیب دو یا سه‌رقمی خوانده شده‌اند.",
      digitHint,
    ),
    mkCheck(
      "g7-7-2-phone-seven-digits",
      "کامل بودن شمار ۷ رقم به حروف انگلیسی",
      p.hasSevenDigits,
      "دقیقاً ۷ رقم شماره تلفن با واژه‌های انگلیسی به‌طور کامل نوشته شده است.",
      "شماره تلفن باید دقیقاً شامل ۷ واژهٔ رقم انگلیسی باشد (مانند eight - O - four - two - nine - O - one).",
    ),
    mkCheck(
      "g7-7-2-phone-zero-as-o",
      "تلفظ عدد صفر با O در شماره تلفن",
      p.hasZeroReadAsO,
      zeroPassMsg,
      "شماره تلفن ۷رقمی شما باید دست‌کم یک صفر داشته باشد که در کتاب درسی با O (یا oh) خوانده می‌شود.",
    ),
  ];
}

export function checkPhoneNumbersAndAddressesRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g7-7-2-seven-digit-phone-with-zero"
      ? buildPhoneChecks(trimmed)
      : buildAddressChecks(trimmed);

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
