/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-1-4] (There is/are، صفات اشاره و جمع بستن اسامی — پایه نهم).
 * بخش ۱: دو جمله با There is/are (یکی با اسم غیرقابل‌شمارش و یکی با اسم جمع قابل‌شمارش).
 * بخش ۲: نوشتن حداقل دو اسم جمع معتبر و برچسب‌گذاری حداقل دو صدای پایانی (/s/، /z/ یا /iz/).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG914PluralPronunciation,
  analyzeG914TherePair,
  detectPluralAdjectiveError,
  detectThereAreWithUncountableError,
  detectWrongDemonstrativeNumberError,
  detectWrongEsOrRadioesError,
} from "./there-demo-plurals-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG914Error(text: string): string | undefined {
  if (detectThereAreWithUncountableError(text)) {
    return "اسم‌های غیرقابل‌شمارش (مانند water، money، milk، rice) مفرد محسوب می‌شوند؛ از There is / Is there / That استفاده کنید.";
  }
  if (detectWrongEsOrRadioesError(text)) {
    return "به املای جمع دقت کنید: box -> boxes، watch -> watches، dish -> dishes، اما radio استثناست -> radios.";
  }
  if (detectPluralAdjectiveError(text)) {
    return "در انگلیسی صفت هرگز جمع بسته نمی‌شود؛ بنویسید two kind boys نه two kinds boys.";
  }
  if (detectWrongDemonstrativeNumberError(text)) {
    return "تطابق شمار در صفات اشاره را بررسی کنید: مفرد (This/That) و جمع (These/Those).";
  }
  return undefined;
}

function checkTherePair(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG914TherePair(trimmed);
  const specificErr = diagnoseG914Error(trimmed);
  return [
    mkCheck(
      "g9-1-4-there-is-uncountable",
      "جمله با There is / Is there برای اسم غیرقابل‌شمارش",
      a.hasUncountableThereIs,
      "ساختار مفرد There is / Is there برای اسم غیرقابل‌شمارش درست به کار رفته است.",
      "یک جمله با There is / There isn't / Is there و یک اسم غیرقابل‌شمارش (water, milk, money, rice) بنویسید.",
    ),
    mkCheck(
      "g9-1-4-there-are-plural",
      "جمله با There are / Are there برای اسم جمع قابل‌شمارش",
      a.hasPluralThereAre,
      "ساختار جمع There are / Are there با اسم جمع قابل‌شمارش درست نوشته شده است.",
      "یک جمله با There are / Are there و اسم جمع بنویسید؛ مثلاً There are three books on the desk.",
    ),
    mkCheck(
      "g9-1-4-there-clean",
      "پرهیز از خطای شمار در غیرقابل‌شمارش، صفت اشاره و جمع",
      a.hasNoErrors,
      "هیچ خطایی در تطابق شمار و شکل جمع دیده نشد.",
      specificErr ?? "مطمئن شوید اسم‌های غیرقابل‌شمارش با is و اسم‌های جمع با are آمده‌اند.",
    ),
  ];
}

function checkPluralSounds(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG914PluralPronunciation(trimmed);
  const specificErr = diagnoseG914Error(trimmed);
  return [
    mkCheck(
      "g9-1-4-plural-words",
      "نوشتن حداقل دو اسم جمع معتبر (مانند books, pens, boxes, dishes, radios)",
      a.hasValidPlurals,
      "اسامی جمع معتبر به‌درستی در پاسخ آمده‌اند.",
      "حداقل دو اسم جمع از مثال‌ها بنویسید؛ مثلاً books, pens, boxes, watches, apples, dishes یا radios.",
    ),
    mkCheck(
      "g9-1-4-sound-labels",
      "تشخیص حداقل دو تلفظ پایانی (/s/، /z/ یا /iz/)",
      a.hasPronunciationLabels,
      "برچسب‌های تلفظ پایانی جمع به‌درستی مشخص شده‌اند.",
      "تلفظ پایانی را بین دو اسلش بنویسید؛ مثلاً books /s/, pens /z/, boxes /iz/.",
    ),
    mkCheck(
      "g9-1-4-plural-clean",
      "درستی املای جمع (-s/-es و استثنای radios) و جمع نبستن صفت",
      a.hasNoErrors,
      "املای جمع و قوانین صفت کاملاً درست رعایت شده‌اند.",
      specificErr ?? "بررسی کنید املای جمع‌هایی مثل boxes, watches, dishes و radios درست باشد.",
    ),
  ];
}

export function checkThereDemoPluralsG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-1-4-plural-sounds"
      ? checkPluralSounds(trimmed)
      : checkTherePair(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
