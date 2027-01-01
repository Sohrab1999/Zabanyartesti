/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-5-1] (پرسش مکان و توصیف شهر — پایه هشتم).
 * بخش ۱: بیان موقعیت جغرافیایی (in the + جهت) و ظاهر شهر (It's + صفت، بدون تکرار like).
 * بخش ۲: بیان معروفیت شهر با ساختار ثابت famous for (It's famous for ...).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG851CityFamousFor,
  analyzeG851CityLocationAppearance,
  detectRepeatingLikeInAnswerError,
  detectWrongPrepositionAfterFamousError,
} from "./places-city-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkCityLocationAppearance(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG851CityLocationAppearance(trimmed);
  const likeErr = detectRepeatingLikeInAnswerError(trimmed);
  return [
    mkCheck(
      "g8-5-1-ret-location",
      "بیان موقعیت جغرافیایی شهر با الگوی in the + جهت جغرافیایی",
      a.hasLocationPhrase,
      "موقعیت جغرافیایی شهر با حرف اضافه و جهت درست نوشته شده است.",
      "موقعیت شهر را با الگوی It's in the + جهت (+ of Iran) بنویسید؛ مثلاً It's in the north-east of Iran.",
    ),
    mkCheck(
      "g8-5-1-ret-appearance",
      "توصیف ظاهر و ویژگی شهر با صفت مناسب (It's + صفت)",
      a.hasAppearanceAdjective,
      "ظاهر شهر با ساختار استاندارد It's + صفت توصیف شده است.",
      likeErr
        ? "در پاسخ توصیفی هرگز کلمهٔ like را تکرار نکنید؛ مستقیم بنویسید It's big and old. یا It's clean and beautiful."
        : "یک جملهٔ توصیف ظاهر با صفت شهر اضافه کنید؛ مثلاً It's clean and beautiful.",
    ),
    mkCheck(
      "g8-5-1-ret-no-like",
      "پرهیز از تکرار کلمهٔ like در پاسخ توصیف شهر",
      a.hasNoRepeatingLikeError,
      "توصیف شهر بدون خطای تکرار like یا ساختار I like نوشته شده است.",
      "مراقب تلهٔ like باشید: به‌جای It's like big یا I like ... مستقیم از It's + صفت استفاده کنید.",
    ),
  ];
}

function checkCityFamousFor(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG851CityFamousFor(trimmed);
  const prepErr = detectWrongPrepositionAfterFamousError(trimmed);
  return [
    mkCheck(
      "g8-5-1-ret-famous-for",
      "استفاده از ترکیب ثابت famous for (با حرف اضافهٔ درست for)",
      a.hasFamousForPattern,
      "الگوی معروفیت با ترکیب درست famous for به کار رفته است.",
      prepErr
        ? "پس از famous همیشه حرف اضافهٔ for می‌آید (famous for)، نه of، by یا to."
        : "برای بیان معروفیت شهر از الگوی It's famous for ... استفاده کنید.",
    ),
    mkCheck(
      "g8-5-1-ret-famous-detail",
      "کامل بودن جمله با فاعل درست و ذکر ویژگی معروف شهر",
      a.hasValidSubjectAndDetail,
      "جملهٔ معروفیت با فاعل درست و نمونهٔ ویژگی شهر کامل است.",
      "پس از It's famous for یک ویژگی یا جاذبه بنویسید؛ مثلاً It's famous for its old mosques.",
    ),
    mkCheck(
      "g8-5-1-ret-famous-clean",
      "سلامت ساختاری و پرهیز از حرف اضافهٔ غلط پس از famous",
      a.hasNoPrepositionErrors,
      "ساختار جملهٔ معروفیت بدون خطای حرف اضافه یا تکرار like است.",
      "بررسی کنید حرف اضافهٔ بعد از famous حتماً for باشد و جمله ساختار ساده‌ای داشته باشد.",
    ),
  ];
}

export function checkPlacesCityG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-5-1-famous-for"
      ? checkCityFamousFor(trimmed)
      : checkCityLocationAppearance(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
