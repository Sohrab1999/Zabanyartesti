/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳بخشی مبحث `[g7-4-1]` (حرف تعریف نامعین a/an و قواعد جمع).
 * منطبق با قرارداد `RetrievalCheckItem` و بدون وابستگی به React/DOM یا بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeAdjNounArticlePhrase,
  analyzeConsonantYPluralPhrase,
  analyzeVowelNounArticlePhrase,
  detectAAnBeforePluralError,
  detectAAnMismatchError,
  detectConsonantYNotChangedError,
} from "./a-an-plural-rules";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

export function checkAAnPluralRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  if (field.targetTense === "g7-4-1-vowel-noun-article") {
    const a = analyzeVowelNounArticlePhrase(trimmed);
    const mismatch = detectAAnMismatchError(trimmed);
    const plural = detectAAnBeforePluralError(trimmed);
    const checks: RetrievalCheckItem[] = [
      mkCheck(
        "g7-4-1-an-vowel",
        "کاربرد دقیق an پیش از اسم شروع‌شده با حرف صدادار",
        a.hasAnBeforeVowel && !mismatch,
        "حرف تعریف an به‌درستی پیش از اسم شروع‌شده با حرف صدادار (a, e, i, o, u) به کار رفته است.",
        "پیش از اسم مفردی که با یکی از حروف صدادار a, e, i, o, u شروع می‌شود باید an بگذارید (مانند This is an orange.، نه a orange).",
      ),
      mkCheck(
        "g7-4-1-singular-noun",
        "مفرد بودن اسم پس از an (بدون -s جمع)",
        a.hasSingularNoun && !plural,
        "اسم پس از an به‌صورت مفرد و استاندارد نوشته شده است.",
        "حرف تعریف a/an فقط پیش از اسم مفرد می‌آید؛ پسوند جمع را حذف کنید (an orange، نه an oranges).",
      ),
      mkCheck(
        "g7-4-1-complete-vowel",
        "کامل بودن جملهٔ کوتاه انگلیسی (حداقل ۳ واژه)",
        a.hasCompletePhrase,
        "جملهٔ کوتاه شما با الگوی an + اسم صدادار کاملاً هماهنگ است.",
        "یک جملهٔ کوتاه (حداقل ۳ واژه) شامل an و اسم مفرد صدادار بنویسید (مانند This is an orange. یا It is an umbrella.).",
      ),
    ];
    return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
  }

  if (field.targetTense === "g7-4-1-adj-noun-article") {
    const a = analyzeAdjNounArticlePhrase(trimmed);
    const mismatch = detectAAnMismatchError(trimmed);
    const plural = detectAAnBeforePluralError(trimmed);
    const checks: RetrievalCheckItem[] = [
      mkCheck(
        "g7-4-1-adj-struct",
        "حضور ساختار ۳بخشی (a/an + صفت + اسم)",
        a.hasThreePartStructure,
        "ساختار سه‌بخشی حرف تعریف + صفت + اسم به‌درستی در عبارت شما آمده است.",
        "عبارت باید سه بخش داشته باشد: a یا an + یک صفت + یک اسم مفرد (مانند an old car یا a big apple).",
      ),
      mkCheck(
        "g7-4-1-adj-initial",
        "تطابق a/an با حرف اول صفت بلافاصله بعد از آن",
        a.matchesAdjectiveInitial && !mismatch,
        "حرف تعریف دقیقاً بر اساس حرف اول صفت بلافاصله بعد از آن انتخاب شده است.",
        "برای انتخاب a یا an فقط به حرف اول صفت نگاه کنید نه اسم آخر (an old car و a big apple، نه a old car یا an big apple).",
      ),
      mkCheck(
        "g7-4-1-adj-singular",
        "مفرد بودن اسم پایانی عبارت",
        a.hasSingularFinalNoun && !plural,
        "اسم پایانی به‌درستی مفرد نوشته شده است.",
        "پس از a/an اسم پایانی باید مفرد باشد (an old car، نه an old cars).",
      ),
    ];
    return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
  }

  const a = analyzeConsonantYPluralPhrase(trimmed);
  const badY = detectConsonantYNotChangedError(trimmed);
  const checks: RetrievalCheckItem[] = [
    mkCheck(
      "g7-4-1-ies-plural",
      "تبدیل صحیح y به ies پس از حرف بی‌صدا",
      a.hasValidIesPlural,
      "تبدیل حرف y به ies پس از حرف بی‌صدا به‌درستی انجام شده است.",
      "جمع یک اسم مختوم به صامت + y را با پسوند ies در جمله بنویسید (مانند There are two families. یا Iran has many cities.).",
    ),
    mkCheck(
      "g7-4-1-no-ys",
      "نبود خطای افزودن -s ساده به y (مانند familys / citys)",
      a.avoidsWrongYPlural && !badY,
      "خطای familys، citys یا babys در عبارت شما دیده نشد.",
      "وقتی قبل از y حرف بی‌صداست نباید مستقیم s اضافه کرد؛ y را به ies تبدیل کنید (families، نه familys).",
    ),
    mkCheck(
      "g7-4-1-no-art-plural",
      "نبود a/an پیش از اسم جمع",
      a.avoidsArticleBeforePlural,
      "پیش از اسم جمع به‌درستی از a یا an استفاده نشده است.",
      "پیش از اسم جمع هرگز a یا an نمی‌آید؛ آن را حذف کنید یا عدد بنویسید (two families، نه a families).",
    ),
  ];
  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
