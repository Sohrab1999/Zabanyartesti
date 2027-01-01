/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-2-1]` — صفات اشاره (پایه هفتم، درس ۲).
 * ۱۰۰٪ قاعده‌محور، با تفکیک خطای تعداد و خطای فاصله و بدون بک‌تیک خام در متن‌های فارسی.
 */

import { analyzeClassroomFourObjects, analyzePluralTransformSentence } from "./demonstratives";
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

function buildClassroomFourObjectsChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzeClassroomFourObjects(sentence);
  const singularPairOk = r.hasThisSingular && r.hasThatSingular && !r.hasNumberMismatch;
  const pluralPairOk = r.hasThesePlural && r.hasThosePlural && !r.hasNumberMismatch;
  const agreementOk = !r.hasNumberMismatch && !r.hasDistanceMismatch && (singularPairOk || pluralPairOk);

  return [
    makeCheck(
      "g7-2-1-ret-singular-pair",
      "جفت مفرد با This is (نزدیک) و That is (دور)",
      singularPairOk,
      r.hasNumberMismatch
        ? "بین صفت اشارهٔ مفرد (This / That) و فعل جمله ناهماهنگی دیده می‌شود؛ برای مفرد فقط از is و اسم مفرد استفاده کنید."
        : singularPairOk
          ? "هر دو صفت اشارهٔ مفرد (This برای نزدیک و That برای دور) با تطابق دقیق به کار رفته‌اند."
          : "برای دو شیء مفرد (یکی نزدیک و یکی دور) از This is و That is استفاده کنید؛ مانند: This is my pen. That is a board.",
    ),
    makeCheck(
      "g7-2-1-ret-plural-pair",
      "جفت جمع با These are (نزدیک) و Those are (دور)",
      pluralPairOk,
      r.hasNumberMismatch
        ? "برای جمع نزدیک از These are و برای جمع دور از Those are (همراه با اسم جمع) استفاده کنید."
        : pluralPairOk
          ? "هر دو صفت اشارهٔ جمع (These برای نزدیک و Those برای دور) همراه با فعل are کاملاً دقیق‌اند."
          : "دو شیء جمع (یکی نزدیک با These are و یکی دور با Those are) اضافه کنید؛ مانند: These are my books. Those are desks.",
    ),
    makeCheck(
      "g7-2-1-ret-agreement",
      "سلامت کامل تطابق تعداد و فاصله در هر ۴ جملهٔ کلاسی",
      agreementOk,
      r.hasNumberMismatch
        ? "خطای تعداد (مانند This are یا These book) را اصلاح کنید: This/That با مفرد و These/Those با جمع می‌آیند."
        : r.hasDistanceMismatch
          ? "قید فاصله با صفت اشاره هم‌خوان نیست: here با This/These و over there با That/Those به کار می‌رود."
          : agreementOk
            ? "تطابق تعداد (مفرد/جمع) و فاصله (نزدیک/دور) در کل متن کلاسی کاملاً سالم است."
            : "هر چهار صفت اشاره را با تطابق دقیق تعداد و فاصله بنویسید.",
    ),
  ];
}

function buildPluralTransformSentenceChecks(sentence: string): readonly RetrievalCheckItem[] {
  const r = analyzePluralTransformSentence(sentence);
  const demAgreementOk = r.hasDemonstrative && !r.hasNumberMismatch;
  const distanceOk = !r.hasDistanceMismatch && r.hasContextCue;
  const completeOk = r.hasBeVerb && r.wordCount >= 4 && demAgreementOk && !r.hasDistanceMismatch;

  return [
    makeCheck(
      "g7-2-1-ret-dem-number",
      "حضور صفت اشاره (This / That / These / Those) با تطابق دقیق تعداد با فعل و اسم",
      demAgreementOk,
      r.hasNumberMismatch
        ? "ناهمخوانی مفرد/جمع وجود دارد: This و That با is و اسم مفرد، و These و Those با are و اسم جمع می‌آیند."
        : demAgreementOk
          ? "صفت اشاره از نظر مفرد و جمع با فعل و اسم جمله کاملاً هماهنگ است."
          : "جمله را با یکی از چهار صفت اشارهٔ This، That، These یا Those آغاز کنید.",
    ),
    makeCheck(
      "g7-2-1-ret-distance",
      "هماهنگی فاصله و بافت جمله (مانند here / over there یا معرفی هم‌کلاسی/اشیاء)",
      distanceOk,
      r.hasDistanceMismatch
        ? "قید فاصله با صفت اشاره سازگار نیست: برای here از This/These و برای over there از That/Those استفاده کنید."
        : distanceOk
          ? "فاصلهٔ اشاره‌شده و بافت معرفی/اشیاء در جمله کاملاً دقیق و روشن است."
          : "در جمله نشانهٔ فاصله (here / over there) یا بافت معرفی/اشیاء کلاسی (مانند bags / books / friends) بیاورید.",
    ),
    makeCheck(
      "g7-2-1-ret-complete",
      "کامل بودن جملهٔ انگلیسی با ساختار فعل is / are (حداقل ۴ واژه)",
      completeOk,
      completeOk
        ? "جمله از نظر ساختار فعل to be، طول جمله و انتخاب صفت اشاره کاملاً سالم است."
        : "یک جملهٔ کامل انگلیسی (حداقل ۴ واژه) با فعل is یا are بنویسید؛ مانند: These are my bags here.",
    ),
  ];
}

/** بررسی‌کنندهٔ اختصاصی تمرین بازیابی ۲بخشی مبحث `[g7-2-1]` (صفات اشاره) */
export function checkDemonstrativesRetrievalSentence(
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
          "ابتدا جمله‌های انگلیسی خود را با صفات اشاره (This / That / These / Those) بنویسید تا بررسی انجام شود.",
        ),
      ],
      disclaimerFa,
    };
  }

  const checks =
    field.targetTense === "g7-2-1-plural-transform-sentence"
      ? buildPluralTransformSentenceChecks(cleaned)
      : buildClassroomFourObjectsChecks(cleaned);

  return {
    fieldId: field.id,
    sentence: cleaned,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
