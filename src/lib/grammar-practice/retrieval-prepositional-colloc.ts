/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث [colloc-g-3]
 * (حروف اضافهٔ وابسته در کالوکیشن‌های کاربردی).
 * بخش ۱: جملهٔ دارای ترکیب فعل/صفت + حرف اضافهٔ ثابت (depend on / proud of / interested in).
 * بخش ۲: جملهٔ دارای اسم + حرف اضافه (solution to / access to / emphasis on) و ساختار حرف اضافه + V-ing.
 * بدون وابستگی به React/DOM و بدون بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeCollocPrepCoreSentence,
  analyzeCollocPrepNounGerundSentence,
  detectColloc3BadVerbAfterPrep,
  detectColloc3PersianToTrap,
  detectColloc3ProudToInfinitive,
  detectColloc3SubjectPronounAfterPrep,
} from "./prepositional-colloc";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function diagnoseCollocG3Error(text: string): string | undefined {
  if (detectColloc3ProudToInfinitive(text)) {
    return "ساختار proud to + V1 در انگلیسی رایج است، اما هدف این تمرین تمرینِ حرف اضافهٔ ثابت است؛ از proud of + Noun/V-ing استفاده کنید.";
  }
  if (detectColloc3PersianToTrap(text)) {
    return "معادل فارسی «به» را به to ترجمه نکنید؛ نگاشت ثابت: depend on، proud of و interested in.";
  }
  if (detectColloc3BadVerbAfterPrep(text)) {
    return "بعد از حرف اضافه اگر فعل بیاورید، حتماً باید شکل اسم مصدر (V-ing) بگیرد؛ مثلاً interested in learning یا proud of winning.";
  }
  if (detectColloc3SubjectPronounAfterPrep(text)) {
    return "بعد از حرف اضافه همیشه از ضمیر مفعولی (me, him, her, us, them) استفاده کنید، نه ضمیر فاعلی؛ مثلاً proud of her.";
  }
  return undefined;
}

function checkVerbAdjPrepSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeCollocPrepCoreSentence(trimmed);
  const specificErr = diagnoseCollocG3Error(trimmed);
  return [
    mkCheck(
      "colloc-g-3-va-core",
      "کاربرد حرف اضافهٔ ثابت با فعل یا صفت (depend on / proud of / interested in)",
      a.hasVerbAdjPrep,
      "ترکیب فعل/صفت + حرف اضافهٔ ثابت به‌درستی به کار رفته است.",
      "یک ترکیب ثابت بنویسید؛ مثلاً Success depends on daily practice. یا Her parents are proud of her.",
    ),
    mkCheck(
      "colloc-g-3-va-context",
      "قرار گرفتن ترکیب در یک جملهٔ کامل (حداقل ۴ واژه)",
      a.hasContextWords,
      "کالوکیشن حرف‌اضافه‌ای در بافت کامل جمله‌ای آمده است.",
      "عبارت را در یک جملهٔ کامل حداقل چهارکلمه‌ای بنویسید.",
    ),
    mkCheck(
      "colloc-g-3-va-clean",
      "پرهیز از تلهٔ to فارسی، ضمیر فاعلی و شکل سادهٔ فعل بعد از حرف اضافه",
      a.hasNoErrors && !detectColloc3ProudToInfinitive(trimmed),
      "حرف اضافه و کلمهٔ بعد از آن کاملاً دقیق و طبیعی است.",
      specificErr ?? "بررسی کنید حرف اضافه دقیق باشد و بعد از آن اسم، ضمیر مفعولی یا V-ing بیاید.",
    ),
  ];
}

function checkNounPrepGerundSentence(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeCollocPrepNounGerundSentence(trimmed);
  const specificErr = diagnoseCollocG3Error(trimmed);
  return [
    mkCheck(
      "colloc-g-3-ng-noun",
      "کاربرد یک ترکیب اسم + حرف اضافه (مثل solution to / access to / emphasis on / reason for)",
      a.hasNounPrep,
      "ترکیب اسم + حرف اضافه به‌درستی به کار رفته است.",
      "یک ترکیب اسم + حرف اضافه اضافه کنید؛ مثلاً a solution to air pollution یا access to books.",
    ),
    mkCheck(
      "colloc-g-3-ng-gerund",
      "کاربرد ساختار حرف اضافه + V-ing (مثل in learning / on eating / of winning)",
      a.hasPrepGerund,
      "ساختار اسم مصدر (V-ing) پس از حرف اضافه دقیق رعایت شده است.",
      "پس از حرف اضافه یک فعل با -ing بیاورید؛ مثلاً interested in learning یا depends on eating.",
    ),
    mkCheck(
      "colloc-g-3-ng-clean",
      "پرهیز از خطای حرف اضافه، مصدر با to و ضمیر فاعلی",
      a.hasNoErrors,
      "همهٔ حروف اضافه و دنباله‌های آن‌ها در جمله بی‌نقص هستند.",
      specificErr ?? "بررسی کنید هیچ خطای depend to / proud of she / in to learn در جمله وجود نداشته باشد.",
    ),
  ];
}

export function checkPrepositionalCollocRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "colloc-g-3-noun-prep-gerund"
      ? checkNounPrepGerundSentence(trimmed)
      : checkVerbAdjPrepSentence(trimmed);
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
