/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-2-2]` — کلمه پرسشی `Who` و فعل کمکی `Can` (پایه هفتم، درس ۲).
 * ۱۰۰٪ قاعده‌محور، با تفکیک ۳ خطای اصلی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import { analyzeCanAbilityStatement, analyzeWhoAbilityQuestion } from "./who-and-can";

function makeCheck(
  id: string,
  labelFa: string,
  passed: boolean,
  feedbackFa: string,
): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildWhoAbilityQuestionChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeWhoAbilityQuestion(sentence);
  const whoSubjectOk = r.startsWithWho && !r.hasWhoKeepsSubjectError && !r.hasWhoVsWhatError;
  const canBaseOk = r.hasCan && r.hasBaseVerbAfterCan && !r.hasInflectedAfterCan;
  const completeOk = whoSubjectOk && canBaseOk && r.wordCount >= 4 && r.hasQuestionMark;

  return [
    makeCheck(
      "g7-2-2-ret-who-start",
      "شروع پرسش با Who و حذف کامل فاعل جمله",
      whoSubjectOk,
      r.hasWhoKeepsSubjectError
        ? "در سؤال با Who باید فاعل جمله حذف شود؛ مانند: Who can speak English? (نه Who Ali can...)."
        : r.hasWhoVsWhatError
          ? "برای پرسیدن دربارهٔ شخص («چه کسی؟») از Who استفاده کنید نه What."
          : whoSubjectOk
            ? "پرسش دقیقاً با Who آغاز شده و فاعل به‌درستی جایگزین و حذف شده است."
            : "جملهٔ پرسشی را مستقیماً با Who آغاز کنید؛ مانند: Who can speak English?",
    ),
    makeCheck(
      "g7-2-2-ret-who-can-v1",
      "ساختار سالم can + شکل سادهٔ فعل (بدون -s، -ing یا to)",
      canBaseOk,
      r.hasInflectedAfterCan
        ? "بعد از فعل کمکی can هیچ پسوندی (-s یا -ing) و هیچ to نمی‌آید؛ شکل سادهٔ فعل را بنویسید (مانند can speak / can play)."
        : canBaseOk
          ? "فعل کمکی can همراه با شکل سادهٔ فعل (V1) کاملاً دقیق به کار رفته است."
          : "پس از Who از فعل کمکی can و یک فعل ساده (مانند speak، play یا draw) استفاده کنید.",
    ),
    makeCheck(
      "g7-2-2-ret-who-complete",
      "کامل بودن سؤال انگلیسی (حداقل ۴ واژه همراه با علامت سؤال ?)",
      completeOk,
      completeOk
        ? "سؤال شما از نظر طول جمله، ساختار پرسشی Who + can + V1 و علامت سؤال کاملاً سالم است."
        : "سؤال کامل حداقل ۴ واژه بنویسید و در پایان آن علامت سؤال (?) بگذارید؛ مانند: Who can speak English?",
    ),
  ];
}

function buildCanAbilityStatementChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeCanAbilityStatement(sentence);
  const subjectCanOk = r.hasValidSubjectAndCan && !r.startsWithQuestionWord;
  const baseVerbOk = r.hasBaseVerbAfterCan && !r.hasInflectedAfterCan;
  const completeOk = subjectCanOk && baseVerbOk && r.wordCount >= 3 && !r.hasQuestionMark;

  return [
    makeCheck(
      "g7-2-2-ret-can-subject",
      "حضور فاعل معتبر (مانند I / He / She / Saro) به همراه فعل کمکی can",
      subjectCanOk,
      r.startsWithQuestionWord
        ? "این بخش جملهٔ خبری است؛ جمله را با یک فاعل (مانند I، She یا Saro) و سپس can بنویسید."
        : subjectCanOk
          ? "فاعل جمله و فعل کمکی can با ترتیب درست در کنار هم قرار گرفته‌اند."
          : "جمله را با ساختار «فاعل + can + فعل ساده» بنویسید؛ مانند: She can speak English.",
    ),
    makeCheck(
      "g7-2-2-ret-can-v1",
      "شکل سادهٔ فعل اصلی (V1) پس از can بدون -s، -ing یا to",
      baseVerbOk,
      r.hasInflectedAfterCan
        ? "پس از can حتی برای He و She به فعل -s، -ing یا to اضافه نمی‌کنیم؛ شکل سادهٔ فعل را بنویسید."
        : baseVerbOk
          ? "فعل اصلی پس از can کاملاً به شکل ساده (V1) نوشته شده است."
          : "بلافاصله پس از can یک فعل اصلی ساده مانند swim، play، speak یا ride بیاورید.",
    ),
    makeCheck(
      "g7-2-2-ret-can-complete",
      "کامل بودن جملهٔ خبری توانایی (حداقل ۳ واژه و بدون علامت سؤال)",
      completeOk,
      r.hasQuestionMark
        ? "این بخش یک جملهٔ خبری است؛ به‌جای علامت سؤال، جمله را با نقطه پایان دهید."
        : completeOk
          ? "جملهٔ خبری بیان توانایی شما از نظر ساختار، طول و دقت دستوری کاملاً سالم است."
          : "یک جملهٔ خبری کامل (حداقل ۳ واژه) بنویسید؛ مانند: I can swim. یا She can speak English.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-2-2]` (`Who & Can`) */
export function checkWhoAndCanRetrievalSentence(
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
          "ابتدا جملهٔ انگلیسی خود را با Who یا can بنویسید تا بررسی ساختاری انجام شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-2-2-can-ability-statement"
      ? buildCanAbilityStatementChecks(cleaned)
      : buildWhoAbilityQuestionChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
