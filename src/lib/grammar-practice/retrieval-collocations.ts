/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-1-3` (کلمات هم‌آیندی — صفحات ۱۶ و ۱۷).
 * پوشش ۳ محور: (۱) فعل + اسم، (۲) صفت + اسم / اسم + اسم، و (۳) ساختارهای حرف‌اضافه‌ای و ثابت.
 */

import {
  detectIntensifierSwap, detectLiteralPersianVerb, detectMakeDoSwap,
  detectValidCollocationSentence, detectWrongCollocationPrep,
} from "./collocations";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkVerbNoun(sentence: string): RetrievalCheckItem[] {
  const makeDoErr = detectMakeDoSwap(sentence);
  const literalErr = detectLiteralPersianVerb(sentence);
  const prepErr = detectWrongCollocationPrep(sentence);
  const coreOk = detectValidCollocationSentence(sentence, "verb-noun") && !makeDoErr && !literalErr && !prepErr;
  const guardOk = !makeDoErr && !literalErr && !prepErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 4;

  const coreMsg = makeDoErr
    ? `جابه‌جایی make/do («${makeDoErr}»): تکلیف/ورزش/آزمایش با do می‌آیند، اما اشتباه/سر و صدا/پیشنهاد/گفت‌وگو با make هم‌آیندند.`
    : literalErr
      ? `فعل ترجمه‌تحت‌اللفظی از فارسی («${literalErr}»): به جای فعل عمومی فارسی از فعل اختصاصی کتاب (take photos، pay attention، board a plane، bake a cake) استفاده کنید.`
      : prepErr
        ? `حرف اضافهٔ ثابت هم‌آیندی («${prepErr}») نادرست است؛ برای نمونه pay attention to، have access to و put emphasis on.`
        : coreOk
          ? "هم‌آیندی «فعل + اسم» از جدول رسمی کتاب (با پذیرش شکل صرف‌شده و دوصورتی‌های مجاز) به‌درستی به کار رفته است."
          : "جمله‌ای با یکی از هم‌آیندی‌های «فعل + اسم» کتاب بنویسید (مثلاً make a mistake، do homework، take photos، pay attention to، board a plane یا burst into tears).";

  const guardMsg = makeDoErr
    ? `عبارت «${makeDoErr}» را با جفت درست make/do اصلاح کنید.`
    : literalErr
      ? `به جای «${literalErr}» فعل طبیعی و اختصاصی انگلیسی را بنویسید.`
      : prepErr
        ? `حرف اضافهٔ «${prepErr}» را مطابق جدول منبع تصحیح کنید.`
        : "نبود خلط make/do، نبود فعل ترجمه‌تحت‌اللفظی و درستی حرف اضافه تأیید شد.";

  const fullMsg = wordCount(sentence) < 4
    ? "جملهٔ کامل انگلیسی با دست‌کم ۴ واژه بنویسید (مثلاً Don't worry if you make a mistake)."
    : fullOk
      ? "جملهٔ تولیدی با هم‌آیندی طبیعی «فعل + اسم» کاملاً استاندارد است."
      : "خطای علامت‌گذاری‌شده را اصلاح کنید تا هم‌آیندی کامل و طبیعی شود.";

  return [
    mk("g12-1-3-vn-core", "کاربرد درست هم‌آیندی «فعل + اسم» از جدول ۸۳ردیفی کتاب", coreOk, coreMsg),
    mk("g12-1-3-vn-guard", "نبود خلط make/do و نبود فعل ترجمه‌تحت‌اللفظی فارسی", guardOk, guardMsg),
    mk("g12-1-3-vn-full", "جملهٔ کامل انگلیسی با حداقل ۴ واژه", fullOk, fullMsg),
  ];
}

function checkAdjNoun(sentence: string): RetrievalCheckItem[] {
  const intErr = detectIntensifierSwap(sentence);
  const literalErr = detectLiteralPersianVerb(sentence);
  const coreOk = detectValidCollocationSentence(sentence, "adj-noun") && !intErr && !literalErr;
  const guardOk = !intErr && !literalErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 4;

  const coreMsg = intErr
    ? `خلط صفت شدت/سرعت («${intErr}»): برای باران و برف شدید همیشه heavy، برای باد شدید strong، برای غذای آماده fast food و برای وعدهٔ زودپخت quick meal می‌آید.`
    : literalErr
      ? `فعل همراه ترکیب («${literalErr}») تحت‌اللفظی است؛ از فعل طبیعی انگلیسی استفاده کنید.`
      : coreOk
        ? "هم‌آیندی «صفت + اسم» یا «اسم + اسم» از جدول منبع (شامل پذیرش runny/running nose) کاملاً صحیح است."
        : "جمله‌ای با یکی از ترکیب‌های صفت/اسم کتاب بنویسید (مثلاً heavy rain، strong wind، fast food، quick meal، balanced diet، blood pressure یا baggage reclaim).";

  const guardMsg = intErr
    ? `ترکیب «${intErr}» را به heavy rain/snow، strong wind، fast food یا quick meal اصلاح کنید.`
    : literalErr
      ? `فعل «${literalErr}» را به فعل طبیعی انگلیسی تغییر دهید.`
      : "نبود خلط heavy/strong و fast/quick در این جمله تأیید شد.";

  const fullMsg = wordCount(sentence) < 4
    ? "جملهٔ کامل انگلیسی با حداقل ۴ واژه بنویسید (مثلاً We drove slowly in the heavy rain)."
    : fullOk
      ? "تقابل‌های صفت و اسم در بافت جمله با دقت کامل رعایت شده‌اند."
      : "جفت صفت/اسم را مطابق جدول منبع بازبینی کنید.";

  return [
    mk("g12-1-3-an-core", "کاربرد درست هم‌آیندی «صفت + اسم» یا «اسم + اسم» کتاب", coreOk, coreMsg),
    mk("g12-1-3-an-guard", "نبود خلط heavy/strong و fast/quick", guardOk, guardMsg),
    mk("g12-1-3-an-full", "جملهٔ کامل انگلیسی با حداقل ۴ واژه", fullOk, fullMsg),
  ];
}

function checkPrepIdiom(sentence: string): RetrievalCheckItem[] {
  const prepErr = detectWrongCollocationPrep(sentence);
  const makeDoErr = detectMakeDoSwap(sentence);
  const coreOk = detectValidCollocationSentence(sentence, "prep-idiom") && !prepErr && !makeDoErr;
  const guardOk = !prepErr && !makeDoErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 5;

  const coreMsg = prepErr
    ? `حرف اضافهٔ ثابت نادرست («${prepErr}»): صورت استاندارد کتاب be rich in، put emphasis on، by heart، by accident، forgive sb for و have access to است.`
    : makeDoErr
      ? `خلط make/do («${makeDoErr}») در جمله دیده شد.`
      : coreOk
        ? "ساختار حرف‌اضافه‌ای یا اصطلاحی ثابت از جدول کتاب به‌درستی در جمله به کار رفته است."
        : "جمله‌ای با یکی از ساختارهای حرف‌اضافه‌ای یا ثابت کتاب بنویسید (مثلاً by heart، by accident، be rich in، put emphasis on، forgive ... for، hard of hearing یا all over/around the world).";

  const guardMsg = prepErr
    ? `حرف اضافهٔ «${prepErr}» را با حرف اضافهٔ ثابت کتاب جایگزین کنید.`
    : makeDoErr
      ? `عبارت «${makeDoErr}» را اصلاح کنید.`
      : "حرف اضافهٔ ثابت هم‌آیندی بدون هیچ خطای جایگزینی رعایت شده است.";

  const fullMsg = wordCount(sentence) < 5
    ? "جملهٔ کامل انگلیسی با دست‌کم ۵ واژه بنویسید (مثلاً Our country is rich in natural resources)."
    : fullOk
      ? "ساختار حرف‌اضافه‌ای و اصطلاحی در بافت جملهٔ کامل کاملاً درست است."
      : "حرف اضافهٔ ثابت و معنای اصطلاحی را مطابق جدول منبع بازبینی کنید.";

  return [
    mk("g12-1-3-pi-core", "کاربرد درست هم‌آیندی حرف‌اضافه‌ای یا ساختار ثابت کتاب", coreOk, coreMsg),
    mk("g12-1-3-pi-guard", "نبود حرف اضافهٔ نادرست (rich of، with heart، emphasis in و...)", guardOk, guardMsg),
    mk("g12-1-3-pi-full", "جملهٔ کامل انگلیسی با حداقل ۵ واژه", fullOk, fullMsg),
  ];
}

export function checkCollocationsRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-1-3-verb-noun"
    ? checkVerbNoun(sentence)
    : field.targetTense === "g12-1-3-adj-noun"
      ? checkAdjNoun(sentence)
      : checkPrepIdiom(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
