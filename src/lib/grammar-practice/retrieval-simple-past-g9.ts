/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-5-1] (زمان گذشته ساده — پایه نهم).
 * بخش ۱: جملهٔ مثبت با فعل گذشته (باقاعده یا بی‌قاعده) و جملهٔ منفی با didn't + شکل ساده.
 * بخش ۲: جمله یا سؤال با was/were دربارهٔ گذشته بدون استفاده از did.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG951ActionSentences,
  analyzeG951BeSentence,
  detectDidWithWasWereOrAdjError,
  detectOverregularizingIrregularError,
  detectV2AfterDidError,
  detectWasWereWithBaseVerbError,
} from "./simple-past-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG951Error(text: string): string | undefined {
  if (detectV2AfterDidError(text)) {
    return "پس از did / didn't فعل اصلی باید به شکل ساده (V1) برگردد؛ مثلاً I didn't speak یا Did she meet Sarah?";
  }
  if (detectOverregularizingIrregularError(text)) {
    return "به افعال بی‌قاعده (speak, meet, get, eat, go) پسوند ed ندهید؛ شکل دوم آن‌ها spoke, met, got, ate, went است.";
  }
  if (detectDidWithWasWereOrAdjError(text)) {
    return "در کنار صفت یا مکان بدون فعل کار یا کنار was/were هرگز did نیاورید؛ مثلاً He wasn't at home یا Were you late?";
  }
  if (detectWasWereWithBaseVerbError(text)) {
    return "برای بیان کار در گذشته ساده از was/were پیش از فعل ساده استفاده نکنید؛ مثبت V2 و منفی/سؤالی did(n't) + V1 است.";
  }
  return undefined;
}

function checkActionSentences(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG951ActionSentences(trimmed);
  const specificErr = diagnoseG951Error(trimmed);
  return [
    mkCheck(
      "g9-5-1-past-verb",
      "کاربرد شکل گذشتهٔ فعل (باقاعده یا بی‌قاعده) در جملهٔ مثبت",
      a.hasPastVerb,
      "شکل گذشتهٔ فعل در جملهٔ مثبت به‌درستی به کار رفته است.",
      "یک جملهٔ مثبت با فعل گذشته مثل met, spoke, went, ate, played یا lived بنویسید.",
    ),
    mkCheck(
      "g9-5-1-didnt-base",
      "ساخت جملهٔ منفی با didn't / did not + فعل ساده (V1)",
      a.hasDidntBase,
      "ساختار منفی didn't + فعل ساده دقیق و درست است.",
      "یک جملهٔ منفی با didn't + فعل ساده بنویسید؛ مثلاً I didn't play football.",
    ),
    mkCheck(
      "g9-5-1-action-clean",
      "پرهیز از خطای did + V2 یا باقاعده‌سازی افعال بی‌قاعده",
      a.hasNoErrors,
      "هیچ خطایی در افعال گذشته یا ساختار didn't دیده نشد.",
      specificErr ?? "مطمئن شوید پس از didn't شکل سادهٔ فعل آمده و افعال بی‌قاعده شکل دوم درست دارند.",
    ),
  ];
}

function checkBeSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG951BeSentence(trimmed);
  const specificErr = diagnoseG951Error(trimmed);
  return [
    mkCheck(
      "g9-5-1-was-were",
      "استفادهٔ درست از was / were (یا wasn't / weren't)",
      a.hasWasWere,
      "فعل گذشتهٔ to be (was / were) به‌درستی به کار رفته است.",
      "جمله یا سؤالی دربارهٔ گذشته با was یا were بنویسید؛ مثلاً I was at home yesterday. Were you tired?",
    ),
    mkCheck(
      "g9-5-1-past-context",
      "داشتن بافت گذشته یا صفت/مکان مناسب کنار was/were",
      a.hasPastContext,
      "بافت زمانی یا توصیفی جملهٔ was/were کامل است.",
      "قید زمان گذشته (yesterday / last night / ago) یا صفت/مکان (at home / tired / late) را اضافه کنید.",
    ),
    mkCheck(
      "g9-5-1-be-clean",
      "پرهیز از آوردن did کنار was/were یا was/were پیش از فعل ساده",
      a.hasNoErrors,
      "ساختار was/were کاملاً مستقل و بدون خطاست.",
      specificErr ?? "فعل be خودش مستقل است؛ کنار آن did نیاورید و پیش از فعل اصلی ساده قرار ندهید.",
    ),
  ];
}

export function checkSimplePastG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-5-1-was-were"
      ? checkBeSentence(trimmed)
      : checkActionSentences(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
