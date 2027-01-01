/**
 * بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی مبحث `grade-12:g12-2-3`
 * (پاراگراف‌نویسی — نگارش درس ۲ و ۳، `grammar.ts` خطوط ۱۵۵۶–۱۶۶۰).
 * ۳ محور: (۱) جملهٔ موضوعی (`Topic Sentence`) با موضوع + ایدهٔ کنترل‌کننده، (۲) جملهٔ پشتیبان با ابزار انسجام (`Coherence`)، (۳) جملهٔ نتیجه‌گیری (`Concluding Sentence`) بدون اطلاعات جدید.
 */

import {
  detectCoherenceOrderError, detectDetailOrBroadAsTopic, detectNewInfoInConclusion,
  detectUnityViolation, detectValidParagraphSentence,
} from "./paragraph-writing";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const mk = (id: string, labelFa: string, passed: boolean, feedbackFa: string): RetrievalCheckItem => ({
  id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa,
});

const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

function checkTopicSentence(sentence: string): RetrievalCheckItem[] {
  const detailErr = detectDetailOrBroadAsTopic(sentence);
  const unityErr = detectUnityViolation(sentence);
  const coreOk = detectValidParagraphSentence(sentence, "topic-sentence");
  const guardOk = !detailErr && !unityErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = detailErr
    ? `جملهٔ موضوعی نباید با نشانهٔ مثال/ترتیب/نتیجه‌گیری («${detailErr}») شروع شود یا بیش از حد کلی باشد؛ باید موضوع + ایدهٔ کنترل‌کننده را بیان کند.`
    : unityErr
      ? `جملهٔ واردشده («${unityErr}») از ایدهٔ اصلی خارج است و پیوستگی (Unity) را نقض می‌کند.`
      : coreOk
        ? "ساختار جملهٔ موضوعی (Topic + Controlling Idea) کاملاً دقیق و پوشش‌دهنده است."
        : "یک Topic Sentence کامل با موضوع و ایدهٔ کنترل‌کننده بنویسید (مثلاً There are three important qualities necessary in a good boss.).";

  const guardMsg = detailErr
    ? "نشانه‌های جزئی مانند For example / First of all / In conclusion را از Topic Sentence حذف کنید و ایدهٔ کنترل‌کننده (مانند two important features / three reasons) بیاورید."
    : unityErr
      ? "جمله را دقیقاً همسو با موضوع و جهت اصلی پاراگراف بازنویسی کنید."
      : "نبود مثال جزئی یا کلی‌گویی مبهم و رعایت کامل ساختار Topic Sentence تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ موضوعی کامل انگلیسی با دست‌کم ۶ واژه بنویسید (مثلاً Gold, a precious metal, is prized for two important features.)."
    : fullOk
      ? "جملهٔ موضوعی شما از نظر ساختار و جهت‌دهی به پاراگراف استاندارد است."
      : "نکتهٔ مشخص‌شده را اصلاح کنید تا Topic Sentence آماده شود.";

  return [
    mk("g12-2-3-ts-core", "داشتن موضوع مشخص + ایدهٔ کنترل‌کننده (Topic Sentence)", coreOk, coreMsg),
    mk("g12-2-3-ts-guard", "نبود نشانهٔ مثال جزئی، نتیجه‌گیری یا کلی‌گویی بیش‌ازحد", guardOk, guardMsg),
    mk("g12-2-3-ts-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkSupportingCoherence(sentence: string): RetrievalCheckItem[] {
  const orderErr = detectCoherenceOrderError(sentence);
  const unityErr = detectUnityViolation(sentence);
  const concErr = /^(?:all\s+in\s+all|in\s+conclusion|indeed|to\s+sum\s+up|in\s+short)\b/i.test(sentence.trim());
  const coreOk = detectValidParagraphSentence(sentence, "supporting-coherence");
  const guardOk = !orderErr && !unityErr && !concErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = concErr
    ? "این بخش مربوط به جملهٔ پشتیبان (Supporting Sentence) است؛ از نشانه‌های پایانی مانند In conclusion / All in all در اینجا استفاده نکنید."
    : orderErr
      ? `خطای ترتیب یا موازنه («${orderErr}»): ترتیب نشانه‌گذارها و ساختار موازی جملات پشتیبان را حفظ کنید.`
      : unityErr
        ? `نقض پیوستگی («${unityErr}»): جملهٔ پشتیبان باید دقیقاً در خدمت ایدهٔ اصلی باشد.`
        : coreOk
          ? "کاربرد جملهٔ پشتیبان همراه با نشانهٔ ارتباط معنایی (Coherence) کاملاً دقیق است."
          : "یک Supporting Sentence با نشانهٔ انسجام/ترتیب (مانند First of all, / In addition, / For example, / Therefore,) بنویسید.";

  const guardMsg = concErr
    ? "نشانهٔ نتیجه‌گیری را با یکی از ابزارهای پشتیبان (First of all / In addition / For example) جایگزین کنید."
    : orderErr || unityErr
      ? "جمله را همسو با ایدهٔ اصلی و با ترتیب منطقی اصلاح کنید."
      : "رعایت پیوستگی (Unity)، ترتیب منطقی و تفکیک پشتیبان از نتیجه‌گیری تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ پشتیبان کامل با حداقل ۶ واژه بنویسید (مثلاً First of all, gold has a lustrous beauty that is resistant to corrosion.)."
    : fullOk
      ? "جملهٔ پشتیبان و ابزار ارتباط معنایی (Coherence) کاملاً استاندارد است."
      : "خطای گزارش‌شده را برطرف کنید.";

  return [
    mk("g12-2-3-sup-core", "کاربرد جملهٔ پشتیبان با ابزار ارتباط معنایی (First of all / In addition / For example / Therefore)", coreOk, coreMsg),
    mk("g12-2-3-sup-guard", "رعایت پیوستگی (Unity) و نبود نشانهٔ پایانی یا به‌هم‌ریختگی ترتیب", guardOk, guardMsg),
    mk("g12-2-3-sup-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

function checkConcludingSentence(sentence: string): RetrievalCheckItem[] {
  const newInfoErr = detectNewInfoInConclusion(sentence);
  const unityErr = detectUnityViolation(sentence);
  const orderErr = detectCoherenceOrderError(sentence);
  const coreOk = detectValidParagraphSentence(sentence, "concluding-sentence");
  const guardOk = !newInfoErr && !unityErr && !orderErr;
  const fullOk = coreOk && guardOk && wordCount(sentence) >= 6;

  const coreMsg = newInfoErr
    ? `قانون مطلق منبع نقض شد («${newInfoErr}»): آوردن اطلاعات، مثال یا دلیل جدید در جملهٔ نتیجه‌گیری ممنوع است!`
    : orderErr
      ? `خطای موازنه یا ترتیب در جملهٔ پایانی («${orderErr}»): ساختار موازی مانند «not only for its beauty but also for its utility» را رعایت کنید.`
      : unityErr
        ? `جملهٔ پایانی («${unityErr}») به موضوع اصلی پاراگراف مربوط نیست.`
        : coreOk
          ? "ساختار جملهٔ نتیجه‌گیری (All in all / In conclusion / Indeed) بدون افزودن اطلاعات جدید کاملاً دقیق است."
          : "جملهٔ پایانی را با یکی از نشانه‌های جمع‌بندی (All in all, / In conclusion, / Indeed,) آغاز کنید و ایدهٔ اصلی را بازگویی نمایید.";

  const guardMsg = newInfoErr
    ? "هرگونه دلیل تازه یا مثال جدید را از Concluding Sentence حذف و فقط نکات گفته‌شده را جمع‌بندی کنید."
    : orderErr || unityErr
      ? "موازنه و همسویی جملهٔ پایانی با Topic Sentence را اصلاح کنید."
      : "نبود اطلاعات جدید، رعایت پیوستگی و موازنه در Concluding Sentence تأیید شد.";

  const fullMsg = wordCount(sentence) < 6
    ? "جملهٔ نتیجه‌گیری کامل با دست‌کم ۶ واژه بنویسید (مثلاً In conclusion, gold is treasured not only for its beauty but also for its utility.)."
    : fullOk
      ? "جملهٔ نتیجه‌گیری شما با استاندارد کامل پاراگراف‌نویسی منطبق است."
      : "خطای علامت‌گذاری‌شده را اصلاح کنید.";

  return [
    mk("g12-2-3-con-core", "آغاز با نشانهٔ نتیجه‌گیری (All in all / In conclusion / Indeed) و جمع‌بندی ایدهٔ اصلی", coreOk, coreMsg),
    mk("g12-2-3-con-guard", "ممنوعیت مطلق آوردن اطلاعات جدید و حفظ موازنه در نتیجه‌گیری", guardOk, guardMsg),
    mk("g12-2-3-con-full", "جملهٔ کامل انگلیسی با حداقل ۶ واژه", fullOk, fullMsg),
  ];
}

export function checkParagraphWritingRetrievalSentence(
  sentence: string, _lower: string, field: RetrievalPromptField, disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks = field.targetTense === "g12-2-3-topic-sentence"
    ? checkTopicSentence(sentence)
    : field.targetTense === "g12-2-3-supporting-coherence"
      ? checkSupportingCoherence(sentence)
      : checkConcludingSentence(sentence);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
