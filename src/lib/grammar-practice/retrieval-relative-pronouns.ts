/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-2-1`
 * (ضمایر موصولی — درس ۲، `grammar.ts` خطوط ۱۰۵۷–۱۳۹۰).
 * ۳ محور: (۱) ضمایر پایه و مالکیت `whose`، (۲) حرف اضافه/کاما/`what`/`that` خاص، (۳) `where/when` یا کاهش جمله‌واره (`V-ing`/`P.P.`).
 */

import {
  detectPrepWithWhoOrThat, detectReducedActivePassiveSwap, detectResumptivePronoun,
  detectThatAfterComma, detectValidRelativeClauseSentence, detectWhereWithVerbOrPrep,
  detectWhoForPossession,
} from "./relative-pronouns";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkCorePossession(sentence: string): RetrievalCheckItem[] {
  const resErr = detectResumptivePronoun(sentence);
  const posErr = detectWhoForPossession(sentence);
  const wallErr = detectPrepWithWhoOrThat(sentence) ?? detectThatAfterComma(sentence);
  const coreOk = detectValidRelativeClauseSentence(sentence, "core-possession");
  const guardOk = !resErr && !posErr && !wallErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = resErr
    ? `تکرار ضمیر در «${resErr}»: برخلاف فارسی («که آن را خریدم»)، پس از ضمیر موصولی هرگز ضمیر فاعلی یا مفعولی تکراری نمی‌آوریم.`
    : posErr
      ? `در «${posErr}» میان دو اسم رابطهٔ مالکیت وجود دارد؛ به جای who/which باید «whose» به کار ببری.`
      : wallErr
        ? `خط قرمز کنکوری در «${wallErr}»: بعد از حرف اضافه فقط whom/which و بعد از کاما هرگز that نمی‌آید.`
        : coreOk
          ? "ساختار جمله‌وارهٔ موصولی پایه (who / whom / which / that / whose) بدون ضمیر تکراری کاملاً دقیق است."
          : "جمله‌ای با یکی از ضمایر who، whom، which، that یا whose (مالکیت) بنویسید (مثلاً The man whose house is very big is my uncle.).";

  const guardMsg = resErr
    ? `ضمیر تکراری درون «${resErr}» را حذف کنید.`
    : posErr
      ? `در «${posErr}» ضمیر را به «whose» اصلاح کنید.`
      : wallErr
        ? `عبارت «${wallErr}» را مطابق قانون حرف اضافه و کاما اصلاح کنید.`
        : "نبود تکرار ضمیر، دقت مالکیت whose و نبود خطای دیوارهای ممنوعه تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل انگلیسی با دست‌کم ۶ واژه بنویسید (مثلاً The man who called me was very angry.)."
    : fullOk
      ? "جملهٔ موصولی پایه از نظر نقش فاعلی/مفعولی و مالکیت بی‌نقص است."
      : "خطای علامت‌گذاری‌شده را اصلاح کنید تا ساختار موصولی کامل شود.";

  return [
    mk("g12-2-1-cp-core", "کاربرد درست ضمیر موصولی پایه (who / whom / which / that / whose)", coreOk, coreMsg),
    mk("g12-2-1-cp-guard", "نبود ضمیر تکراری (who he / bought it) و نبود who به‌جای whose", guardOk, guardMsg),
    mk("g12-2-1-cp-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkPrepCommaWhat(sentence: string): RetrievalCheckItem[] {
  const prepErr = detectPrepWithWhoOrThat(sentence);
  const commaErr = detectThatAfterComma(sentence);
  const resErr = detectResumptivePronoun(sentence);
  const coreOk = detectValidRelativeClauseSentence(sentence, "prep-comma-what");
  const guardOk = !prepErr && !commaErr && !resErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = prepErr
    ? `خطا پس از حرف اضافه («${prepErr}»): بلافاصله بعد از حرف اضافه فقط «whom» (انسان) یا «which» (غیرانسان) مجازند.`
    : commaErr
      ? `خطا پس از کاما («${commaErr}»): در جمله‌وارهٔ غیرمحدودکننده پس از ویرگول هرگز «that» به کار نمی‌رود.`
      : resErr
        ? `تکرار ضمیر در «${resErr}» دیده شد؛ ضمیر اضافه را حذف کن.`
        : coreOk
          ? "ساختار کنکوری (حرف اضافه + whom/which، ویرگول + who/which، what بدون مرجع یا superlative/the only + that) کاملاً درست است."
          : "جمله‌ای با حرف اضافه + whom/which (مانند to which / two of whom)، یا ویرگول + who/which، یا what بدون مرجع بنویسید.";

  const guardMsg = prepErr
    ? `در «${prepErr}» ضمیر را به whom (انسان) یا which (غیرانسان) تغییر دهید.`
    : commaErr
      ? `پس از کاما در «${commaErr}» به‌جای that از who/whom/which استفاده کنید.`
      : resErr
        ? `ضمیر تکراری را از «${resErr}» حذف کنید.`
        : "رعایت کامل هر دو دیوار ممنوعهٔ that (حرف اضافه و کاما) و نبود تکرار ضمیر تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل کنکوری با حداقل ۶ واژه بنویسید (مثلاً She has three brothers, two of whom are in the army.)."
    : fullOk
      ? "نکات کنکوری حرف اضافه، کاما و what با دقت کامل رعایت شده‌اند."
      : "خطای گزارش‌شده را اصلاح کنید تا ساختار کنکوری استاندارد شود.";

  return [
    mk("g12-2-1-pcw-core", "کاربرد درست prep + whom/which، کاما + who/which، what بدون مرجع یا that خاص", coreOk, coreMsg),
    mk("g12-2-1-pcw-guard", "رعایت دو دیوار ممنوعهٔ that (نبود prep+who/that و نبود , that)", guardOk, guardMsg),
    mk("g12-2-1-pcw-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkWhereReduced(sentence: string): RetrievalCheckItem[] {
  const whereErr = detectWhereWithVerbOrPrep(sentence);
  const redErr = detectReducedActivePassiveSwap(sentence);
  const resErr = detectResumptivePronoun(sentence);
  const coreOk = detectValidRelativeClauseSentence(sentence, "where-reduced");
  const guardOk = !whereErr && !redErr && !resErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = whereErr
    ? `کاربرد نادرست where در «${whereErr}»: اگر بعد از جای خالی فعل باشد یا حرف اضافه (in/at/on) باقی مانده باشد یا فعل visit متعدی باشد، باید which به کار رود.`
    : redErr
      ? `خلط معلوم و مجهول در کاهش جمله‌واره («${redErr}»): برای مرجع معلوم V-ing (person talking) و برای مرجع مجهول P.P. (students invited) می‌آید.`
      : resErr
        ? `ضمیر تکراری در «${resErr}» باید حذف شود.`
        : coreOk
          ? "کاربرد دقیق where/when، ساختار which + حرف اضافهٔ انتهایی، یا کاهش جمله‌واره (V-ing / P.P.) کاملاً استاندارد است."
          : "جمله‌ای با where/when، یا which ... in، یا جمله‌وارهٔ کاهش‌یافته بنویسید (مثلاً Most of the students invited to the party did not come.).";

  const guardMsg = whereErr
    ? `بخش «${whereErr}» را با حذف حرف اضافهٔ اضافه یا جایگزینی which اصلاح کنید.`
    : redErr
      ? `در «${redErr}» بین V-ing (معلوم) و P.P. (مجهول) انتخاب صحیح را انجام دهید.`
      : resErr
        ? `ضمیر اضافه را در «${resErr}» حذف کنید.`
        : "دقت where/which و تفکیک معلوم (V-ing) از مجهول (P.P.) تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ کامل با دست‌کم ۶ واژه بنویسید (مثلاً Stratford is the town where Shakespeare was born.)."
    : fullOk
      ? "ساختار مکان/زمان یا کاهش جمله‌وارهٔ موصولی کاملاً دقیق و طبیعی است."
      : "خطای علامت‌گذاری‌شده را برطرف کنید.";

  return [
    mk("g12-2-1-wr-core", "کاربرد درست where/when، ساختار which...in یا کاهش جمله‌واره (V-ing / P.P.)", coreOk, coreMsg),
    mk("g12-2-1-wr-guard", "نبود where+فعل / where...in و نبود خلط V-ing با P.P.", guardOk, guardMsg),
    mk("g12-2-1-wr-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

export function checkRelativePronounsRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-2-1-core-possession"
    ? checkCorePossession(sentence)
    : field.targetTense === "g12-2-1-prep-comma-what"
      ? checkPrepCommaWhat(sentence)
      : checkWhereReduced(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
