/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-4-1] (احوالپرسی سلامتی و توصیه — پایه هشتم).
 * بخش ۱: پرسش سلامتی + بیان مشکل معده‌درد (have/has a stomachache).
 * بخش ۲: توصیهٔ مناسب با الگوی You should + فعل ساده ...
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG841ShouldAdvice,
  analyzeG841StomachacheQA,
  detectMissingAOrTheBeforeIllnessError,
  detectToOrIngAfterShouldOrWhyDontYouError,
  detectYesNoForWhatsWrongError,
} from "./health-advice-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkStomachacheQA(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG841StomachacheQA(trimmed);
  const missingErr = detectMissingAOrTheBeforeIllnessError(trimmed);
  const yesNoErr = detectYesNoForWhatsWrongError(trimmed);
  return [
    mkCheck(
      "g8-4-1-qa-question",
      "شروع مکالمه با یکی از سؤال‌های سلامتی (What's wrong / the matter / the problem? یا Are you OK?)",
      a.hasHealthQuestion,
      "پرسش سلامتی با الگوی استاندارد درس ۴ به‌درستی طرح شده است.",
      "مکالمه را با پرسش سلامتی شروع کنید؛ مثلاً What's wrong? یا What's the matter?",
    ),
    mkCheck(
      "g8-4-1-qa-illness",
      "بیان مشکل با حرف تعریف درست (I have a stomachache.)",
      a.hasCorrectStomachache,
      "بیماری معده‌درد با حرف تعریف دقیق a نوشته شده است (I have a stomachache.).",
      missingErr
        ? "پیش از stomachache حتماً حرف تعریف a بیاورید (have a stomachache، نه have stomachache)."
        : "در پاسخ مکالمه بنویسید I have a stomachache.",
    ),
    mkCheck(
      "g8-4-1-qa-clean",
      "پرهیز از پاسخ Yes/No به سؤال What's و خطای حرف تعریف",
      a.hasNoDialogueErrors,
      "ساختار پرسش و پاسخ سلامتی بدون خطای Yes/No یا حذف حرف تعریف است.",
      yesNoErr
        ? "به سؤال‌های What's wrong / the matter / the problem? با Yes/No پاسخ نمی‌دهیم؛ مستقیم مشکل را بگویید."
        : "دقت کنید قبل از stomachache حتماً a آمده باشد.",
    ),
  ];
}

function checkShouldAdvice(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG841ShouldAdvice(trimmed);
  const advErr = detectToOrIngAfterShouldOrWhyDontYouError(trimmed);
  return [
    mkCheck(
      "g8-4-1-should-lead",
      "آغاز توصیه با الگوی کتاب (You should ...)",
      a.hasYouShould,
      "جملهٔ توصیه به‌درستی با You should آغاز شده است.",
      "توصیهٔ درمان را با You should آغاز کنید؛ مثلاً You should see a doctor.",
    ),
    mkCheck(
      "g8-4-1-should-base",
      "آوردن فعل ساده پس از should (بدون to، -ing و -s)",
      a.hasBaseVerbAfterShould,
      "پس از should شکل سادهٔ فعل به‌درستی به کار رفته است.",
      advErr
        ? "پس از should هرگز از to، پسوند -ing یا -s استفاده نکنید؛ فقط فعل ساده بنویسید."
        : "پس از You should یک فعل ساده بیاورید (مثلاً see a doctor یا get some rest).",
    ),
    mkCheck(
      "g8-4-1-should-clean",
      "سلامت ساختاری توصیه و هماهنگی کامل با معده‌درد",
      a.hasNoAdviceErrors,
      "توصیهٔ سه‌نوبتی با ساختار You should کاملاً استاندارد و بدون خطا است.",
      "جملهٔ توصیه را به شکل کامل You should see a doctor. یا You should get some rest. بنویسید.",
    ),
  ];
}

export function checkHealthAdviceG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-4-1-should-advice"
      ? checkShouldAdvice(trimmed)
      : checkStomachacheQA(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
