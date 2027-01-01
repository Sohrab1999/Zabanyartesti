/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-1-4`
 * (کلمات ربط همپایه‌ساز و جفتی — نگارش، `grammar.ts` خطوط ۸۹۱–۱۰۵۳).
 * ۳ محور: (۱) جملهٔ مرکب با `, so` / `, for`، (۲) وارونگی پس از `, nor`، (۳) جفتی‌ها / `, yet` / `although` بدون `but`.
 */

import {
  detectAlthoughWithBut, detectCommaAfterFanboys, detectCorrelativeMismatch,
  detectNorWithoutInversion, detectSoForSwap, detectValidConjunctionSentence,
} from "./conjunctions";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkSoForCompound(sentence: string): RetrievalCheckItem[] {
  const swapErr = detectSoForSwap(sentence);
  const commaErr = detectCommaAfterFanboys(sentence);
  const althoughButErr = detectAlthoughWithBut(sentence);
  const coreOk = detectValidConjunctionSentence(sentence, "so-for-compound");
  const guardOk = !swapErr && !commaErr && !althoughButErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = swapErr
    ? `جهت علت و معلول در «${swapErr}» برعکس شده است: «, so» همیشه پیش از نتیجه (معلول) و «, for» پیش از دلیل (علت) می‌آید.`
    : commaErr
      ? `کاما در «${commaErr}» اشتباهاً پس از حرف ربط گذاشته شده؛ در جملهٔ مرکب کاما همیشه پیش از FANBOYS می‌آید (مثل «, so»).`
      : coreOk
        ? "ساختار جملهٔ مرکب با کاما پیش از «so» یا «for» و دو جملهٔ کامل به‌درستی ساخته شده است."
        : "یک جملهٔ مرکب کامل بنویسید که دو جملهٔ مستقل را با «, so» (نتیجه) یا «, for» (دلیل) به هم وصل کند (مثلاً Saeed studied a lot, so he passed the exam.).";

  const guardMsg = swapErr
    ? "جای علت و نتیجه را بررسی کن و بین «, so» و «, for» انتخاب درست را انجام بده."
    : commaErr
      ? "کاما را از بعدِ حرف ربط بردار و دقیقاً پیش از «so» یا «for» قرار بده."
      : althoughButErr
        ? "«although / though / even though» هم‌زمان با «but» در یک جمله به کار نمی‌رود."
        : "نبود جابه‌جایی so/for، نبود کامای پس از حرف ربط و نبود تداخل although+but تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "دو جملهٔ کامل انگلیسی با دست‌کم ۶ واژه بنویسید (مثلاً My brother was upset, for he had lost his money.)."
    : fullOk
      ? "جملهٔ مرکب با رعایت کامل جهت علت/معلول و نقطه‌گذاری استاندارد نگارش کامل است."
      : "خطای علامت‌گذاری‌شده را برطرف کنید تا هر دو بند و نقطه‌گذاری کامل شوند.";

  return [
    mk("g12-1-4-sf-core", "ساخت جملهٔ مرکب با «, so» (نتیجه) یا «, for» (دلیل) میان دو جملهٔ کامل", coreOk, coreMsg),
    mk("g12-1-4-sf-guard", "نبود جابه‌جایی so/for و نبود کاما پس از حرف ربط (so, / for,)", guardOk, guardMsg),
    mk("g12-1-4-sf-full", "جملهٔ مرکب کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkNorInversion(sentence: string): RetrievalCheckItem[] {
  const norErr = detectNorWithoutInversion(sentence);
  const commaErr = detectCommaAfterFanboys(sentence);
  const coreOk = detectValidConjunctionSentence(sentence, "nor-inversion");
  const guardOk = !norErr && !commaErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = norErr === "positive-first-clause-before-nor"
    ? "جملهٔ اول پیش از «, nor» باید منفی باشد (دارای n't / not / never) تا «nor» ادامهٔ نفی دوم را بیان کند."
    : norErr
      ? `پس از «nor» ترتیب جمله‌واره باید پرسشی/وارونه باشد (nor + فعل کمکی + فاعل + فعل)، نه «${norErr}».`
      : commaErr
        ? `کاما در «${commaErr}» اشتباهاً پس از حرف ربط آمده؛ الگوی صحیح «, nor + Aux + Subject + Verb» است.`
        : coreOk
          ? "بند اول منفی همراه با «, nor + فعل کمکی + فاعل» (ساختار وارونه) کاملاً دقیق به کار رفته است."
          : "جمله‌ای با بند اول منفی و ادامهٔ «, nor + فعل کمکی + فاعل + فعل» بنویسید (مثلاً She didn't read the book, nor did she watch the movie.).";

  const guardMsg = norErr === "positive-first-clause-before-nor"
    ? "بند اول را منفی کن (مانند didn't / doesn't / isn't) و سپس «, nor + Aux + Subject» بیاور."
    : norErr
      ? `بخش «${norErr}» را به ساختار وارونه (مثل nor does he eat / nor did she watch / nor is it) اصلاح کن.`
      : commaErr
        ? "کاما را پیش از nor بگذار و پس از nor هیچ کامایی قرار نده."
        : "هم منفی بودن بند نخست و هم وارونگی دقیق پس از «, nor» تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل دو‌بخشی با حداقل ۶ واژه بنویسید (مثلاً He doesn't eat cake, nor does he eat biscuits.)."
    : fullOk
      ? "ساختار «بند منفی + , nor + وارونگی» از نظر دستوری و نگارشی بی‌نقص است."
      : "ساختار منفی بند اول و وارونگی فعل کمکی پس از «, nor» را بازبینی کنید.";

  return [
    mk("g12-1-4-nor-core", "بند اول منفی + «, nor + فعل کمکی + فاعل + فعل» (وارونگی اجباری)", coreOk, coreMsg),
    mk("g12-1-4-nor-guard", "نبود ترتیب خبری پس از nor و نبود کامای غلط پس از حرف ربط", guardOk, guardMsg),
    mk("g12-1-4-nor-full", "جملهٔ مرکب کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkCorrelativeYetAlthough(sentence: string): RetrievalCheckItem[] {
  const corrErr = detectCorrelativeMismatch(sentence);
  const althoughButErr = detectAlthoughWithBut(sentence);
  const commaErr = detectCommaAfterFanboys(sentence);
  const coreOk = detectValidConjunctionSentence(sentence, "correlative-yet-although");
  const guardOk = !corrErr && !althoughButErr && !commaErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = corrErr
    ? `جفت ربطی در «${corrErr}» ناهماهنگ است: both...and، either...or، neither...nor، whether...or و not only...but also.`
    : althoughButErr
      ? `تداخل فارسی در «${althoughButErr}»: هرگاه although / though / even though در جمله باشد، دیگر از «but» استفاده نمی‌کنیم.`
      : commaErr
        ? `کاما در «${commaErr}» اشتباهاً پس از حرف ربط قرار گرفته است.`
        : coreOk
          ? "کاربرد جفت ربطی هماهنگ، «, yet» (تضاد غیرمنتظره) یا «although / though / even though» بدون «but» کاملاً صحیح است."
          : "جمله‌ای با یکی از ۶ جفت ربطی (neither...nor / not only...but also / both...and / either...or / whether...or)، یا «, yet» یا «although» (بدون but) بنویسید.";

  const guardMsg = corrErr
    ? `جفت «${corrErr}» را با زوج استاندارد خودش کامل کنید.`
    : althoughButErr
      ? "واژهٔ «but» را حذف کنید و فقط یک کاما میان دو بند بگذارید (Although ..., we ...)."
      : commaErr
        ? "کاما را پیش از حرف ربط قرار دهید، نه پس از آن."
        : "نبود ناهماهنگی جفتی، نبود تداخل although+but و درستی نقطه‌گذاری تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل انگلیسی با دست‌کم ۶ واژه بنویسید (مثلاً Although it was raining heavily, we went to the stadium.)."
    : fullOk
      ? "ساختار جفتی یا تضاد غیرمستقیم با رعایت دقیق نکات نگارشی کامل است."
      : "خطای گزارش‌شده را اصلاح کنید تا ساختار جمله کاملاً استاندارد شود.";

  return [
    mk("g12-1-4-cya-core", "کاربرد درست ربطی جفتی هماهنگ، «, yet» یا «although/even though» بدون «but»", coreOk, coreMsg),
    mk("g12-1-4-cya-guard", "نبود ناهماهنگی جفتی (neither...or)، نبود although+but و نبود کامای غلط", guardOk, guardMsg),
    mk("g12-1-4-cya-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

export function checkConjunctionsRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-1-4-so-for-compound"
    ? checkSoForCompound(sentence)
    : field.targetTense === "g12-1-4-nor-inversion"
      ? checkNorInversion(sentence)
      : checkCorrelativeYetAlthough(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
