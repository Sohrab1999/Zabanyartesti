/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-3-1`
 * (زمان گذشتهٔ کامل و مرور زمان‌ها — درس ۳ پایه دوازدهم).
 * ۳ محور: (۱) تقدم زمانی با `before / by the time / after / because`، (۲) مجهول `had been + P.P.` یا سؤالی `Why had ... been + P.P.?`،
 * (۳) تقابل مرور زمان‌ها (`since + V2` با حال کامل، `while` هم‌زمان، یا `have just + P.P.`).
 */

import {
  detectHadWithoutPastContext, detectPastPerfectPassiveError, detectPresentPerfectInPastContext,
  detectReversedBeforeAfter, detectValidPastPerfectSentence,
} from "./past-perfect-tense-review";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkBeforeAfterOrder(sentence: string): RetrievalCheckItem[] {
  const revErr = detectReversedBeforeAfter(sentence);
  const ppErr = detectPresentPerfectInPastContext(sentence);
  const coreOk = detectValidPastPerfectSentence(sentence, "before-after-order");
  const guardOk = !revErr && !ppErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = revErr
    ? `جابه‌جایی زمان دو سوی ربط‌دهنده («${revErr}»): بلافاصله بعد از before / by the time گذشتهٔ ساده (V2) و بعد از after / because گذشتهٔ کامل (had + P.P.) می‌آید.`
    : ppErr
      ? `استفاده از حال کامل در بافت گذشته («${ppErr}»): برای تقدم بر یک عمل گذشته، به‌جای have/has از had + P.P. استفاده کن.`
      : coreOk
        ? "ترتیب دو عمل در گذشته (عمل اول had + P.P. و عمل دوم V2 همراه با ربط‌دهندهٔ دقیق) کاملاً درست است."
        : "جمله‌ای با ترکیب گذشتهٔ کامل (had + P.P.)، گذشتهٔ ساده (V2) و یکی از نشانه‌های before / by the time / after / because بنویسید.";

  const guardMsg = revErr
    ? "عمل زودتر را با had + P.P. و عمل دیرتر را با گذشتهٔ ساده (V2) در جای درست قرار دهید."
    : ppErr
      ? "در بافت گذشته، have/has را به had تغییر دهید."
      : "تطابق دقیق خط زمان ۲نقطه‌ای و نبود خطای حال کامل در بافت گذشته تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل انگلیسی با حداقل ۶ واژه بنویسید (مثلاً By the time you called me, I had written most parts of my book.)."
    : fullOk
      ? "ساختار گذشتهٔ کامل و ترتیب زمانی دو بند کاملاً استاندارد است."
      : "نکتهٔ گزارش‌شده را اصلاح کنید.";

  return [
    mk("g12-3-1-ba-core", "کاربرد درست گذشتهٔ کامل (had + P.P.) + گذشتهٔ ساده (V2) با before / by the time / after / because", coreOk, coreMsg),
    mk("g12-3-1-ba-guard", "نبود جابه‌جایی زمان دو طرف before/after و نبود have/has در بافت گذشته", guardOk, guardMsg),
    mk("g12-3-1-ba-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkPassiveQuestion(sentence: string): RetrievalCheckItem[] {
  const passErr = detectPastPerfectPassiveError(sentence);
  const ppErr = detectPresentPerfectInPastContext(sentence);
  const revErr = detectReversedBeforeAfter(sentence);
  const coreOk = detectValidPastPerfectSentence(sentence, "passive-question");
  const guardOk = !passErr && !ppErr && !revErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = passErr
    ? `خطای مجهول یا سؤالی گذشتهٔ کامل («${passErr}»): فرمول مجهول «had been + P.P.» است و در سؤالی فقط «had» پیش از فاعل می‌آید (Why had the doctor been called?).`
    : ppErr
      ? `استفاده از حال کامل در بافت گذشته («${ppErr}»): برای گذشتهٔ کامل مجهول از had been + P.P. استفاده کن.`
      : revErr
        ? `ترتیب دو طرف ربط‌دهنده («${revErr}») را اصلاح کنید.`
        : coreOk
          ? "ساختار مجهول گذشتهٔ کامل (had been + P.P. / Why had ... been + P.P.?) کاملاً دقیق است."
          : "جمله‌ای با مجهول گذشتهٔ کامل (had been + P.P.) یا سؤالی آن (Why had the doctor been called before I was told?) بنویسید.";

  const guardMsg = passErr
    ? "وجود «been» را کنترل کنید و در جملهٔ سؤالی فقط «had» را پیش از فاعل قرار دهید."
    : ppErr || revErr
      ? "زمان گذشتهٔ کامل و ترتیب دو بند را اصلاح کنید."
      : "حضور دقیق been، نبود خطای معلوم به‌جای مجهول و ترتیب صحیح سؤالی تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل با حداقل ۶ واژه بنویسید (مثلاً Why had the doctor been called before I was told?)."
    : fullOk
      ? "ساختار مجهول و سؤالی گذشتهٔ کامل شما بی‌نقص است."
      : "خطای علامت‌گذاری‌شده را برطرف کنید.";

  return [
    mk("g12-3-1-pq-core", "کاربرد درست مجهول گذشتهٔ کامل (had been + P.P.) یا سؤالی آن (had + S + been + P.P.?)", coreOk, coreMsg),
    mk("g12-3-1-pq-guard", "نبود حذف been و نبود جابه‌جایی غلط «had been» پیش از فاعل در سؤالی", guardOk, guardMsg),
    mk("g12-3-1-pq-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkTenseContrast(sentence: string): RetrievalCheckItem[] {
  const hadCtxErr = detectHadWithoutPastContext(sentence);
  const ppErr = detectPresentPerfectInPastContext(sentence);
  const coreOk = detectValidPastPerfectSentence(sentence, "tense-contrast-since-while");
  const guardOk = !hadCtxErr && !ppErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = hadCtxErr
    ? `کاربرد بی‌مورد had در بافت حال («${hadCtxErr}»): پس از حال کامل با since از گذشتهٔ ساده (V2) و در گفتگوی حال با just از have/has just + P.P. استفاده می‌شود.`
    : ppErr
      ? `تداخل حال کامل با بافت گذشته («${ppErr}»): قیدها و زمان مرجع جمله را هماهنگ کنید.`
      : coreOk
        ? "تقابل دقیق مرور زمان‌ها (since زمانی + V2 با حال کامل، while هم‌زمان، یا have just + P.P.) تأیید شد."
        : "جمله‌ای برای مرور زمان‌ها با «have/has + P.P. ... since + V2»، یا دو عمل هم‌زمان با «while» (was/were V-ing)، یا «have just + P.P.» بنویسید.";

  const guardMsg = hadCtxErr
    ? "در بافت حال (since پس از have/has یا پاسخ فوری حال)، از had + P.P. پرهیز کنید."
    : ppErr
      ? "بافت زمانی دو بند را با هم هماهنگ کنید."
      : "مرزبندی دقیق حال کامل، گذشتهٔ ساده و گذشتهٔ استمراری هم‌زمان تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل با حداقل ۶ واژه بنویسید (مثلاً While he was reading a newspaper, his dog was lying beside him.)."
    : fullOk
      ? "تفکیک زمان‌ها در جملهٔ شما کاملاً دقیق و استاندارد است."
      : "نکتهٔ مشخص‌شده را اصلاح کنید.";

  return [
    mk("g12-3-1-tc-core", "کاربرد دقیق مرور زمان‌ها (since + V2 با حال کامل، while هم‌زمان یا have just + P.P.)", coreOk, coreMsg),
    mk("g12-3-1-tc-guard", "نبود had + P.P. بی‌مورد در بافت حال و هماهنگی زمانی دو بند", guardOk, guardMsg),
    mk("g12-3-1-tc-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

export function checkPastPerfectRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-3-1-before-after-order"
    ? checkBeforeAfterOrder(sentence)
    : field.targetTense === "g12-3-1-passive-question"
      ? checkPassiveQuestion(sentence)
      : checkTenseContrast(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
