/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-3-2] (بیان توانایی‌ها — پایه هشتم).
 * بخش ۱: جملهٔ توانایی با فرمول I can + فعل ساده ...
 * بخش ۲: جملهٔ توانایی هم‌معنی با فرمول I am good at + Verb-ing ...
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG832CanAbility,
  analyzeG832GoodAtAbility,
  detectBaseVerbAfterGoodAtError,
  detectIngOrToOrSAfterCanError,
  detectMissingBeBeforeGoodAtError,
  detectWrongPrepositionAfterGoodError,
} from "./expressing-abilities-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkCanSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG832CanAbility(trimmed);
  const canErr = detectIngOrToOrSAfterCanError(trimmed);
  return [
    mkCheck(
      "g8-3-2-can-subj",
      "شروع جمله با فاعل و فعل کمکی can (بدون cans)",
      a.hasSubjectAndCan,
      "فاعل و فعل کمکی can به‌درستی در جمله به کار رفته‌اند.",
      "جمله را با فاعل و فعل کمکی can آغاز کنید؛ مثلاً I can swim.",
    ),
    mkCheck(
      "g8-3-2-can-base",
      "آوردن فعل ساده پس از can (بدون to، -s و -ing)",
      a.hasBaseVerbAfterCan,
      "پس از can از شکل سادهٔ فعل استفاده شده است.",
      canErr
        ? "بعد از can نباید از to، پسوند -s یا -ing استفاده کنید؛ فقط فعل ساده بنویسید."
        : "بلافاصله پس از can یک فعل ساده (مانند draw، swim یا play) بنویسید.",
    ),
    mkCheck(
      "g8-3-2-can-clean",
      "پرهیز از خطاهای مُدال (can to / can V-ing / cans / can V-s)",
      a.hasNoCanErrors,
      "ساختار روش ب (can + فعل ساده) کاملاً استاندارد و بدون خطا است.",
      "صورت درست را به شکل I can + فعل ساده بنویسید (مثلاً I can play tennis.).",
    ),
  ];
}

function checkGoodAtSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG832GoodAtAbility(trimmed);
  const missingBe = detectMissingBeBeforeGoodAtError(trimmed);
  const wrongPrep = detectWrongPrepositionAfterGoodError(trimmed);
  const baseErr = detectBaseVerbAfterGoodAtError(trimmed);
  return [
    mkCheck(
      "g8-3-2-good-be",
      "حضور فعل to be متناسب با فاعل پیش از good at",
      a.hasBeBeforeGoodAt,
      "فعل to be (am / is / are) پیش از good at به‌درستی آمده است.",
      missingBe
        ? "پیش از good at فعل to be (برای I فعل am) جا افتاده است؛ بنویسید I am good at..."
        : "جمله را با ساختار فاعل + am/is/are + good at بسازید.",
    ),
    mkCheck(
      "g8-3-2-good-prep",
      "کاربرد حرف اضافهٔ دقیق at پس از good (نه in/on)",
      a.hasGoodAtPreposition,
      "حرف اضافهٔ استاندارد good at به‌درستی به کار رفته است.",
      wrongPrep
        ? "به تقلید از فارسی از good in یا good on استفاده نکنید؛ حرف اضافهٔ درست good at است."
        : "پس از صفت good حتماً حرف اضافهٔ at بنویسید (good at).",
    ),
    mkCheck(
      "g8-3-2-good-ing",
      "آوردن فعل با پسوند -ing پس از good at (روش الف)",
      a.hasGerundVerbIng,
      "فعل پس از good at به‌درستی با پسوند -ing نوشته شده است.",
      baseErr
        ? "پس از حرف اضافهٔ at در good at فعل ساده نمی‌آید؛ باید به فعل -ing اضافه کنید (مثل swimming)."
        : "پس از good at یک فعل با پسوند -ing بیاورید (مثلاً I am good at swimming.).",
    ),
  ];
}

export function checkExpressingAbilitiesG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-3-2-good-at-ability"
      ? checkGoodAtSentence(trimmed)
      : checkCanSentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
