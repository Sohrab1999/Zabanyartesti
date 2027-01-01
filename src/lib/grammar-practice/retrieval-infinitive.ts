/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-11:g11-3-3` (مصدر با `to` — صفحات ۹۷ تا ۹۹).
 * پوشش ۳ محور: (۱) منفی مصدر `not to V1` یا بیان هدف (`in order to / so that`)، (۲) `make / let / help`، و (۳) تقابل `stop` یا `too / enough`.
 */

import {
  detectConjugatedAfterTo, detectNotToOrderError, detectPurposeMarkerMismatch, detectStopPattern,
  detectToAfterMakeLetActive, detectTooEnoughPositionError, detectValidInfinitiveWithTo,
  detectValidMakeLetHelp, detectValidPurposeStructure, detectValidTooOrEnough,
} from "./infinitive-with-to";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;
const NOT_TO_VALID_RE = /\bnot\s+to\s+[a-z]{2,}\b/i;

function checkNegOrPurpose(sentence: string): RetrievalCheckItem[] {
  const notToErr = detectNotToOrderError(sentence);
  const conjErr = detectConjugatedAfterTo(sentence);
  const purposeErr = detectPurposeMarkerMismatch(sentence);
  const hasNotTo = NOT_TO_VALID_RE.test(sentence) && !notToErr;
  const purposeKind = detectValidPurposeStructure(sentence);

  const coreOk = (hasNotTo || purposeKind !== null) && !notToErr && !purposeErr;
  const verbOk = !conjErr && !notToErr && (detectValidInfinitiveWithTo(sentence) || purposeKind === "clause");
  const completeOk = coreOk && verbOk && wordCount(sentence) >= 5;

  const coreMsg = notToErr
    ? `جایگاه «not» نادرست است («${notToErr}»): برای منفی کردن مصدر با to همیشه «not to + V1» بنویسید.`
    : purposeErr
      ? `ساختار هدف ناهماهنگ است («${purposeErr}»): بعد از in order to / so as to فعل ساده (V1) و بعد از so that / in order that جملهٔ کامل (فاعل + فعل ناقص) می‌آید.`
      : hasNotTo
        ? "ساختار منفی مصدر با «not to + V1» به‌درستی در جمله به کار رفته است."
        : purposeKind === "clause"
          ? "ساختار هدفِ جمله‌ای (so that / in order that + Subject + Modal + V1) کاملاً درست است."
          : purposeKind === "phrase"
            ? "ساختار هدفِ عبارتی (in order to / so as to + V1) کاملاً درست است."
            : "جمله‌ای با «not to + V1» (مثل promised not to make) یا بیان هدف (in order to + V1 / so that + subject + modal) بنویسید.";

  const verbMsg = conjErr
    ? `پس از علامت مصدری to نباید فعل صرف شود («${conjErr}»)؛ همیشه شکل سادهٔ فعل (V1) بگذارید.`
    : verbOk
      ? "شکل سادهٔ فعل (V1) بدون هیچ پسوند اضافی (-s / -ed / -ing) رعایت شده است."
      : "اطمینان حاصل کنید که فعل پس از to یا فعل ناقص، دقیقاً به صورت ساده (V1) آمده باشد.";

  const completeMsg = wordCount(sentence) < 5
    ? "یک جملهٔ کامل با حداقل ۵ واژه بنویسید (مثلاً She promised not to make that mistake.)."
    : completeOk
      ? "جمله از نظر ساختار منفی/هدف، شکل سادهٔ فعل و کامل بودن بافت کاملاً استاندارد است."
      : "خطای علامت‌گذاری‌شده را اصلاح کنید تا ساختار جمله کامل و درست شود.";

  return [
    mk("g11-3-3-np-core", "کاربرد درست «not to + V1» یا ساختار هدف (in order to / so that)", coreOk, coreMsg),
    mk("g11-3-3-np-v1", "رعایت شکل سادهٔ فعل (V1) و نبود صرف بعد از to", verbOk, verbMsg),
    mk("g11-3-3-np-full", "کامل بودن جمله و هماهنگی ساختار عبارتی/جمله‌ای", completeOk, completeMsg),
  ];
}

function checkMakeLetHelp(sentence: string): RetrievalCheckItem[] {
  const badMakeLet = detectToAfterMakeLetActive(sentence);
  const conjErr = detectConjugatedAfterTo(sentence);
  const validKind = detectValidMakeLetHelp(sentence);
  const verbOk = validKind !== null && !badMakeLet;
  const noBadTo = !badMakeLet && !conjErr;
  const fullOk = verbOk && noBadTo && wordCount(sentence) >= 5;

  const verbMsg = badMakeLet
    ? `پس از let و make (به معنای وادار کردن در حالت معلوم) آوردن to ممنوع است («${badMakeLet}»)؛ to را حذف کنید و V1 بگذارید.`
    : validKind === "causative-bare"
      ? "ساختار «make / let + مفعول + V1» بدون to کاملاً درست است."
      : validKind === "help"
        ? "ساختار «help + مفعول + (to) V1» درست است (پس از help هر دو صورت V1 و to V1 مجازند)."
        : validKind === "product-make"
          ? "کاربرد make به معنای «ساختن برای هدف» همراه با «to + V1» کاملاً درست است."
          : validKind === "passive-make"
            ? "کاربرد حالت مجهول «be made + to V1» (پیش‌درآمد پایه دوازدهم) کاملاً درست است."
            : "جمله‌ای با let + obj + V1، make + person + V1 (یا مجهول/ساختن با to V1)، یا help + obj + (to) V1 بنویسید.";

  const toMsg = badMakeLet
    ? `حذف to در «${badMakeLet}» الزامی است.`
    : conjErr
      ? `پس از to شکل سادهٔ فعل (V1) لازم است نه «${conjErr}».`
      : "هیچ خطای «to اضافه بعد از let/make» یا صرف نادرست فعل دیده نشد.";

  const fullMsg = wordCount(sentence) < 5
    ? "جملهٔ کامل با حداقل ۵ واژه بنویسید (مثلاً The teacher didn't let the students speak.)."
    : fullOk
      ? "قانون نکتهٔ ۶ منبع دربارهٔ make / let / help در این جمله کاملاً رعایت شده است."
      : "ساختار فعل و مفعول را مطابق نکتهٔ ۶ اصلاح کنید.";

  return [
    mk("g11-3-3-mlh-pattern", "کاربرد الگوی درست make / let / help با مفعول و فعل دوم", verbOk, verbMsg),
    mk("g11-3-3-mlh-no-bad-to", "نبود to اضافه بعد از let و make معلوم (و حفظ V1)", noBadTo, toMsg),
    mk("g11-3-3-mlh-full", "کامل بودن جمله با حداقل ۵ واژه و بدون خطای صرفی", fullOk, fullMsg),
  ];
}

function checkStopOrTooEnough(sentence: string): RetrievalCheckItem[] {
  const stopKind = detectStopPattern(sentence);
  const tooEnoughOk = detectValidTooOrEnough(sentence);
  const tooEnoughErr = detectTooEnoughPositionError(sentence);
  const conjErr = detectConjugatedAfterTo(sentence);
  const targetOk = (stopKind !== null || tooEnoughOk) && !tooEnoughErr;
  const formOk = !tooEnoughErr && !conjErr && (stopKind !== null || tooEnoughOk);
  const fullOk = targetOk && formOk && wordCount(sentence) >= 4;

  const targetMsg = tooEnoughErr
    ? `جایگاه enough نادرست است («${tooEnoughErr}»): enough قبل از اسم (enough money) و بعد از صفت (old enough) قرار می‌گیرد.`
    : stopKind === "stop-gerund"
      ? "الگوی «stop + V-ing» (ترک همیشگی یک عمل/عادت) به‌درستی شناسایی شد."
      : stopKind === "stop-infinitive"
        ? "الگوی «stop + to V1» (توقف موقت برای انجام کار دوم) به‌درستی شناسایی شد."
        : tooEnoughOk
          ? "ساختار «too + صفت + to V1» یا «enough + اسم / صفت + enough + to V1» کاملاً درست است."
          : "جمله‌ای با تقابل stop (He stopped smoking. / I stopped to buy a newspaper.) یا too / enough + to V1 بنویسید.";

  const formMsg = conjErr
    ? `بعد از to نباید فعل صرف شود («${conjErr}»)؛ شکل سادهٔ فعل (V1) بنویسید.`
    : tooEnoughErr
      ? `ترتیب «${tooEnoughErr}» را اصلاح کنید.`
      : formOk
        ? "شکل فعل دوم (V-ing یا to V1) و جایگاه قید/صفت/اسم کاملاً درست است."
        : "در stop + V-ing از اسم مصدر و در stop / too / enough از to + V1 استفاده کنید.";

  const fullMsg = wordCount(sentence) < 4
    ? "یک جملهٔ کامل با حداقل ۴ واژه بنویسید (مثلاً I stopped to buy a newspaper.)."
    : fullOk
      ? "ساختار هدف با دقت کامل و بدون خطای جایگاه یا صرف فعل ساخته شده است."
      : "جمله را بر اساس راهنمای بالا بازبینی کنید.";

  return [
    mk("g11-3-3-st-core", "کاربرد الگوی تقابلی stop (+ V-ing / to V1) یا ساختار too / enough + to V1", targetOk, targetMsg),
    mk("g11-3-3-st-form", "درستی شکل فعل دوم و جایگاه دقیق enough (قبل اسم / بعد صفت)", formOk, formMsg),
    mk("g11-3-3-st-full", "کامل بودن جمله و نبود خطای صرفی پس از to", fullOk, fullMsg),
  ];
}

export function checkInfinitiveRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g11-3-3-infinitive-neg-purpose"
    ? checkNegOrPurpose(sentence)
    : field.targetTense === "g11-3-3-make-let-help" ? checkMakeLetHelp(sentence) : checkStopOrTooEnough(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
