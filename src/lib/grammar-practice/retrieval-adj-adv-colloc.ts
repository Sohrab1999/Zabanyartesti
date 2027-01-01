/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [colloc-g-2]
 * (ساختارهای صفت + اسم و قید + صفت در بیان طبیعی).
 * بخش ۱: جملهٔ طبیعی با کالوکیشن Strong Adjective + Noun.
 * بخش ۲: جملهٔ طبیعی با کالوکیشن Intensifying Adverb + Adjective.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeCollocAdjNounSentence,
  analyzeCollocAdvAdjSentence,
  detectColloc2AdjInsteadOfAdv,
  detectColloc2LiteralAdjSwap,
  detectColloc2VeryUnidiomatic,
  detectColloc2WrongIntensifier,
} from "./adj-adv-colloc";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseCollocG2Error(text: string): string | undefined {
  if (detectColloc2AdjInsteadOfAdv(text)) {
    return "پیش از صفت باید قید دارای پسوند -ly به کار ببرید، نه صفت؛ مثلاً highly unlikely، deeply concerned، strictly forbidden.";
  }
  if (detectColloc2LiteralAdjSwap(text)) {
    return "صفت را کلمه‌به‌کلمه از فارسی ترجمه نکنید؛ باران، برف و ترافیک با heavy، سرما و ناامیدی با bitter و باد با strong می‌آیند.";
  }
  if (detectColloc2WrongIntensifier(text)) {
    return "قید -ly انتخابی با این صفت هم‌نشین نیست؛ الگوی طبیعی: deeply concerned، highly unlikely و strictly forbidden.";
  }
  if (detectColloc2VeryUnidiomatic(text)) {
    return "جمله از نظر دستوری قابل‌فهم است، اما استفاده از very در این ترکیب غیراصطلاحی است؛ قید تخصصی (highly / deeply / strictly) را جایگزین کنید.";
  }
  return undefined;
}

function checkAdjNounSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeCollocAdjNounSentence(trimmed);
  const specificErr = diagnoseCollocG2Error(trimmed);
  return [
    mkCheck(
      "colloc-g-2-an-core",
      "کاربرد یک کالوکیشن استاندارد صفت + اسم (مثل heavy rain / heavy traffic / bitter cold / strong wind)",
      a.hasAdjNounColloc,
      "کالوکیشن صفت + اسم به‌درستی در جمله به کار رفته است.",
      "یک ترکیب ثابت صفت + اسم بنویسید؛ مثلاً We were caught in heavy traffic. یا They walked in bitter cold.",
    ),
    mkCheck(
      "colloc-g-2-an-context",
      "ساختن جملهٔ کامل و با‌معنا (حداقل ۴ واژه)",
      a.hasContextWords,
      "کالوکیشن در یک بافت جمله‌ای کامل قرار گرفته است.",
      "به‌جای نوشتن عبارت کوتاه، ترکیب را در یک جملهٔ کامل حداقل چهارکلمه‌ای بیاورید.",
    ),
    mkCheck(
      "colloc-g-2-an-clean",
      "پرهیز از ترجمهٔ لفظی (مثل strong rain / big traffic / heavy wind)",
      a.hasNoErrors,
      "انتخاب صفت و سایر ترکیب‌های جمله کاملاً طبیعی و دقیق است.",
      specificErr ?? "مطمئن شوید صفت اشتباهی مثل strong rain یا big traffic در جمله وجود ندارد.",
    ),
  ];
}

function checkAdvAdjSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeCollocAdvAdjSentence(trimmed);
  const specificErr = diagnoseCollocG2Error(trimmed);
  return [
    mkCheck(
      "colloc-g-2-aa-core",
      "کاربرد یک کالوکیشن استاندارد قید + صفت (مثل deeply concerned / highly unlikely / strictly forbidden)",
      a.hasAdvAdjColloc,
      "کالوکیشن قید تشدیدکننده + صفت به‌درستی به کار رفته است.",
      "یک ترکیب ثابت قید + صفت بنویسید؛ مثلاً It is highly unlikely. یا Smoking is strictly forbidden.",
    ),
    mkCheck(
      "colloc-g-2-aa-no-very",
      "انتخاب قید تخصصی به‌جای very تکراری",
      a.avoidsGenericVery,
      "از قید تشدیدکنندهٔ تخصصی و طبیعی استفاده کرده‌اید.",
      "به‌جای very، از قید هم‌نشینِ دقیق استفاده کنید (deeply concerned / highly unlikely / strictly forbidden).",
    ),
    mkCheck(
      "colloc-g-2-aa-clean",
      "پرهیز از حذف -ly و جابه‌جایی قیدهای تشدیدکننده",
      a.hasNoErrors,
      "ساختار قید + صفت کاملاً صحیح و بدون خطای دستوری یا واژگانی است.",
      specificErr ?? "بررسی کنید که قید با پسوند -ly و متناسب با صفت بعد از خود انتخاب شده باشد.",
    ),
  ];
}

export function checkAdjAdvCollocRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "colloc-g-2-adv-adj"
      ? checkAdvAdjSentence(trimmed)
      : checkAdjNounSentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
