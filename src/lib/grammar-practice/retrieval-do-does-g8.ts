/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g8-2-2] (سوالی و منفی با do/does — پایه هشتم).
 * بخش ۱: جملهٔ منفی یا سؤالی با فاعل مفرد My sister (Does / doesn't + فعل ساده).
 * بخش ۲: جملهٔ منفی یا سؤالی با فاعل جمع The students (Do / don't + فعل ساده).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG822PluralStudentsSentence,
  analyzeG822SingularSisterSentence,
  detectDoWithSingularNounError,
  detectKeepingSWithDoesError,
  detectNotWithoutAuxiliaryError,
  detectToBeInsteadOfDoDoesError,
} from "./do-does-g8";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkSingularSister(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG822SingularSisterSentence(trimmed);
  const doErr = detectDoWithSingularNounError(trimmed);
  const keepS = detectKeepingSWithDoesError(trimmed);
  const beErr = detectToBeInsteadOfDoDoesError(trimmed);
  const notErr = detectNotWithoutAuxiliaryError(trimmed);
  return [
    mkCheck(
      "g8-2-2-sister-aux",
      "کاربرد درست Does یا doesn't (یا does not) برای فاعل مفرد My sister",
      a.hasTargetSubjectAndCorrectAux,
      "فعل کمکی Does یا doesn't برای فاعل مفرد My sister به‌درستی انتخاب شده است.",
      doErr
        ? "My sister مفرد است (معادل she)؛ به جای Do یا don't از Does یا doesn't استفاده کنید."
        : "جمله را با Does my sister ...? یا My sister doesn't ... بسازید (برای سؤال علامت ؟ بگذارید).",
    ),
    mkCheck(
      "g8-2-2-sister-base",
      "ساده ماندن فعل اصلی (بدون -s) و پرهیز از is/isn't یا not تنها",
      a.hasBaseVerbWithoutErrors,
      "فعل اصلی پس از Does/doesn't به‌صورت ساده و بدون خطای فعلی نوشته شده است.",
      keepS
        ? "در حضور Does/doesn't پسوند -s را از فعل اصلی حذف کنید (مثلاً play نه plays)."
        : beErr
          ? "برای سؤالی و منفی کردن فعل‌های کاری از to be استفاده نکنید؛ فقط Does / doesn't بیاورید."
          : notErr
            ? "در حال ساده not به‌تنهایی کافی نیست؛ از doesn't پیش از فعل ساده استفاده کنید."
            : "پس از My sister doesn't یا Does my sister یک فعل سادهٔ حال ساده بیاورید.",
    ),
    mkCheck(
      "g8-2-2-sister-complete",
      "کامل بودن جملهٔ منفی یا پرسشی با فاعل My sister (حداقل ۴ واژه)",
      a.hasCompleteQuestionOrNegative,
      "جملهٔ کامل و معناداری با ساختار Does یا doesn't نوشته‌اید.",
      "یک جملهٔ کامل حداقل ۴کلمه‌ای بنویسید؛ مثلاً My sister doesn't drink tea. یا Does my sister study English?",
    ),
  ];
}

function checkPluralStudents(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG822PluralStudentsSentence(trimmed);
  const beErr = detectToBeInsteadOfDoDoesError(trimmed);
  const notErr = detectNotWithoutAuxiliaryError(trimmed);
  return [
    mkCheck(
      "g8-2-2-students-aux",
      "کاربرد درست Do یا don't (یا do not) برای فاعل جمع The students",
      a.hasTargetSubjectAndCorrectAux,
      "فعل کمکی Do یا don't برای فاعل جمع The students به‌درستی انتخاب شده است.",
      /\b(?:does|doesn't)\b/i.test(trimmed)
        ? "The students جمع است (معادل they)؛ به جای Does/doesn't از Do یا don't استفاده کنید."
        : "جمله را با Do the students ...? یا The students don't ... بسازید (برای سؤال علامت ؟ بگذارید).",
    ),
    mkCheck(
      "g8-2-2-students-base",
      "ساده ماندن فعل اصلی (بدون -s) و نبود خطای are/aren't یا not تنها",
      a.hasBaseVerbWithoutErrors,
      "فعل اصلی ساده است و ساختار فعل کمکی کاملاً دقیق به کار رفته است.",
      beErr
        ? "به جای Are/aren't همراه با فعل اصلی، از Do یا don't استفاده کنید."
        : notErr
          ? "پیش از فعل اصلی باید از don't استفاده کنید نه not به تنهایی."
          : "پس از Do the students یا The students don't فقط فعل سادهٔ بدون -s بیاورید.",
    ),
    mkCheck(
      "g8-2-2-students-complete",
      "کامل بودن جملهٔ منفی یا پرسشی با فاعل The students (حداقل ۴ واژه)",
      a.hasCompleteQuestionOrNegative,
      "جملهٔ کامل و استانداردی برای فاعل جمع The students نوشته شده است.",
      "یک جملهٔ کامل بنویسید؛ مثلاً The students don't play football on Fridays. یا Do the students clean the class?",
    ),
  ];
}

export function checkDoDoesG8RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g8-2-2-plural-students"
      ? checkPluralStudents(trimmed)
      : checkSingularSister(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
