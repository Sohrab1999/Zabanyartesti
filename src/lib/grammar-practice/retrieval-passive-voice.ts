/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-1-1` (جملات معلوم و مجهول — صفحات ۲۶ تا ۳۵).
 * پوشش ۳ محور: (۱) مجهول زمان‌های مرکب/ناقص، (۲) جملهٔ معلوم با فعل لازم بدون مجهول‌سازی، و (۳) ساختارهای ویژهٔ منبع.
 */

import {
  detectByInsteadOfWithInstrument, detectIntransitivePassivized, detectMissingBeBeingBeen,
  detectPassiveFollowedByVingError, detectPassivePronounCaseError, detectQuestionMovesTwoAux,
  detectValidCompoundPassive, detectValidIntransitiveActive, detectValidSpecialPassive,
} from "./passive-voice";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkTensePassive(sentence: string): RetrievalCheckItem[] {
  const intransErr = detectIntransitivePassivized(sentence);
  const missingErr = detectMissingBeBeingBeen(sentence);
  const pronErr = detectPassivePronounCaseError(sentence);
  const coreOk = detectValidCompoundPassive(sentence) && !intransErr && !missingErr;
  const guardOk = !intransErr && !missingErr && !pronErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 4;

  const coreMsg = intransErr
    ? `فعل لازم هرگز مجهول نمی‌شود («${intransErr}»)؛ برای ساخت جملهٔ مجهول باید از یک فعل متعدی (مفعول‌پذیر) استفاده کنید.`
    : missingErr
      ? `جزء میانیِ ساختار مجهول حذف یا نادرست نوشته شده است («${missingErr}»)؛ از being / been / be + شکل سوم فعل استفاده کنید.`
      : coreOk
        ? "ساختار مجهول مرکب (استمراری «being + P.P.»، کامل «been + P.P.» یا آینده/ناقص «be + P.P.») به‌درستی ساخته شده است."
        : "یک جملهٔ مجهول در زمان استمراری (are being cleaned)، کامل (has been built) یا فعل ناقص (should be finished) بنویسید.";

  const guardMsg = pronErr
    ? `حالت ضمیر نادرست است («${pronErr}»)؛ ابتدای جمله ضمیر فاعلی (He/She/They) و پس از by ضمیر مفعولی (him/her/them) می‌آید.`
    : intransErr
      ? `تلهٔ فعل لازم («${intransErr}») را برطرف کنید.`
      : missingErr
        ? `الگوی «${missingErr}» را با be / being / been + P.P. کامل کنید.`
        : "نبود خطای فعل لازم، نبود حذف جزء میانی و درستی حالت ضمایر تأیید شد.";

  const fullMsg = wordCount(sentence) < 4
    ? "یک جملهٔ کامل انگلیسی با حداقل ۴ واژه بنویسید (مثلاً The new bridge has been built recently.)."
    : fullOk
      ? "جملهٔ مجهول از نظر ساختار زمانی، جزء میانی و کامل بودن بافت کاملاً استاندارد است."
      : "خطای علامت‌گذاری‌شده را اصلاح کنید تا ساختار مجهول کامل شود.";

  return [
    mk("g12-1-1-tp-core", "کاربرد درست ساختار مجهول مرکب (being / been / be + P.P.)", coreOk, coreMsg),
    mk("g12-1-1-tp-guard", "نبود تلهٔ فعل لازم، حذف جزء میانی یا خطای ضمیر فاعلی/مفعولی", guardOk, guardMsg),
    mk("g12-1-1-tp-full", "کامل بودن جملهٔ انگلیسی با حداقل ۴ واژه و بافت روشن", fullOk, fullMsg),
  ];
}

function checkIntransitiveActive(sentence: string): RetrievalCheckItem[] {
  const intransErr = detectIntransitivePassivized(sentence);
  const activeOk = detectValidIntransitiveActive(sentence);
  const noPassiveOk = !intransErr;
  const fullOk = activeOk && noPassiveOk && wordCount(sentence) >= 4;

  const activeMsg = intransErr
    ? `خطای پرتکرار کنکور («${intransErr}»): افعال لازم مانند happen، occur، take place، arrive و die مفعول ندارند و هرگز مجهول نمی‌شوند.`
    : activeOk
      ? "کاربرد صحیح فعل لازم در حالت معلوم (بدون ساختار مجهول) به‌درستی شناسایی شد."
      : "جمله‌ای در حالت معلوم با یکی از افعال لازم جدول ص ۲۷ (مثل happen, occur, take place, arrive, die, appear, disappear) بنویسید.";

  const noPassiveMsg = intransErr
    ? `فعل کمکیِ مجهول را از «${intransErr}» حذف کنید و فعل را به‌صورت معلوم بنویسید (مثلاً happened به‌جای was happened).`
    : "هیچ مجهول‌سازی نادرستی روی افعال لازم دیده نشد.";

  const fullMsg = wordCount(sentence) < 4
    ? "یک جملهٔ کامل با حداقل ۴ واژه و قید زمان یا مکان بنویسید (مثلاً The accident happened last night.)."
    : fullOk
      ? "خط قرمز افعال لازم (مجهول‌ناپذیری) به‌درستی در یک جملهٔ کامل رعایت شده است."
      : "جمله را بر اساس راهنمای افعال لازم بازبینی کنید.";

  return [
    mk("g12-1-1-ia-verb", "کاربرد یکی از افعال لازم جدول ص ۲۷ در حالت معلوم", activeOk, activeMsg),
    mk("g12-1-1-ia-guard", "نبود ساختار مجهول غلط (مثل was happened / is occurred / was arrived)", noPassiveOk, noPassiveMsg),
    mk("g12-1-1-ia-full", "کامل بودن جمله با حداقل ۴ واژه و بافت زمانی/مکانی روشن", fullOk, fullMsg),
  ];
}

function checkSpecialPassive(sentence: string): RetrievalCheckItem[] {
  const twoAuxErr = detectQuestionMovesTwoAux(sentence);
  const byInstErr = detectByInsteadOfWithInstrument(sentence);
  const vingErr = detectPassiveFollowedByVingError(sentence);
  const pronErr = detectPassivePronounCaseError(sentence);
  const intransErr = detectIntransitivePassivized(sentence);
  const coreOk = detectValidSpecialPassive(sentence) && !pronErr;
  const guardOk = !twoAuxErr && !byInstErr && !vingErr && !pronErr && !intransErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 4;

  const coreMsg = twoAuxErr
    ? `در سؤالی کردن مجهول فقط اولین فعل کمکی پیش از فاعل می‌آید، نه دو کمکی یکجا («${twoAuxErr}»).`
    : byInstErr
      ? `برای عامل غیرانسان یا مادهٔ پوشش‌دهنده از with استفاده کنید نه by («${byInstErr}» ← covered with snow).`
      : vingErr
        ? `پس از ساختار مجهول همیشه مصدر با to می‌آید نه V-ing («${vingErr}» ← were forced to leave).`
        : coreOk
          ? "ساختار ویژهٔ مجهول (سؤالی تک‌کمکی، with غیرانسان، being/to be + P.P.، Passive + to V1، امری یا By whom) کاملاً درست است."
          : "جمله‌ای با یکی از نکات ویژهٔ منبع بسازید (مثلاً Have their names just been added? / The yard was covered with snow. / Let the door be opened. / By whom was English taught?).";

  const guardMsg = twoAuxErr
    ? `ترتیب سؤالی «${twoAuxErr}» را اصلاح کنید: فقط اولین کمکی به ابتدای جمله می‌آید.`
    : byInstErr
      ? `حرف اضافهٔ «by» را در «${byInstErr}» به «with» تغییر دهید.`
      : vingErr
        ? `فعل دوم در «${vingErr}» را به «to + V1» تبدیل کنید.`
        : pronErr
          ? `حالت ضمیر در «${pronErr}» را اصلاح کنید.`
          : intransErr
            ? `فعل لازم در «${intransErr}» را مجهول نکنید.`
            : "هیچ خطای جابه‌جایی دو کمکی، by/with، Passive + V-ing یا ضمیر دیده نشد.";

  const fullMsg = wordCount(sentence) < 4
    ? "یک جملهٔ کامل انگلیسی با حداقل ۴ واژه بنویسید (مثلاً Have their names just been added on this list?)."
    : fullOk
      ? "نکتهٔ ویژهٔ کنکوری منبع با دقت ساختاری کامل در این جمله اجرا شده است."
      : "جمله را مطابق نکات ۱ تا ۱۰ درسنامهٔ مجهول بازبینی کنید.";

  return [
    mk("g12-1-1-sp-core", "کاربرد دقیق یکی از نکات ویژهٔ مجهول منبع (سؤالی/with/being/to be/امری/By whom)", coreOk, coreMsg),
    mk("g12-1-1-sp-guard", "نبود خطای دوکمکی در سؤالی، by به‌جای with، Passive + V-ing یا ضمیر", guardOk, guardMsg),
    mk("g12-1-1-sp-full", "کامل بودن جملهٔ انگلیسی با حداقل ۴ واژه", fullOk, fullMsg),
  ];
}

export function checkPassiveVoiceRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-1-1-tense-passive"
    ? checkTensePassive(sentence)
    : field.targetTense === "g12-1-1-intransitive-active"
      ? checkIntransitiveActive(sentence)
      : checkSpecialPassive(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
