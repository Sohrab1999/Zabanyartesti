/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-1-3] (حروف تعریف a/an، some/any و the — پایه نهم).
 * بخش ۱: جملهٔ منفی با any و سؤال پیشنهاد/انتظار پاسخ مثبت با some.
 * بخش ۲: تقابل مورد الزام the (مانند the United States / the Nile / the sun) و عدم کاربرد the (مانند Iran / lunch / Mount Damavand).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG913SomeAnyPair,
  analyzeG913TheZeroContrast,
  detectMissingTheForRequiredCaseError,
  detectOmittingABeforeJobError,
  detectSomeInNegativeSentenceError,
  detectTheBeforeForbiddenNounError,
} from "./articles-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseArticleError(text: string): string | undefined {
  if (detectSomeInNegativeSentenceError(text)) {
    return "در جملات منفی نباید از some استفاده کنید؛ به جای آن any بنویسید (مثلاً doesn't have any money).";
  }
  if (detectTheBeforeForbiddenNounError(text)) {
    return "قبل از نام کشور ساده (Iran)، زبان (English)، وعدهٔ غذایی (lunch) یا Mount نباید از the استفاده کنید.";
  }
  if (detectMissingTheForRequiredCaseError(text)) {
    return "مواردی مانند the United States، the Netherlands، the Nile و the sun حتماً باید با حرف تعریف the بیایند.";
  }
  if (detectOmittingABeforeJobError(text)) {
    return "قبل از نام شغل مفرد (doctor, teacher, ...) باید حرف تعریف a یا an قرار دهید.";
  }
  return undefined;
}

function checkSomeAnyPair(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG913SomeAnyPair(trimmed);
  const specificErr = diagnoseArticleError(trimmed);
  return [
    mkCheck(
      "g9-1-3-neg-any",
      "نوشتن یک جملهٔ منفی با any",
      a.hasNegativeAny,
      "جملهٔ منفی با any به‌درستی نوشته شده است.",
      "یک جملهٔ منفی همراه any بنویسید؛ مثلاً She doesn't have any pens.",
    ),
    mkCheck(
      "g9-1-3-offer-some",
      "نوشتن یک سؤال پیشنهاد/انتظار مثبت با some",
      a.hasOfferSome,
      "استثنای کاربرد some در سؤال پیشنهاد به‌درستی به کار رفته است.",
      "یک سؤال تعارف/پیشنهاد با some بنویسید؛ مثلاً Would you like some tea? یا Do you want some food?",
    ),
    mkCheck(
      "g9-1-3-sa-clean",
      "پرهیز از some در منفی و رعایت سلامت حروف تعریف",
      a.hasNoArticleErrors,
      "هیچ خطایی در کاربرد some/any و حروف تعریف دیده نشد.",
      specificErr ?? "مطمئن شوید some در جملهٔ منفی نیامده و ساختارهای a/an و the درست هستند.",
    ),
  ];
}

function checkTheZeroContrast(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG913TheZeroContrast(trimmed);
  const specificErr = diagnoseArticleError(trimmed);
  return [
    mkCheck(
      "g9-1-3-with-the",
      "به کار بردن درست the در یک مورد الزامی (مانند the United States / the Nile / the sun)",
      a.hasValidTheCase,
      "حرف تعریف the در یک مورد الزامی جدول کتاب به‌درستی استفاده شده است.",
      "یک مورد نیازمند the بیاورید؛ مثلاً the United States، the Netherlands، the Nile یا the sun.",
    ),
    mkCheck(
      "g9-1-3-zero-the",
      "حذف درست the در یک مورد منع (مانند Iran / English / lunch / Mount Damavand)",
      a.hasValidZeroArticleCase,
      "حذف the در مورد منع کتاب به‌درستی رعایت شده است.",
      "یک نام کشور ساده (Iran)، زبان (English)، وعدهٔ غذایی (lunch) یا کوه با Mount (Mount Damavand) بدون the بیاورید.",
    ),
    mkCheck(
      "g9-1-3-tz-clean",
      "سلامت تقابل the در برابر نبود حرف تعریف",
      a.hasNoArticleErrors,
      "تقابل موارد الزام و منع the کاملاً دقیق و بدون خطاست.",
      specificErr ?? "بررسی کنید قبل از Iran/English/lunch/Mount حرف the نگذاشته و قبل از United States/Nile/sun آن را حذف نکرده باشید.",
    ),
  ];
}

export function checkArticlesG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-1-3-the-zero-article"
      ? checkTheZeroContrast(trimmed)
      : checkSomeAnyPair(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
