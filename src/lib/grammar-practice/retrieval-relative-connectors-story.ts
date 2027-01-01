/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [story-g-3]
 * (جمله‌واره‌های موصولی who/which/that/where و ربط‌دهنده‌های داستان — hill-*).
 * بخش ۱: پیوند معرفی شخصیت/شیء/مکان با who / which / that / where بدون ضمیر تکراری.
 * بخش ۲: شروع جمله با ربط‌دهندهٔ داستانی (First / Then / Suddenly / Finally و...) همراه کاما.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeStoryConnectorSentence,
  analyzeStoryRelativeClause,
  detectStoryResumptivePronounError,
  detectStoryWhereForPlaceSubjectError,
  detectStoryWhoWhichSwapError,
} from "./relative-connectors-story";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseStoryG3Error(text: string): string | undefined {
  if (detectStoryWhoWhichSwapError(text)) {
    return "برای شخصیت داستان (انسان) از who یا that و برای شیء از which یا that استفاده کنید؛ مثلاً The shopkeeper who sold... / The key which he found...";
  }
  if (detectStoryResumptivePronounError(text)) {
    return "خودِ who/which/that جای ضمیر تکراری را می‌گیرد؛ ضمیر اضافه (he/it/them) را حذف کنید؛ مثلاً The key which he found was small.";
  }
  if (detectStoryWhereForPlaceSubjectError(text)) {
    return "وقتی اسم مکان خودش فاعلِ فعل بعدی است (مثل stood / opened)، به‌جای where باید از which یا that استفاده کنید.";
  }
  return undefined;
}

function checkRelativeClauseSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeStoryRelativeClause(trimmed);
  const specificErr = diagnoseStoryG3Error(trimmed);
  return [
    mkCheck(
      "story-g-3-rel-pronoun",
      "استفاده از ضمیر موصولی مناسب (who / which / that / where)",
      a.hasRelativePronoun,
      "ضمیر موصولی برای پیوند دو بخش داستانی به‌درستی به کار رفته است.",
      "یک جملهٔ داستانی با who (شخص)، which/that (شیء یا شخص محدودکننده) یا where (مکانِ وقوع عمل) بنویسید.",
    ),
    mkCheck(
      "story-g-3-rel-clause",
      "کامل بودن ساختار جمله‌وارهٔ موصولی در بافت داستان",
      a.hasVerbClause,
      "ساختار کامل جمله‌واره همراه فعل درست است.",
      "جمله را کامل کنید؛ مثلاً The shopkeeper who sold him the coat smiled politely.",
    ),
    mkCheck(
      "story-g-3-rel-clean",
      "پرهیز از جابه‌جایی who/which، ضمیر تکراری و کاربرد غلط where",
      a.hasNoErrors,
      "تطابق مرجع، نبود ضمیر تکراری و انتخاب where/which کاملاً درست است.",
      specificErr ?? "مرجع ضمیر موصولی را بررسی کنید و مطمئن شوید ضمیر اضافی (he/it) باقی نمانده است.",
    ),
  ];
}

function checkConnectorSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeStoryConnectorSentence(trimmed);
  const specificErr = diagnoseStoryG3Error(trimmed);
  return [
    mkCheck(
      "story-g-3-connector",
      "آغاز جمله با ربط‌دهندهٔ داستانی (First / Then / Suddenly / Finally و...)",
      a.hasConnector,
      "ربط‌دهندهٔ روایی در ابتدای جمله به‌درستی انتخاب شده است.",
      "جمله را با یکی از ربط‌دهنده‌های First, / Then, / After that, / Suddenly, / Meanwhile, / Finally, شروع کنید.",
    ),
    mkCheck(
      "story-g-3-connector-comma",
      "گذاشتن کاما بلافاصله پس از ربط‌دهندهٔ ابتدای جمله",
      a.hasCommaAfterConnector,
      "نشانهٔ نگارشی کاما پس از ربط‌دهنده به‌درستی رعایت شده است.",
      "پس از قید ربط‌دهنده در ابتدای جمله یک کاما بگذارید؛ مثلاً Suddenly, the door opened.",
    ),
    mkCheck(
      "story-g-3-conn-clean",
      "کامل بودن جملهٔ داستانی و نداشتن خطای موصولی",
      a.hasVerbClause && a.hasNoErrors,
      "جملهٔ داستانی روان، کامل و بدون خطاست.",
      specificErr ?? "یک فعل و رویداد روشن داستانی پس از ربط‌دهنده بنویسید؛ مثلاً Suddenly, the door opened and a stranger stepped inside.",
    ),
  ];
}

export function checkRelativeConnectorsStoryRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "story-g-3-story-connector"
      ? checkConnectorSentence(trimmed)
      : checkRelativeClauseSentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
