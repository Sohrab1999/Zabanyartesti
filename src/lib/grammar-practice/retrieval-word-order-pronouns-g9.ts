/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-1-1] (ترتیب اجزای جمله و ضمایر فاعلی — پایه نهم).
 * بخش ۱: جملهٔ خبری با ترتیب قیدهای حالت + مکان + زمان (Manner -> Place -> Time).
 * بخش ۲: ساخت جملهٔ سؤالی با جابه‌جایی فعل کمکی و فاعل (Aux + Subject + ... ?).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG911AuxQuestion,
  analyzeG911MptSentence,
  detectPersianWordOrderError,
  detectWrongAuxiliaryQuestionOrNegativeError,
} from "./word-order-pronouns-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkMptSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG911MptSentence(trimmed);
  const orderErr = detectPersianWordOrderError(trimmed);
  return [
    mkCheck(
      "g9-1-1-mpt-sv",
      "آغاز جملهٔ خبری با فاعل و فعل درست انگلیسی",
      a.hasSubjectAndVerb && !orderErr,
      "بخش آغازین جمله (فاعل + فعل) مطابق ترتیب استاندارد انگلیسی است.",
      "جمله را با فاعل + فعل (+ مفعول) شروع کنید؛ مثلاً He drives carefully in the city every morning.",
    ),
    mkCheck(
      "g9-1-1-mpt-order",
      "رعایت ترتیب قیدهای پایان جمله: حالت -> مکان -> زمان (Manner + Place + Time)",
      a.hasMannerPlaceTimeChain || a.hasPlaceBeforeTimeOrder,
      a.hasMannerPlaceTimeChain
        ? "هر سه قید حالت، مکان و زمان با ترتیب دقیق Manner -> Place -> Time آمده‌اند."
        : "قید مکان به‌درستی پیش از قید زمان آمده است (برای امتیاز کامل، قید حالت مثل carefully/well را هم پیش از مکان بیفزایید).",
      orderErr
        ? "ترتیب قیدهای پایان جمله باید حالت -> مکان -> زمان باشد (مثلاً carefully + in the city + every morning، نه قید زمان قبل از مکان)."
        : "در پایان جمله قید مکان (مثلاً in the park / at school) و سپس قید زمان (مثلاً every day / every morning) را بیاورید.",
    ),
    mkCheck(
      "g9-1-1-mpt-clean",
      "پرهیز از چیدمان فارسی (مفعول یا زمان پیش از فعل/مکان)",
      a.hasNoWordOrderErrors,
      "ساختار جمله عاری از جابه‌جایی فارسی است.",
      "بررسی کنید مفعول و قید زمان به جایگاه پایانی استاندارد منتقل شده باشند.",
    ),
  ];
}

function checkAuxQuestion(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG911AuxQuestion(trimmed);
  const auxErr = detectWrongAuxiliaryQuestionOrNegativeError(trimmed);
  return [
    mkCheck(
      "g9-1-1-aux-inversion",
      "جابه‌جایی فعل کمکی به ابتدای جمله پیش از فاعل (Aux + Subject)",
      a.startsWithAuxiliaryAndSubject,
      "فعل کمکی به‌درستی پیش از فاعل در ابتدای پرسش قرار گرفته است.",
      auxErr
        ? "فعل کمکی (مثل Can / Is / Are / Will / Does) را دقیقاً به اول جمله قبل از فاعل بیاورید و از دو فعل کمکی کنار هم پرهیز کنید."
        : "پرسش را با یک فعل کمکی + فاعل شروع کنید؛ مثلاً Can he drive carefully in the city every morning?",
    ),
    mkCheck(
      "g9-1-1-aux-qmark",
      "پایان‌بندی جملهٔ سؤالی با علامت سؤال (?)",
      a.endsWithQuestionMark,
      "علامت سؤال انگلیسی در پایان جملهٔ پرسشی رعایت شده است.",
      "علامت سؤال (?) را در انتهای جملهٔ پرسشی قرار دهید.",
    ),
    mkCheck(
      "g9-1-1-aux-clean",
      "سلامت ترتیب اجزا و کاربرد درست فعل کمکی در سؤال",
      a.hasNoAuxQuestionError,
      "ساختار پرسش با فعل کمکی کاملاً استاندارد است.",
      "از الگوی Aux + Subject + Verb (+ Object + Place + Time)? پیروی کنید.",
    ),
  ];
}

export function checkWordOrderPronounsG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-1-1-aux-question"
      ? checkAuxQuestion(trimmed)
      : checkMptSentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
