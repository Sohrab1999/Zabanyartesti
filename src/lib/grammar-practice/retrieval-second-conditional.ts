/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-2-2`
 * (جملات شرطی نوع دوم و مرور انواع شرطی — درس ۲، `grammar.ts` خطوط ۱۳۹۳–۱۵۵۳).
 * ۳ محور: (۱) شرطی نوع دوم و `were`، (۲) حذف `if` با `Were / Had ... not` یا شرطی نوع سوم، (۳) `unless` / تگ شرطی / ادات جایگزین.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import {
  detectHadSingleConfusedWithType3, detectHadntInversion, detectMixedType1Type2Mismatch,
  detectTagOnIfClause, detectUnlessDoubleNegative, detectValidConditionalSentence,
  detectWouldOrWillInIfClause,
} from "./second-conditional";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkSecondWere(sentence: string): RetrievalCheckItem[] {
  const ifErr = detectWouldOrWillInIfClause(sentence);
  const hadErr = detectHadSingleConfusedWithType3(sentence);
  const mixErr = detectMixedType1Type2Mismatch(sentence);
  const coreOk = detectValidConditionalSentence(sentence, "second-were");
  const guardOk = !ifErr && !hadErr && !mixErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = ifErr
    ? `آوردن would/will در بند if («${ifErr}»): در بند شرط هرگز would یا will نمی‌آید؛ باید گذشتهٔ ساده (V2 / were / didn't) به کار ببری.`
    : hadErr
      ? `تلهٔ had تکی («${hadErr}»): در اینجا «had» به معنای «داشتم» (گذشتهٔ ساده = نوع ۲) است؛ جواب شرط باید would/could + V1 باشد نه would have + P.P..`
      : mixErr
        ? `ناهماهنگی زمان دو بند («${mixErr}»): بند if گذشتهٔ ساده با جواب شرط would/could/might + V1 جفت می‌شود.`
        : coreOk
          ? "ساختار شرطی نوع دوم (If + Past Simple / were, would/could/might + V1) کاملاً دقیق است."
          : "جمله‌ای در شرطی نوع دوم بنویسید (مثلاً If I were you, I would tell my parents.).";

  const guardMsg = ifErr
    ? `فعل ناقص را از بند if در «${ifErr}» حذف و به گذشتهٔ ساده تبدیل کنید.`
    : hadErr
      ? `در «${hadErr}» جواب شرط را به would/could + V1 اصلاح کنید.`
      : mixErr
        ? `تناسب زمانی دو بند را در «${mixErr}» هم‌تراز کنید.`
        : "نبود would/will در بند if، دقت در تلهٔ had تکی و هماهنگی دو بند تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل شرطی با دست‌کم ۶ واژه بنویسید (مثلاً If I had enough money, I could visit six countries.)."
    : fullOk
      ? "جملهٔ شرطی نوع دوم شما از نظر ساختار و زمان کاملاً استاندارد است."
      : "خطای مشخص‌شده را برطرف کنید تا جملهٔ شرطی نوع دوم کامل شود.";

  return [
    mk("g12-2-2-sw-core", "کاربرد درست شرطی نوع دوم (If + V2 / were, would / could / might + V1)", coreOk, coreMsg),
    mk("g12-2-2-sw-guard", "نبود would/will در بند if، نبود تلهٔ had تکی و هماهنگی زمانی دو بند", guardOk, guardMsg),
    mk("g12-2-2-sw-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkInversionType3(sentence: string): RetrievalCheckItem[] {
  const hadntErr = detectHadntInversion(sentence);
  const ifErr = detectWouldOrWillInIfClause(sentence);
  const hadErr = detectHadSingleConfusedWithType3(sentence);
  const qMarkErr = /^(?:were|had)\b/i.test(sentence.trim()) && sentence.trim().endsWith("?");
  const coreOk = detectValidConditionalSentence(sentence, "inversion-type3");
  const guardOk = !hadntErr && !ifErr && !hadErr && !qMarkErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = hadntErr
    ? `ممنوعیت مخفف Hadn't در آغاز جمله («${hadntErr}»): در حذف if شرطی نوع سوم باید «Had + Subject + not + P.P.» بنویسی (نه Hadn't).`
    : qMarkErr
      ? "در حذف if با Were یا Had، جمله همچنان خبری است و در پایان آن علامت سؤال نمی‌گذاریم."
      : ifErr || hadErr
        ? `خطای زمان در «${ifErr ?? hadErr}»: در نوع سوم «had + P.P.» با «would/could + have + P.P.» جفت می‌شود.`
        : coreOk
          ? "ساختار حذف if با Were / Had (... not) یا شرطی نوع سوم کاملاً دقیق است."
          : "جمله‌ای با حذف if («Were I rich, ...» یا «Had we not missed...») یا شرطی نوع سوم کامل بنویسید.";

  const guardMsg = hadntErr
    ? "عبارت آغازین را به شکل «Had + فاعل + not + P.P.» بدون مخفف اصلاح کنید."
    : qMarkErr
      ? "علامت سؤال پایانی را به نقطه تغییر دهید."
      : ifErr || hadErr
        ? "زمان دو بند شرطی را اصلاح کنید."
        : "نبود Hadn't در ابتدا، نبود علامت سؤال اضافی و دقت ساختار نوع سوم تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل با حداقل ۶ واژه بنویسید (مثلاً Were I rich, I might spend all my time traveling.)."
    : fullOk
      ? "ساختار وارونگی حذف if / شرطی نوع سوم بی‌نقص است."
      : "خطای گزارش‌شده را اصلاح کنید.";

  return [
    mk("g12-2-2-it-core", "کاربرد درست حذف if با Were / Had (... not) یا شرطی نوع سوم کامل", coreOk, coreMsg),
    mk("g12-2-2-it-guard", "نبود Hadn't در آغاز جمله و نبود علامت سؤال در شرطی وارونه", guardOk, guardMsg),
    mk("g12-2-2-it-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkUnlessTagAlt(sentence: string): RetrievalCheckItem[] {
  const unlessErr = detectUnlessDoubleNegative(sentence);
  const tagErr = detectTagOnIfClause(sentence);
  const ifErr = detectWouldOrWillInIfClause(sentence);
  const coreOk = detectValidConditionalSentence(sentence, "unless-tag-alt");
  const guardOk = !unlessErr && !tagErr && !ifErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = unlessErr
    ? `دو منفی نادرست پس از unless («${unlessErr}»): چون unless معادل «if ... not» است، فعلِ بند متصل به unless باید مثبت باشد.`
    : tagErr
      ? `ساخت تگ روی بند if («${tagErr}»): عبارت الحاق در جملات شرطی همیشه روی «جواب شرط» ساخته می‌شود (مثلاً won't they?).`
      : ifErr
        ? `آوردن would/will در بند شرط («${ifErr}») مجاز نیست.`
        : coreOk
          ? "کاربرد دقیق unless با فعل مثبت، تگ روی جواب شرط یا ادات شرط جایگزین (provided that / as long as) تأیید شد."
          : "جمله‌ای با «unless + فعل مثبت»، یا «تگ روی جواب شرط»، یا «provided that / as long as» بنویسید.";

  const guardMsg = unlessErr
    ? `فعل منفی درون «${unlessErr}» را مثبت کنید (مثلاً unless you have enough money).`
    : tagErr
      ? "عبارت الحاق را دقیقاً بر اساس فعل کمکیِ جواب شرط بسازید."
      : ifErr
        ? "would/will را از بند شرط حذف کنید."
        : "نبود دو منفی با unless و دقت ساخت تگ روی جواب شرط تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل با دست‌کم ۶ واژه بنویسید (مثلاً You can't buy this car unless you have enough money.)."
    : fullOk
      ? "نکات کنکوری unless، تگ شرطی و ادات جایگزین با دقت کامل رعایت شده‌اند."
      : "خطای علامت‌گذاری‌شده را برطرف کنید.";

  return [
    mk("g12-2-2-ut-core", "کاربرد درست unless (+ فعل مثبت)، تگ روی جواب شرط یا ادات جایگزین (provided that / as long as)", coreOk, coreMsg),
    mk("g12-2-2-ut-guard", "نبود دو منفی با unless و نبود تگ روی بند if", guardOk, guardMsg),
    mk("g12-2-2-ut-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

export function checkSecondConditionalRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-2-2-second-were"
    ? checkSecondWere(sentence)
    : field.targetTense === "g12-2-2-inversion-type3"
      ? checkInversionType3(sentence)
      : checkUnlessTagAlt(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
