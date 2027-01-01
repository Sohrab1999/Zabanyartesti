/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [colloc-g-1]
 * (افعال پایه‌ای در کالوکیشن‌ها: Make, Do, Take, Have).
 * بخش ۱: جمله یا دو جمله با کالوکیشن make و do.
 * بخش ۲: جمله یا دو جمله با کالوکیشن take و have (شامل پذیرش هم‌ارز have/take a break).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeCollocMakeDoSentence,
  analyzeCollocTakeHaveSentence,
  detectCollocLiteralPersianError,
  detectCollocMakeDoSwapError,
  detectCollocTenseUninflectedError,
} from "./delexicalized-verbs-colloc";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseCollocG1Error(text: string): string | undefined {
  if (detectCollocMakeDoSwapError(text)) {
    return "make برای نتیجه/تصمیم (make a decision / make progress) و do برای وظیفه/لطف (do homework / do a favor) به کار می‌رود.";
  }
  if (detectCollocLiteralPersianError(text)) {
    return "فعل را کلمه‌به‌کلمه از فارسی ترجمه نکنید؛ ترکیب درست make progress، make a decision، do someone a favor و take a break است.";
  }
  if (detectCollocTenseUninflectedError(text)) {
    return "انتخاب کالوکیشن درست است، اما فعل را متناسب با فاعل و زمان جمله صرف کنید؛ مثلاً She made significant progress.";
  }
  return undefined;
}

function checkMakeDoSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeCollocMakeDoSentence(trimmed);
  const specificErr = diagnoseCollocG1Error(trimmed);
  return [
    mkCheck(
      "colloc-g-1-make",
      "کاربرد یک کالوکیشن استاندارد با make (مثل make progress / make a decision)",
      a.hasMakeColloc,
      "کالوکیشن make به‌درستی در جمله به کار رفته است.",
      "یک ترکیب با make بنویسید؛ مثلاً She made significant progress. یا I made a good decision.",
    ),
    mkCheck(
      "colloc-g-1-do",
      "کاربرد یک کالوکیشن استاندارد با do (مثل do homework / do someone a favor)",
      a.hasDoColloc,
      "کالوکیشن do به‌درستی در جمله به کار رفته است.",
      "یک ترکیب با do اضافه کنید؛ مثلاً Could you do me a favor? یا I do my homework every day.",
    ),
    mkCheck(
      "colloc-g-1-md-clean",
      "پرهیز از جابه‌جایی make/do، ترجمهٔ لفظی و صرف نکردن فعل",
      a.hasNoErrors,
      "ترکیب‌ها و صرف زمانی افعال کاملاً دقیق و طبیعی است.",
      specificErr ?? "مطمئن شوید جابه‌جایی make/do یا خطای صرف زمانی در جمله وجود ندارد.",
    ),
  ];
}

function checkTakeHaveSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeCollocTakeHaveSentence(trimmed);
  const specificErr = diagnoseCollocG1Error(trimmed);
  return [
    mkCheck(
      "colloc-g-1-take",
      "کاربرد یک کالوکیشن استاندارد با take (مثل take a break / take responsibility)",
      a.hasTakeColloc,
      "کالوکیشن take به‌درستی در جمله به کار رفته است.",
      "یک ترکیب با take بنویسید؛ مثلاً Let's take a short break. یا We must take responsibility.",
    ),
    mkCheck(
      "colloc-g-1-have",
      "کاربرد یک کالوکیشن استاندارد با have (مثل have a chat / have an impact)",
      a.hasHaveColloc,
      "کالوکیشن have به‌درستی در جمله به کار رفته است.",
      "یک ترکیب با have اضافه کنید؛ مثلاً Let's have a chat. یا Reading can have a huge impact.",
    ),
    mkCheck(
      "colloc-g-1-th-clean",
      "پرهیز از ترجمهٔ لفظی و صرف صحیح زمان فعل",
      a.hasNoErrors,
      "کالوکیشن‌های take و have طبیعی و بدون خطا هستند.",
      specificErr ?? "دقت کنید افعال هم‌نشین دقیق انتخاب و در زمان جمله صرف شده باشند.",
    ),
  ];
}

export function checkDelexicalizedVerbsCollocRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "colloc-g-1-take-have"
      ? checkTakeHaveSentence(trimmed)
      : checkMakeDoSentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
