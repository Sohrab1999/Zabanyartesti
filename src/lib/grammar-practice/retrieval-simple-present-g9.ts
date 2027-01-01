/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-3-1] (زمان حال ساده — پایه نهم).
 * بخش ۱: جمله با سوم شخص مفرد شامل یک فعل -es/-ies (مثل washes/worries) و یک فعل صدادار+y با -s (مثل plays).
 * بخش ۲: جملهٔ منفی با do not / does not و یک قید تکرار (never..always).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG931NegativeFrequency,
  analyzeG931SpellingSentences,
  detectChangingYAfterVowelOrMissingIesError,
  detectMissingEsAfterSibilantOrOError,
  detectMissingThirdPersonSError,
  detectSRetainedWithDoesError,
} from "./simple-present-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG931Error(text: string): string | undefined {
  if (detectChangingYAfterVowelOrMissingIesError(text)) {
    return "در پایان فعل با حرف صدادار+y فقط s می‌افزاییم (plays، نه plaies)، اما با بی‌صدا+y حرف y به ies تبدیل می‌شود (worries، نه worrys).";
  }
  if (detectMissingEsAfterSibilantOrOError(text)) {
    return "فعل‌های مختوم به o، sh، ch، ss، x یا z در سوم شخص مفرد es می‌گیرند: does، washes، watches، goes، fixes.";
  }
  if (detectSRetainedWithDoesError(text)) {
    return "پس از does یا doesn't دیگر به فعل اصلی s/es/ies اضافه نکنید؛ فعل باید به شکل ساده بیاید (Does he speak / She doesn't play).";
  }
  if (detectMissingThirdPersonSError(text)) {
    return "در جملهٔ مثبت برای فاعل سوم شخص مفرد (he / she / it) فعل اصلی باید s، es یا ies بگیرد (مثلاً he plays / she washes).";
  }
  return undefined;
}

function checkSpellingVerbs(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG931SpellingSentences(trimmed);
  const specificErr = diagnoseG931Error(trimmed);
  return [
    mkCheck(
      "g9-3-1-es-ies-verb",
      "به کار بردن فاعل he/she/it با یک فعل دارای -es یا -ies",
      a.hasEsOrIesVerb,
      "املای فعل سوم شخص مفرد با -es یا -ies به‌درستی نوشته شده است.",
      "یک فعل مختوم به o/sh/ch/ss/x یا بی‌صدا+y را با he/she/it به کار ببرید؛ مثلاً He washes یا She worries.",
    ),
    mkCheck(
      "g9-3-1-vowel-y-verb",
      "به کار بردن یک فعل مختوم به حرف صدادار+y فقط با -s (مثل plays)",
      a.hasVowelYSVerb,
      "حفظ y پس از حرف صدادار و افزودن s تنها کاملاً دقیق است.",
      "یک فعل مختوم به حرف صدادار+y مثل plays، stays، enjoys یا buys در جمله بیاورید.",
    ),
    mkCheck(
      "g9-3-1-spell-clean",
      "پرهیز از خطاهای املایی و صرفی سوم شخص مفرد",
      a.hasNoErrors,
      "هیچ خطایی در صرف یا املای افعال حال ساده دیده نشد.",
      specificErr ?? "مطمئن شوید املای -es/-ies/-ys و s سوم شخص مفرد را دقیق رعایت کرده‌اید.",
    ),
  ];
}

function checkNegativeFrequency(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG931NegativeFrequency(trimmed);
  const specificErr = diagnoseG931Error(trimmed);
  return [
    mkCheck(
      "g9-3-1-neg-aux",
      "ساخت جملهٔ منفی با do not / don't یا does not / doesn't + فعل ساده",
      a.hasNegativeAux,
      "ساختار منفی حال ساده با فعل کمکی درست به کار رفته است.",
      "یک جملهٔ منفی با don't/do not یا doesn't/does not بنویسید؛ مثلاً He doesn't play football.",
    ),
    mkCheck(
      "g9-3-1-freq-adv",
      "استفاده از یکی از قیدهای تکرار (never, rarely, sometimes, often, usually, always)",
      a.hasFrequencyAdverb,
      "قید تکرار به‌درستی در جمله آمده است.",
      "یکی از قیدهای تکرار (never, rarely, sometimes, often, usually, always) را در جمله قرار دهید.",
    ),
    mkCheck(
      "g9-3-1-neg-clean",
      "پرهیز از نگه داشتن s روی فعل اصلی پس از doesn't و سایر خطاها",
      a.hasNoErrors,
      "جملهٔ منفی همراه قید تکرار کاملاً سالم و بدون خطاست.",
      specificErr ?? "مطمئن شوید پس از doesn't یا does not، فعل اصلی به صورت ساده آمده است.",
    ),
  ];
}

export function checkSimplePresentG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-3-1-negative-frequency"
      ? checkNegativeFrequency(trimmed)
      : checkSpellingVerbs(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
