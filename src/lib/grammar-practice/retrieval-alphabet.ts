/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-0-1]` — الفبای انگلیسی و بزرگ‌نویسی.
 * ۱۰۰٪ قاعده‌محور، حساس به حروف بزرگ/کوچک و بدون هیچ وابستگی به React/DOM یا شبکه.
 */

import {
  analyzeAlphabetSentence,
  detectLowercaseProperNoun,
  detectMissingCapitalStart,
} from "./alphabet-capitalization";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function makeCheck(
  id: string,
  labelFa: string,
  passed: boolean,
  feedbackFa: string,
): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa };
}

function buildFixProperSentenceChecks(sentence: string): readonly RetrievalCheckItem[] {
  const info = analyzeAlphabetSentence(sentence);
  const stripped = info.cleaned.replace(/[.!?]+$/, "");
  const lowerWords = info.words.map((w) => w.toLowerCase());
  const isTargetBase = lowerWords.join(" ") === "sara was born in mehr in mashhad";

  const hasCapitalSara = info.words[0] === "Sara";
  const hasCapitalMehr = info.words.includes("Mehr");
  const hasCapitalMashhad = info.words.includes("Mashhad");
  const hasProperMidCap = hasCapitalMehr && hasCapitalMashhad;
  const nonProperKeptLower =
    info.words.length === 7 &&
    info.words[1] === "was" &&
    info.words[2] === "born" &&
    info.words[3] === "in" &&
    info.words[5] === "in";
  const exactMatch = stripped === "Sara was born in Mehr in Mashhad";

  return [
    makeCheck(
      "g7-0-1-fix-start",
      "بزرگ‌نویسی حرف اول جمله و نام شخص (Sara)",
      hasCapitalSara,
      hasCapitalSara
        ? "نام «Sara» در ابتدای جمله دقیقاً با حرف بزرگ نوشته شده است."
        : "جمله باید با «Sara» (حرف بزرگ S) شروع شود؛ هم ابتدای جمله است و هم نام شخص.",
    ),
    makeCheck(
      "g7-0-1-fix-proper",
      "بزرگ‌نویسی نام ماه (Mehr) و نام شهر (Mashhad) در میانهٔ جمله",
      hasProperMidCap,
      hasProperMidCap
        ? "هر دو اسم خاص میانهٔ جمله («Mehr» و «Mashhad») با حرف بزرگ نوشته شده‌اند."
        : !hasCapitalMehr && !hasCapitalMashhad
          ? "هر دو واژهٔ «Mehr» (نام ماه) و «Mashhad» (نام شهر) اسم خاص هستند و باید با حرف بزرگ شروع شوند."
          : !hasCapitalMehr
            ? "نام ماه «Mehr» در میانهٔ جمله نیز باید با حرف بزرگ M نوشته شود."
            : "نام شهر «Mashhad» باید با حرف بزرگ M نوشته شود.",
    ),
    makeCheck(
      "g7-0-1-fix-structure",
      "حفظ حروف کوچک برای واژه‌های غیرخاص (was born in ... in) و ساختار کامل",
      exactMatch && isTargetBase && nonProperKeptLower,
      exactMatch
        ? "ساختار کامل «Sara was born in Mehr in Mashhad.» دقیق و استاندارد است."
        : !isTargetBase
          ? "لطفاً دقیقاً جملهٔ هدف را اصلاح کنید: Sara was born in Mehr in Mashhad."
          : "واژه‌های غیرخاصِ وسط جمله (was, born, in) باید با حروف کوچک نوشته شوند.",
    ),
  ];
}

function buildCapitalSentenceChecks(sentence: string): readonly RetrievalCheckItem[] {
  const info = analyzeAlphabetSentence(sentence);
  const missingStart = detectMissingCapitalStart(sentence);
  const lowerPropers = detectLowercaseProperNoun(sentence);
  const hasMidCapital = info.words.slice(1).some((w) => /^[A-Z][a-z]+$/.test(w));
  const hasProperOk =
    lowerPropers.length === 0 && (info.capitalizedProperNouns.length > 0 || hasMidCapital);
  const lengthAndCaseOk = info.words.length >= 3 && !info.hasAllCapsWord;
  const missingProperNames = lowerPropers.map((e) => e.canonical).join(" / ");

  return [
    makeCheck(
      "g7-0-1-own-start",
      "شروع جمله با حرف بزرگ انگلیسی (A–Z)",
      info.startsWithCapital && !missingStart,
      info.startsWithCapital
        ? "اولین حرف جمله به‌درستی با حرف بزرگ نوشته شده است."
        : "همیشه اولین حرف جملهٔ انگلیسی را با حرف بزرگ بنویسید (مثل My name is Ali.).",
    ),
    makeCheck(
      "g7-0-1-own-proper",
      "وجود حداقل یک اسم خاص درست‌بزرگ‌نویسی‌شده و نبود اسم خاص کوچک",
      hasProperOk,
      hasProperOk
        ? "اسامی خاص به‌درستی با حرف بزرگ نوشته شده‌اند."
        : lowerPropers.length > 0
          ? `اسم خاص باید با حرف بزرگ شروع شود: ${missingProperNames}.`
          : "حداقل یک نام خاص (نام شخص، کشور/شهر/قاره، زبان یا ماه مثل Ali, Iran, Persian, Mehr) در جمله بیاورید.",
    ),
    makeCheck(
      "g7-0-1-own-length",
      "جملهٔ کوتاه کامل انگلیسی (حداقل ۳ واژه، بدون ALL CAPS بی‌دلیل)",
      lengthAndCaseOk,
      lengthAndCaseOk
        ? "طول جمله و ترکیب حروف بزرگ و کوچک استاندارد است."
        : info.hasAllCapsWord
          ? "از نوشتن کل یک واژه با حروف بزرگ (ALL CAPS) خودداری کنید؛ فقط حرف اول جمله و اسامی خاص بزرگ باشد."
          : "لطفاً یک جملهٔ کوتاه کامل با حداقل ۳ واژه بنویسید (مثل I live in Iran.).",
    ),
  ];
}

/** بررسی‌کنندهٔ ۲محورهٔ بازیابی مبحث `[g7-0-1]` الفبای انگلیسی و بزرگ‌نویسی */
export function checkAlphabetRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const checks =
    field.targetTense === "g7-0-1-fix-proper-sentence"
      ? buildFixProperSentenceChecks(sentence)
      : buildCapitalSentenceChecks(sentence);

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
