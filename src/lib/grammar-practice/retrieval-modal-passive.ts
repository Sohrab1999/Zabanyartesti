/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-3-2`
 * (مجهول افعال ناقص — درس ۳ پایه دوازدهم).
 * ۳ محور: (۱) مجهول پایه با فعل ناقص (`Modal + be + P.P.`)،
 * (۲) مجهول دوفعلی موازی (`Modal + be + P.P. and P.P.`) یا عبارت حرف‌اضافه‌دار (`must be put an end to`)،
 * (۳) مجهول با `have to / has to / had to` یا منفی/سؤالی مجهول ناقص.
 */

import {
  detectActiveForPassiveModal, detectMissingBeInModalPassive, detectV1InsteadOfPpAfterModalBe,
  detectValidModalPassiveSentence, detectWrongModalMeaning,
} from "./modal-passive";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkCoreModalPassive(sentence: string): RetrievalCheckItem[] {
  const missBe = detectMissingBeInModalPassive(sentence);
  const v1Err = detectV1InsteadOfPpAfterModalBe(sentence);
  const actErr = detectActiveForPassiveModal(sentence);
  const meaningErr = detectWrongModalMeaning(sentence);
  const coreOk = detectValidModalPassiveSentence(sentence, "core-modal-passive");
  const guardOk = !missBe && !v1Err && !actErr && !meaningErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = missBe
    ? `حذف «be» در مجهول افعال ناقص («${missBe}»): پس از فعل ناقص و پیش از P.P. حضور «be» الزامی است (Modal + be + P.P.).`
    : v1Err
      ? `استفاده از شکل ساده پس از Modal + be («${v1Err}»): بعد از «be» حتماً شکل سوم فعل (P.P.) بیاورید.`
      : actErr
        ? `ساختار معلوم برای فاعل پذیرنده («${actErr}»): فاعل غیرکننده‌کار نیاز به مجهول «Modal + be + P.P.» دارد.`
        : coreOk
          ? "ساختار مجهول افعال ناقص (Object + Modal + be + P.P.) کاملاً دقیق و استاندارد است."
          : "جمله‌ای با مجهول افعال ناقص (can / should / must / may + be + P.P.) بنویسید (مثلاً Something should be done about global warming.).";

  const guardMsg = missBe || v1Err
    ? "قالب قفل‌شدهٔ [Modal] + [be] + [P.P.] را رعایت کنید (نه must found و نه could be build)."
    : actErr || meaningErr
      ? "مجهول بودن جمله و تناسب معنای فعل ناقص با بافت را اصلاح کنید."
      : "حضور دقیق be، شکل سوم صحیح فعل (P.P.) و تمایز درست معلوم از مجهول تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل انگلیسی با حداقل ۶ واژه بنویسید (مثلاً Some useful information can be found in this book.)."
    : fullOk
      ? "جملهٔ مجهول با فعل ناقص شما کاملاً دقیق است."
      : "نکتهٔ گزارش‌شده را اصلاح کنید.";

  return [
    mk("g12-3-2-core-struct", "کاربرد درست فرمول مجهول افعال ناقص (Object + Modal + be + P.P.)", coreOk, coreMsg),
    mk("g12-3-2-core-guard", "نبود حذف be، نبود V1 پس از be و نبود خطای معلوم به‌جای مجهول", guardOk, guardMsg),
    mk("g12-3-2-core-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkParallelAndPhrasal(sentence: string): RetrievalCheckItem[] {
  const missBe = detectMissingBeInModalPassive(sentence);
  const v1Err = detectV1InsteadOfPpAfterModalBe(sentence);
  const actErr = detectActiveForPassiveModal(sentence);
  const coreOk = detectValidModalPassiveSentence(sentence, "parallel-and-phrasal");
  const guardOk = !missBe && !v1Err && !actErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = v1Err
    ? `خطای موازنه یا شکل ساده پس از be («${v1Err}»): در دو فعل هم‌پایه با and، هر دو فعل باید P.P. باشند (must be built and given).`
    : missBe
      ? `حذف «be» پیش از فعل اول («${missBe}»): پیش از نخستین P.P. حتماً «be» بیاورید.`
      : actErr
        ? `صورت معلوم به‌جای مجهول («${actErr}»): از ساختار مجهول با be + P.P. استفاده کنید.`
        : coreOk
          ? "ساختار موازی دوفعلی (Modal + be + P.P. and P.P.) یا عبارت فعلی حرف‌اضافه‌دار (must be put an end to) کاملاً درست است."
          : "جمله‌ای با دو فعل مجهول موازی (must be built and given / should be collected and recycled) یا عبارت حرف‌اضافه‌دار (must be put an end to) بنویسید.";

  const guardMsg = v1Err || missBe
    ? "پس از Modal + be، هر دو فعل دو سوی and باید شکل سوم (P.P.) باشند و حرف اضافه حفظ شود."
    : actErr
      ? "ساختار جمله را به حالت مجهول اصلاح کنید."
      : "موازنهٔ صحیح دو شکل سوم (P.P. and P.P.) یا حفظ دقیق عبارت حرف‌اضافه‌دار تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل با حداقل ۶ واژه بنویسید (مثلاً More apartments must be built and given to the workers.)."
    : fullOk
      ? "ساختار پیشرفتهٔ مجهول افعال ناقص شما بی‌نقص است."
      : "خطای علامت‌گذاری‌شده را برطرف کنید.";

  return [
    mk("g12-3-2-pp-struct", "کاربرد درست مجهول دوفعلی موازی (be + P.P. and P.P.) یا عبارت حرف‌اضافه‌دار (be put an end to)", coreOk, coreMsg),
    mk("g12-3-2-pp-guard", "نبود حذف be و نبود فعل دوم به شکل ساده (V1) پس از and", guardOk, guardMsg),
    mk("g12-3-2-pp-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkHaveToNegQuestion(sentence: string): RetrievalCheckItem[] {
  const missBe = detectMissingBeInModalPassive(sentence);
  const v1Err = detectV1InsteadOfPpAfterModalBe(sentence);
  const actErr = detectActiveForPassiveModal(sentence);
  const coreOk = detectValidModalPassiveSentence(sentence, "have-to-and-neg-question");
  const guardOk = !missBe && !v1Err && !actErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = missBe
    ? `حذف «be» («${missBe}»): پس از have/has/had to یا شکل منفی/سؤالی فعل ناقص حتماً «be + P.P.» بیاورید.`
    : v1Err
      ? `شکل ساده پس از be («${v1Err}»): بعد از be حتماً از شکل سوم فعل (P.P.) استفاده کنید.`
      : actErr
        ? `ساختار معلوم برای فاعل پذیرنده («${actErr}»): از مجهول «have to be + P.P.» یا منفی/سؤالی مجهول استفاده کنید.`
        : coreOk
          ? "کاربرد مجهول با have/has/had to، یا شکل منفی (mustn't / shouldn't be + P.P.)، یا سؤالی (Should ... be + P.P.?) کاملاً دقیق است."
          : "جمله‌ای با مجهول «have/has/had to be + P.P.»، یا منفی («mustn't / shouldn't be + P.P.»)، یا سؤالی («Should the parents be called?») بنویسید.";

  const guardMsg = missBe || v1Err || actErr
    ? "در حالت have to، منفی و سؤالی، حضور «be + P.P.» را دقیق رعایت کنید."
    : "رعایت دقیق ساختار مجهول در قالب have to، منفی یا سؤالی تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل با حداقل ۶ واژه بنویسید (مثلاً Should the parents be called by the principal?)."
    : fullOk
      ? "ساختار مجهول have to / منفی / سؤالی شما کاملاً استاندارد است."
      : "نکتهٔ مشخص‌شده را اصلاح کنید.";

  return [
    mk("g12-3-2-hq-struct", "کاربرد درست مجهول have/has/had to، یا منفی (mustn't/shouldn't be + P.P.)، یا سؤالی مجهول", coreOk, coreMsg),
    mk("g12-3-2-hq-guard", "نبود حذف be، نبود V1 پس از be و رعایت صحیح ساختار مجهول", guardOk, guardMsg),
    mk("g12-3-2-hq-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

export function checkModalPassiveRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-3-2-core-modal-passive"
    ? checkCoreModalPassive(sentence)
    : field.targetTense === "g12-3-2-parallel-and-phrasal"
      ? checkParallelAndPhrasal(sentence)
      : checkHaveToNegQuestion(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
