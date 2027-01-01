/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳بخشی مبحث `[g7-5-2]` (زمان حال ساده).
 * کار روزانهٔ یکی از اعضای خانواده: (۱) جملهٔ مثبت سوم شخص، (۲) منفی با doesn't + فعل ساده، (۳) سؤالی با Does + فعل ساده؟
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeG752AffirmativeSentence,
  analyzeG752NegativeSentence,
  analyzeG752QuestionSentence,
  detectDoInsteadOfDoesError,
  detectDoubleSAfterDoesError,
  detectMissingThirdPersonSError,
  detectToBeWithBaseVerbError,
} from "./present-simple-g7";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function checkAffirmative(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG752AffirmativeSentence(trimmed);
  const missingS = detectMissingThirdPersonSError(trimmed);
  const hasBe = detectToBeWithBaseVerbError(trimmed);
  return [
    mkCheck(
      "g7-5-2-aff-subject",
      "آغاز با فاعل سوم شخص مفرد (عضو خانواده یا he/she)",
      a.hasThirdPersonSubject,
      "فاعل سوم شخص مفرد (مانند My father، My mother یا He/She) به‌درستی در ابتدای جمله آمده است.",
      "جمله را با یکی از اعضای خانواده یا ضمیر سوم شخص مفرد شروع کنید (مانند My father teaches math. یا She reads a book.).",
    ),
    mkCheck(
      "g7-5-2-aff-verb-s",
      "افزودن -s یا -es به فعل جملهٔ مثبت سوم شخص مفرد",
      a.hasThirdPersonInflectedVerb && !missingS,
      "فعل جملهٔ مثبت به‌درستی پسوند سوم شخص مفرد (-s یا -es) را گرفته است.",
      "در جملهٔ مثبت برای سوم شخص مفرد باید به انتهای فعل -s یا -es بدهید (مانند teaches، watches، reads یا works).",
    ),
    mkCheck(
      "g7-5-2-aff-clean",
      "نبود فعل کمکی am/is/are یا do/does در جملهٔ مثبت کامل",
      a.avoidsAuxiliaryAndToBeErrors && !hasBe,
      "جمله بدون افزودن اشتباه is/am/are پیش از فعل اصلی و با ساختار کامل نوشته شده است.",
      "در حال سادهٔ مثبت از am/is/are قبل از فعل اصلی استفاده نکنید (مثلاً He works، نه He is works) و جملهٔ حداقل سه‌کلمه‌ای بنویسید.",
    ),
  ];
}

function checkNegative(trimmed: string): RetrievalCheckItem[] {
  const n = analyzeG752NegativeSentence(trimmed);
  const doErr = detectDoInsteadOfDoesError(trimmed);
  const doubleS = detectDoubleSAfterDoesError(trimmed);
  return [
    mkCheck(
      "g7-5-2-neg-doesnt",
      "کاربرد doesn't یا does not برای سوم شخص مفرد (نه don't)",
      n.hasThirdPersonSubjectWithDoesnt && !doErr,
      "فعل کمکی منفیِ doesn't / does not به‌درستی برای سوم شخص مفرد به کار رفته است.",
      "برای منفی کردن سوم شخص مفرد از doesn't یا does not استفاده کنید (نه don't یا isn't؛ مانند He doesn't watch TV.).",
    ),
    mkCheck(
      "g7-5-2-neg-base-verb",
      "حذف -s/-es از فعل اصلی پس از doesn't (شکل ساده)",
      n.hasBaseVerbWithoutS && !doubleS,
      "پس از doesn't، فعل اصلی دقیقاً به شکل ساده بدون -s/-es آمده است.",
      "قاعدهٔ طلایی: وقتی doesn't می‌آید، -s/-es از آخر فعل اصلی می‌افتد (doesn't watch، نه doesn't watches).",
    ),
    mkCheck(
      "g7-5-2-neg-clean",
      "رعایت نبود am/is/are پیش از فعل اصلی",
      n.avoidsToBeAndDoErrors,
      "جملهٔ منفی عاری از خطای هم‌نشینی to be یا don't است.",
      "در حال ساده به جای isn't/aren't یا don't برای سوم شخص مفرد فقط از doesn't + فعل ساده استفاده کنید.",
    ),
  ];
}

function checkQuestion(trimmed: string): RetrievalCheckItem[] {
  const q = analyzeG752QuestionSentence(trimmed);
  const doErr = detectDoInsteadOfDoesError(trimmed);
  const doubleS = detectDoubleSAfterDoesError(trimmed);
  return [
    mkCheck(
      "g7-5-2-q-does",
      "آغاز سؤال با Does + فاعل سوم شخص مفرد (نه Do یا Is)",
      q.startsWithDoesAndThirdPersonSubject && !doErr,
      "پرسش به‌درستی با Does و فاعل سوم شخص مفرد آغاز شده است.",
      "برای پرسش سوم شخص مفرد در حال ساده جمله را با Does + فاعل آغاز کنید (مانند Does my brother play football?).",
    ),
    mkCheck(
      "g7-5-2-q-base-verb",
      "آمدن فعل اصلی به شکل ساده بعد از فاعل در حضور Does",
      q.hasBaseVerbWithoutS && !doubleS,
      "فعل اصلی در پرسش با Does به‌درستی به شکل ساده بدون -s/-es نوشته شده است.",
      "چون Does نشان سوم شخص را دارد، فعل اصلی باید ساده بماند (Does she teach...؟ نه Does she teaches...؟).",
    ),
    mkCheck(
      "g7-5-2-q-mark",
      "نبود خطای to be و قرار گرفتن علامت سؤال (?) در پایان",
      q.avoidsDoAndToBeAndEndsWithQuestionMark,
      "سؤال با ساختار خالص حال ساده و علامت سؤال (?) کامل شده است.",
      "از علامت سؤال (?) در انتهای جمله استفاده کنید و از آوردن is/are همراه فعل ساده خودداری کنید.",
    ),
  ];
}

export function checkPresentSimpleG7RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g7-5-2-negative-doesn-t-base"
      ? checkNegative(trimmed)
      : field.targetTense === "g7-5-2-question-does-base"
        ? checkQuestion(trimmed)
        : checkAffirmative(trimmed);

  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
