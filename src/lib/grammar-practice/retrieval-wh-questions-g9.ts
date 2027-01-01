/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-4-1] (کلمات پرسشی Wh — پایه نهم).
 * بخش ۱: ساخت سؤال از دسته اول اسم‌گیر (How many / How much / Whose / Which + اسم + فعل کمکی).
 * بخش ۲: ساخت سؤال از دسته دوم (What / What color / What time / What day / How / When / Where / Who / How old + فعل کمکی).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG941Group1Question,
  analyzeG941Group2Question,
  detectKeepingAnswerWordInQuestionError,
  detectKeepingPastVerbAfterDidError,
  detectSplittingNounFromGroup1WhError,
  detectWrongWhChoiceError,
} from "./wh-questions-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG941Error(text: string): string | undefined {
  if (detectSplittingNounFromGroup1WhError(text)) {
    return "در دسته اول (How many, How much, Whose, Which) باید ابتدا اسم بلافاصله پس از کلمهٔ پرسشی بیاید، سپس فعل کمکی (مثلاً How many books do you have?).";
  }
  if (detectKeepingAnswerWordInQuestionError(text)) {
    return "بخش پاسخ (مثل yesterday، at home یا ساعت) نباید در انتهای جملهٔ سؤالی باقی بماند؛ آن را حذف کنید.";
  }
  if (detectKeepingPastVerbAfterDidError(text)) {
    return "پس از فعل کمکی did باید فعل اصلی به شکل ساده برگردد (When did they see him?، نه saw).";
  }
  if (detectWrongWhChoiceError(text)) {
    return "کلمهٔ پرسشی با نوع اسم یا قید هماهنگ نیست: برای غیرقابل‌شمارش How much، برای قابل‌شمارش How many و برای زمان When.";
  }
  return undefined;
}

function checkGroup1Question(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG941Group1Question(trimmed);
  const specificErr = diagnoseG941Error(trimmed);
  return [
    mkCheck(
      "g9-4-1-g1-noun",
      "آوردن اسم بلافاصله بعد از کلمهٔ پرسشی دسته اول (How many / How much / Whose / Which)",
      a.hasGroup1WhWithNoun,
      "اسم به‌درستی بلافاصله بعد از کلمهٔ پرسشی دسته اول آمده است.",
      "یکی از ۴ کلمهٔ پرسشی دسته اول را همراه با اسم بنویسید؛ مثلاً How many books... یا Whose bag...",
    ),
    mkCheck(
      "g9-4-1-g1-aux",
      "آوردن فعل کمکی پس از ترکیب «کلمهٔ پرسشی + اسم»",
      a.hasAuxiliaryInversion,
      "ساختار سؤالی با فعل کمکی پس از اسم کاملاً دقیق است.",
      "پس از «کلمهٔ پرسشی + اسم» فعل کمکی بیاورید؛ مثلاً How many books do you have? یا Whose bag is this?",
    ),
    mkCheck(
      "g9-4-1-g1-clean",
      "پرهیز از جدا کردن اسم، باقی ماندن پاسخ یا انتخاب نادرست How many/much",
      a.hasNoErrors,
      "هیچ خطایی در سؤال دسته اول دیده نشد.",
      specificErr ?? "مطمئن شوید اسم به کلمهٔ پرسشی چسبیده و بخش پاسخ حذف شده است.",
    ),
  ];
}

function checkGroup2Question(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG941Group2Question(trimmed);
  const specificErr = diagnoseG941Error(trimmed);
  return [
    mkCheck(
      "g9-4-1-g2-wh",
      "انتخاب یکی از کلمات پرسشی دسته دوم (What / When / Where / Who / How / ...)",
      a.hasGroup2Wh,
      "کلمهٔ پرسشی دسته دوم به‌درستی انتخاب شده است.",
      "یک سؤال با کلمات پرسشی دسته دوم مانند Where، When، What یا How بنویسید.",
    ),
    mkCheck(
      "g9-4-1-g2-aux",
      "آوردن فعل کمکی بلافاصله پس از کلمهٔ پرسشی دسته دوم",
      a.hasAuxiliaryInversion,
      "ترتیب فعل کمکی و فاعل پس از کلمهٔ پرسشی دسته دوم کاملاً درست است.",
      "بلافاصله پس از کلمهٔ پرسشی دسته دوم فعل کمکی بیاورید؛ مثلاً When did they see him? یا Where is he?",
    ),
    mkCheck(
      "g9-4-1-g2-clean",
      "پرهیز از حفظ فعل گذشته پس از did یا باقی ماندن بخش پاسخ در سؤال",
      a.hasNoErrors,
      "سؤال دسته دوم کاملاً سالم و بدون خطاست.",
      specificErr ?? "مطمئن شوید بخش پاسخ حذف شده و فعل پس از do/does/did ساده است.",
    ),
  ];
}

export function checkWhQuestionsG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-4-1-group2-question"
      ? checkGroup2Question(trimmed)
      : checkGroup1Question(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
