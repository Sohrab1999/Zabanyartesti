/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-0-3]` — مرور ضمایر و صفات ملکی (پایه هفتم).
 * ۱۰۰٪ قاعده‌محور، بدون حساسیت به بزرگ/کوچک بودن حروف و بدون وابستگی به React/DOM یا شبکه.
 */

import {
  analyzePronounPossessiveRetrieval,
  analyzeWhatJobQaRetrieval,
} from "./pronouns-possessives";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function makeCheck(
  id: string,
  labelFa: string,
  passed: boolean,
  feedbackFa: string,
): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildPronounPossessiveChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzePronounPossessiveRetrieval(sentence);
  const possOk = r.hasPossessiveBeforeNoun && !r.hasSubjectBeforeNounError;
  const pairOk = r.hasMatchedPair && r.wordCount >= 5;

  return [
    makeCheck(
      "g7-0-3-ret-subj",
      "ضمیر فاعلی قبل از فعل (مانند They are students.)",
      r.hasSubjectBeforeVerb,
      r.hasSubjectBeforeVerb
        ? "ضمیر فاعلی به‌درستی پیش از فعل بودن (am/is/are) به کار رفته است."
        : "جملهٔ اول را با یک ضمیر فاعلی و فعل بودن بنویسید؛ مانند: They are students.",
    ),
    makeCheck(
      "g7-0-3-ret-poss",
      "صفت ملکی قبل از اسم بدون خطای ضمیر فاعلی (مانند Their teacher is kind.)",
      possOk,
      r.hasSubjectBeforeNounError
        ? "قبل از اسم به‌جای ضمیر فاعلی (مثل They teacher یا She name) باید صفت ملکی (Their / Her) بیاورید."
        : r.hasPossessiveBeforeNoun
          ? "صفت ملکی به‌درستی دقیقاً پیش از اسم آمده است."
          : "در جملهٔ دوم یک صفت ملکی دقیقاً قبل از اسم بیاورید؛ مانند: Their teacher is kind.",
    ),
    makeCheck(
      "g7-0-3-ret-pair",
      "هماهنگی جفت ضمیر فاعلی و صفت ملکی (مانند They ↔ Their)",
      pairOk,
      pairOk
        ? "ضمیر فاعلی و صفت ملکی کاملاً با هم هم‌شخص هستند و هر دو جمله کامل است."
        : "مطمئن شوید صفت ملکی با همان شخص ضمیر فاعلی هماهنگ باشد (مثلاً They و Their یا He و His) و دو جملهٔ کامل بنویسید.",
    ),
  ];
}

function buildWhatJobQaChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeWhatJobQaRetrieval(sentence);
  const fullOk = r.wordCount >= 6 && !r.keepsJobInQuestion;

  return [
    makeCheck(
      "g7-0-3-ret-what-q",
      "پرسش شغلی با What و حذف کلمهٔ شغل در سؤال (What is he? / What is she?)",
      r.hasValidWhatQuestion,
      r.keepsJobInQuestion
        ? "در پرسش با What باید کلمهٔ شغل را حذف کنید؛ به‌جای What is she a nurse? بنویسید What is she?"
        : r.hasValidWhatQuestion
          ? "سؤال شغلی با What درست و بدون آوردن کلمهٔ شغل در سؤال ساخته شده است."
          : "ابتدا یک سؤال کوتاه با What دربارهٔ شغل بنویسید؛ مانند: What is he? یا What is she?",
    ),
    makeCheck(
      "g7-0-3-ret-what-a",
      "پاسخ کامل با ضمیر فاعلی + فعل بودن + شغل (مانند He is a teacher.)",
      r.hasPronounJobAnswer,
      r.hasPronounJobAnswer
        ? "جملهٔ پاسخ با ضمیر فاعلی، فعل بودن و عنوان شغل به‌درستی نوشته شده است."
        : "در ادامه پاسخ را با ضمیر فاعلی و یک شغل بنویسید؛ مانند: He is a teacher. یا She is a nurse.",
    ),
    makeCheck(
      "g7-0-3-ret-what-full",
      "کامل بودن جفت سؤال و پاسخ (حداقل ۶ واژه)",
      fullOk,
      fullOk
        ? "ساختار جفت سؤال و پاسخ شغلی روشن و کامل است."
        : "هر دو بخش (سؤال با What و جملهٔ پاسخ شغلی) را کامل در کادر بنویسید.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-0-3]` (ضمایر و صفات ملکی) */
export function checkPronounsPossessivesRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const cleaned = sentence.trim();
  if (!cleaned) {
    return {
      fieldId: field.id,
      sentence: cleaned,
      isReady: false,
      checks: [
        makeCheck(
          `${field.id}-empty`,
          "نوشتن پاسخ بازیابی",
          false,
          "ابتدا پاسخ کوتاه انگلیسی خود را بنویسید تا ساختار ضمیر فاعلی، صفت ملکی و سؤال با What بررسی شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-0-3-what-job-qa"
      ? buildWhatJobQaChecks(cleaned)
      : buildPronounPossessiveChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
