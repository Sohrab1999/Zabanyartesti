/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-1-2` (عبارات الحاق — صفحات ۳۹ تا ۴۲).
 * پوشش ۳ محور: (۱) قطبیت/قید منفی‌ساز/ضمایر نامشخص و I am، (۲) امری و Let's/Let us، و (۳) تمایز have کمکی/اصلی و I/we + افعال ذهنی.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import {
  detectAmntOrIsntForIAm, detectDoubleNegativeWithSemiNeg, detectHaveMainVsAuxTagError,
  detectLetsVsLetUsSwap, detectSingularTagForHumanIndefinite, detectUncontractedNotInTag,
  detectValidHaveMentalTag, detectValidImpLetsTag, detectValidPolarIndefTag,
  extractTagQuestionParts,
} from "./tag-questions";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkPolarIndef(sentence: string): RetrievalCheckItem[] {
  const parts = extractTagQuestionParts(sentence);
  const uncontracted = detectUncontractedNotInTag(sentence);
  const amntErr = detectAmntOrIsntForIAm(sentence);
  const dblNeg = detectDoubleNegativeWithSemiNeg(sentence);
  const singErr = detectSingularTagForHumanIndefinite(sentence);
  const coreOk = detectValidPolarIndefTag(sentence) && !uncontracted && !amntErr && !dblNeg && !singErr;
  const guardOk = !uncontracted && !amntErr && !dblNeg && !singErr;
  const fullOk = coreOk && guardOk && Boolean(parts) && wordCount(sentence) >= 4;

  const coreMsg = amntErr
    ? `برای جملهٔ مثبت I am فرم «${amntErr}» غلط است؛ استثنای طلایی نکته ۷ همیشه «aren't I?» است.`
    : dblNeg
      ? `نفی مضاعف («${dblNeg}»): وجود قید منفی‌ساز (never/hardly/seldom/few/nobody/nothing) جمله را منفی کرده و تگ باید مثبت باشد.`
      : singErr
        ? `تطبیق ضمیر نامشخص انسان («${singErr}»): برای everybody/someone/nobody در تگ حتماً ضمیر و فعل جمع (they) می‌آید.`
        : coreOk
          ? "ساختار عبارت الحاق روی تلهٔ قطبیت/فاعل خاص (I am / there / قید منفی‌ساز / ضمیر نامشخص) کاملاً صحیح است."
          : "جمله‌ای با کاما و عبارت الحاق برای یکی از الگوهای I am → aren't I، there، قید منفی‌ساز (never/hardly/few) یا everybody/nobody → they بنویسید.";

  const guardMsg = uncontracted
    ? `در تگ منفی هرگز not جداگانه ننویسید («${uncontracted}»)؛ همواره شکل مخفف n't الزامی است.`
    : amntErr
      ? `صورت «${amntErr}» را به «aren't I?» اصلاح کنید.`
      : dblNeg
        ? `تگ «${dblNeg}» را به حالت مثبت برگردانید.`
        : singErr
          ? `ضمیر/فعل مفرد «${singErr}» را به جمع با «they» تبدیل کنید.`
          : "نبود not غیرمخفف، نبود amn't I، نبود نفی مضاعف و رعایت ضمیر جمع they تأیید شد.";

  const fullMsg = !parts || wordCount(sentence) < 4
    ? "جملهٔ کامل انگلیسی همراه با کاما و عبارت الحاق با حداقل ۴ واژه بنویسید (مثلاً Everybody knows the answer, don't they?)."
    : fullOk
      ? "جملهٔ تولیدی از نظر کاما، قطبیت، فعل کمکی مخفف و ضمیر فاعلی کاملاً استاندارد است."
      : "خطای علامت‌گذاری‌شده را اصلاح کنید تا ساختار عبارت الحاق کامل شود.";

  return [
    mk("g12-1-2-pi-core", "کاربرد درست تگ روی I am / there / قید منفی‌ساز / ضمایر نامشخص", coreOk, coreMsg),
    mk("g12-1-2-pi-guard", "نبود نفی مضاعف، amn't I، ضمیر مفرد برای everybody یا not غیرمخفف", guardOk, guardMsg),
    mk("g12-1-2-pi-full", "جملهٔ کامل انگلیسی با کاما و حداقل ۴ واژه", fullOk, fullMsg),
  ];
}

function checkImpLets(sentence: string): RetrievalCheckItem[] {
  const parts = extractTagQuestionParts(sentence);
  const uncontracted = detectUncontractedNotInTag(sentence);
  const swapErr = detectLetsVsLetUsSwap(sentence);
  const coreOk = detectValidImpLetsTag(sentence) && !uncontracted && !swapErr;
  const guardOk = !uncontracted && !swapErr;
  const fullOk = coreOk && guardOk && Boolean(parts) && wordCount(sentence) >= 4;

  const coreMsg = swapErr
    ? `تگ نادرست برای جملهٔ امری/پیشنهادی («${swapErr}»): Let's همیشه «shall we?»، و Let us و امری منفی Don't همیشه «will you?» می‌گیرند.`
    : coreOk
      ? "ساختار عبارت الحاق برای جملهٔ امری مثبت/منفی یا Let's / Let us کاملاً دقیق است."
      : "یک جملهٔ امری مثبت (Open your books, won't/will/would/could you?)، امری منفی (Don't ..., will you?)، Let's (shall we?) یا Let us (will you?) بنویسید.";

  const guardMsg = uncontracted
    ? `در تگ منفی از شکل مخفف n't استفاده کنید نه «${uncontracted}» (مثلاً won't you).`
    : swapErr
      ? `جابه‌جایی «${swapErr}» را اصلاح کنید: Let's → shall we / Let us و Don't → will you.`
      : "هیچ خلطی میان Let's، Let us و امری منفی یا not غیرمخفف دیده نشد.";

  const fullMsg = !parts || wordCount(sentence) < 4
    ? "جملهٔ کامل انگلیسی شامل کاما و تگ با حداقل ۴ واژه بنویسید (مثلاً Let's play football, shall we?)."
    : fullOk
      ? "قواعد تخصصی نکات ۱۲ تا ۱۵ به‌درستی در این جمله اجرا شده‌اند."
      : "ساختار امری یا پیشنهادی را مطابق نکات ۱۲ تا ۱۵ بازبینی کنید.";

  return [
    mk("g12-1-2-il-core", "کاربرد درست امری مثبت/منفی یا Let's / Let us با تگ استاندارد", coreOk, coreMsg),
    mk("g12-1-2-il-guard", "نبود خلط shall we / will you / won't you و نبود not جداگانه", guardOk, guardMsg),
    mk("g12-1-2-il-full", "جملهٔ کامل انگلیسی با کاما و حداقل ۴ واژه", fullOk, fullMsg),
  ];
}

function checkHaveMental(sentence: string): RetrievalCheckItem[] {
  const parts = extractTagQuestionParts(sentence);
  const uncontracted = detectUncontractedNotInTag(sentence);
  const haveErr = detectHaveMainVsAuxTagError(sentence);
  const coreOk = detectValidHaveMentalTag(sentence) && !uncontracted && !haveErr;
  const guardOk = !uncontracted && !haveErr;
  const fullOk = coreOk && guardOk && Boolean(parts) && wordCount(sentence) >= 5;

  const coreMsg = haveErr
    ? `خلط have/has/had کمکی و اصلی («${haveErr}»): وقتی بعد از have اسم یا to می‌آید (have a car / has to wash) در کنکور از don't/doesn't/didn't استفاده می‌کنیم، و فقط پیش از P.P. از haven't/hasn't/hadn't.`
    : coreOk
      ? "تمایز have/has/had (کمکی در برابر اصلی/have to) یا ساخت تگ روی بند دوم پس از I/we + فعل ذهنی کاملاً درست است."
      : "جمله‌ای با have/has/had (+ P.P. یا اصلی/have to) یا I/we + think/believe/hear + بند دوم بنویسید (مثلاً She has to study tonight, doesn't she? یا We think that it is not possible, is it?).";

  const guardMsg = uncontracted
    ? `به جای «${uncontracted}» از شکل مخفف n't استفاده کنید.`
    : haveErr
      ? `تگ «${haveErr}» را بر اساس وجود یا نبود P.P. بعد از have/has/had اصلاح کنید.`
      : "نبود خلط have اصلی/کمکی و نبود not غیرمخفف تأیید شد.";

  const fullMsg = !parts || wordCount(sentence) < 5
    ? "جملهٔ کامل انگلیسی همراه با کاما و تگ با حداقل ۵ واژه بنویسید."
    : fullOk
      ? "نکات کلیدی ۱۷، ۱۸ و ۱۹ با دقت کامل کنکوری رعایت شده‌اند."
      : "اگر جمله با I/we + think/believe/hear شروع شده، تگ را حتماً برای بند دوم (عقیده) بسازید.";

  return [
    mk("g12-1-2-hm-core", "تمایز دقیق have کمکی از اصلی/have to یا تگ روی بند دوم در I/we + فعل ذهنی", coreOk, coreMsg),
    mk("g12-1-2-hm-guard", "نبود خلط haven't/doesn't و نبود not جداگانه در تگ", guardOk, guardMsg),
    mk("g12-1-2-hm-full", "جملهٔ کامل انگلیسی با کاما و حداقل ۵ واژه", fullOk, fullMsg),
  ];
}

export function checkTagQuestionsRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-1-2-polar-indef"
    ? checkPolarIndef(sentence)
    : field.targetTense === "g12-1-2-imp-lets"
      ? checkImpLets(sentence)
      : checkHaveMental(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
