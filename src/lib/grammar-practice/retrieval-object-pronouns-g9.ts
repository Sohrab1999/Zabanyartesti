/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [g9-6-1] (ضمایر مفعولی — پایه نهم).
 * بخش ۱: یک جمله با ضمیر مفعولی بعد از فعل (Give me / tell him / see her).
 * بخش ۲: یک جمله با ضمیر مفعولی بعد از حرف اضافه (with us / to him / for them).
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";
import {
  analyzeG961AfterPrep,
  analyzeG961AfterVerb,
  detectITooError,
  detectObjectInSubjectSlotError,
  detectSubjectAfterVerbOrPrepError,
  detectWrongPolitenessOrderError,
} from "./object-pronouns-g9";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseG961Error(text: string): string | undefined {
  if (detectSubjectAfterVerbOrPrepError(text)) {
    return "بعد از فعل یا حرف اضافه باید از ضمیر مفعولی (me, him, her, us, them) استفاده کنید نه فاعلی (angry with us / tell him / Give me).";
  }
  if (detectObjectInSubjectSlotError(text)) {
    return "در جایگاه فاعل (پیش از فعل) ضمیر فاعلی (I, he, she, we, they) به کار ببرید نه ضمیر مفعولی (I'm hungry / He phoned me).";
  }
  if (detectWrongPolitenessOrderError(text)) {
    return "در ترکیب با and، ضمیر you اول می‌آید و I / we آخر می‌آیند: you and I / my father and I / you and her / them and us.";
  }
  if (detectITooError(text)) {
    return "در پاسخ کوتاه هم‌عقیدگی از ضمیر مفعولی استفاده می‌کنیم: Me too. (نه I too).";
  }
  return undefined;
}

function checkAfterVerb(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG961AfterVerb(trimmed);
  const specificErr = diagnoseG961Error(trimmed);
  return [
    mkCheck(
      "g9-6-1-verb-obj",
      "قرار دادن ضمیر مفعولی بعد از فعل اصلی",
      a.hasPronounInSlot,
      "ضمیر مفعولی بعد از فعل به‌درستی به کار رفته است.",
      "جمله‌ای بنویسید که یک ضمیر مفعولی (me/you/him/her/it/us/them) بلافاصله بعد از فعل بیاید؛ مثلاً I see her every day.",
    ),
    mkCheck(
      "g9-6-1-verb-len",
      "ساخت یک جملهٔ کامل (حداقل ۳ واژه)",
      a.hasValidLength,
      "ساختار جمله کامل است.",
      "یک جملهٔ کامل با حداقل ۳ واژه بنویسید؛ مثلاً Give me a ring tomorrow.",
    ),
    mkCheck(
      "g9-6-1-verb-clean",
      "پرهیز از خطای جایگاه فاعلی/مفعولی و ترتیب ادب با and",
      a.hasNoErrors,
      "هیچ خطایی در کاربرد ضمایر دیده نشد.",
      specificErr ?? "مطمئن شوید بعد از فعل از ضمیر مفعولی و در جای فاعل از ضمیر فاعلی استفاده کرده‌اید.",
    ),
  ];
}

function checkAfterPrep(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeG961AfterPrep(trimmed);
  const specificErr = diagnoseG961Error(trimmed);
  return [
    mkCheck(
      "g9-6-1-prep-obj",
      "قرار دادن ضمیر مفعولی بعد از حرف اضافه (with/to/for/at/...)",
      a.hasPronounInSlot,
      "ضمیر مفعولی بعد از حرف اضافه کاملاً دقیق است.",
      "جمله‌ای با حرف اضافه (with, to, for, from, about) و ضمیر مفعولی بنویسید؛ مثلاً Wait for them. یا She was angry with us.",
    ),
    mkCheck(
      "g9-6-1-prep-len",
      "ساخت یک جملهٔ کامل (حداقل ۳ واژه)",
      a.hasValidLength,
      "ساختار جمله کامل است.",
      "یک جملهٔ کامل با حداقل ۳ واژه بنویسید؛ مثلاً Please talk to him.",
    ),
    mkCheck(
      "g9-6-1-prep-clean",
      "پرهیز از آوردن ضمیر فاعلی بعد از حرف اضافه یا خطای Me too",
      a.hasNoErrors,
      "جمله کاملاً صحیح و بدون خطاست.",
      specificErr ?? "مطمئن شوید بعد از حرف اضافه از ضمیر مفعولی استفاده کرده‌اید.",
    ),
  ];
}

export function checkObjectPronounsG9RetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g9-6-1-after-prep"
      ? checkAfterPrep(trimmed)
      : checkAfterVerb(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
