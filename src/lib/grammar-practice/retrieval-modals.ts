/**
 * بررسی‌کنندهٔ ساختاری آفلاین برای تمرین بازیابی ۳جمله‌ای مبحث افعال ناقص و have to
 * (Vision 1 — l4-g1: توصیه با should، حدس منطقی منفی با can't be، سؤال گذشته با Did ... have to).
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const BASE_ING_VERBS = new Set([
  "bring", "sing", "ring", "sting", "swing", "cling", "fling", "sling", "wring",
]);

const SAFE_S_WORDS_AFTER_MODAL = new Set([
  "always", "focus", "plus", "bus", "gas", "us",
]);

const PAST_OR_FINITE_AFTER_HAVE_TO = new Set([
  "to", "am", "is", "are", "was", "were", "went", "did", "had", "has",
  "woke", "came", "saw", "ate", "took", "made", "gave", "got", "left", "studied", "worked",
]);

function hasInvalidVerbAfterShould(lower: string): "to" | "finite-be" | "inflected" | null {
  if (/\bshould(?:n't|\s+not)?\s+to\b/i.test(lower)) return "to";
  if (/\bshould(?:n't|\s+not)?\s+(?:am|is|are|was|were)\b/i.test(lower)) return "finite-be";
  const ingMatch = /\bshould(?:n't|\s+not)?\s+(?:always\s+|never\s+)?([a-z]{2,}ing)\b/i.exec(lower);
  if (ingMatch && !BASE_ING_VERBS.has(ingMatch[1]!.toLowerCase())) return "inflected";
  const sMatch = /\bshould(?:n't|\s+not)?\s+(?:always\s+|never\s+)?([a-z]{2,}s)\b/i.exec(lower);
  if (sMatch) {
    const word = sMatch[1]!.toLowerCase();
    if (!word.endsWith("ss") && !SAFE_S_WORDS_AFTER_MODAL.has(word)) return "inflected";
  }
  return null;
}

function hasInvalidVerbAfterHaveTo(lower: string): boolean {
  const match = /\bhave\s+to\s+([a-z]{2,})\b/i.exec(lower);
  if (!match) return true;
  const verb = match[1]!.toLowerCase();
  if (PAST_OR_FINITE_AFTER_HAVE_TO.has(verb)) return true;
  if (verb.endsWith("ing") && !BASE_ING_VERBS.has(verb)) return true;
  if (verb.endsWith("ed") && !["need", "feed", "seed", "speed", "bleed", "breed"].includes(verb)) {
    return true;
  }
  return false;
}

export function checkModalsRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  const checks: RetrievalCheckItem[] = [];

  if (field.targetTense === "modals-should-advice") {
    const hasShouldWithVerb = /\bshould(?:n't|\s+not)?\s+[a-z]{2,}\b/i.test(lower);
    const badForm = hasInvalidVerbAfterShould(lower);
    const isComplete = words.length >= 4;

    checks.push(
      {
        id: "should-present", labelFa: "کاربرد فعل ناقص should برای توصیه",
        passed: hasShouldWithVerb, severity: hasShouldWithVerb ? "pass" : "hint",
        feedbackFa: hasShouldWithVerb
          ? "فعل ناقص should برای بیان توصیه در جمله به کار رفته است."
          : "برای جملهٔ اول، یک توصیه با should + فعل ساده بنویسید (مثلاً You should see a doctor today.).",
      },
      {
        id: "should-base-verb", labelFa: "شکل سادهٔ فعل (V1 / be) پس از should",
        passed: hasShouldWithVerb && badForm === null,
        severity: hasShouldWithVerb && badForm === null ? "pass" : "hint",
        feedbackFa: badForm === "to"
          ? "پس از should هرگز to نمی‌آید (مثلاً should study، نه should to study)."
          : badForm === "finite-be"
            ? "پس از should اگر فعل بودن بیاید، فقط شکل سادهٔ be درست است (نه am/is/are)."
            : badForm === "inflected"
              ? "پس از فعل ناقص should، فعل اصلی باید به شکل ساده (بدون s و ing) بیاید."
              : "ساختار «should + شکل سادهٔ فعل» به‌درستی رعایت شده است.",
      },
      {
        id: "should-complete", labelFa: "کامل بودن جملهٔ توصیه",
        passed: isComplete, severity: isComplete ? "pass" : "hint",
        feedbackFa: isComplete
          ? "جمله کامل است و توصیه را به‌طور شفاف بیان می‌کند."
          : "یک جملهٔ کامل‌تر (حداقل ۴ واژه) با فاعل و موضوع توصیه بنویسید.",
      },
    );
  } else if (field.targetTense === "modals-cant-deduction") {
    const hasCantBe = /\b(?:can't|cannot|can\s+not)\s+be\b/i.test(lower);
    const usedMustntBe = /\b(?:mustn't|must\s+not)\s+be\b/i.test(lower);
    const usedCantFiniteBe = /\b(?:can't|cannot|can\s+not)\s+(?:am|is|are|was|were)\b/i.test(lower);
    const usedCantTo = /\b(?:can't|cannot|can\s+not)\s+to\b/i.test(lower);
    const hasComplement = /\b(?:can't|cannot|can\s+not)\s+be\s+[a-z]/i.test(lower) && words.length >= 4;

    checks.push(
      {
        id: "cant-be-core", labelFa: "حدس منطقی منفی با can't be",
        passed: hasCantBe && !usedMustntBe, severity: hasCantBe && !usedMustntBe ? "pass" : "hint",
        feedbackFa: usedMustntBe
          ? "طبق نکتهٔ کنکوری منبع، حدس منطقی منفی با can't be بیان می‌شود نه mustn't be."
          : usedCantFiniteBe
            ? "پس از فعل ناقص can't فقط شکل سادهٔ be می‌آید (نه is/are/am)."
            : hasCantBe
              ? "ساختار can't be برای بیان حدس منطقی منفی به‌درستی به کار رفته است."
              : "برای حدس منطقی منفی از الگوی «فاعل + can't be + صفت/مکان» استفاده کنید (مثلاً You can't be hungry right now.).",
      },
      {
        id: "cant-no-bad-inflection", labelFa: "نبود to یا صرف غلط پس از can't",
        passed: !usedCantTo && !usedCantFiniteBe && !usedMustntBe,
        severity: !usedCantTo && !usedCantFiniteBe && !usedMustntBe ? "pass" : "hint",
        feedbackFa: usedCantTo
          ? "پس از can't هرگز to نمی‌آید؛ مستقیماً can't be بنویسید."
          : usedCantFiniteBe || usedMustntBe
            ? "ساختار را به صورت خالص can't be اصلاح کنید."
            : "خطای آوردن to یا صرف فعل پس از can't دیده نشد.",
      },
      {
        id: "cant-complete-clause", labelFa: "کامل بودن جملهٔ حدس منطقی",
        passed: hasComplement, severity: hasComplement ? "pass" : "hint",
        feedbackFa: hasComplement
          ? "جمله کامل است و مکمل پس از can't be به‌خوبی آمده است."
          : "پس از can't be یک صفت یا مکان بیاورید تا جملهٔ حدس منطقی کامل شود (حداقل ۴ واژه).",
      },
    );
  } else {
    const hasDidHaveTo =
      /\b(?:(?:what|where|when|why|who|how(?:\s+\w+)?)\s+)?did\s+[a-z][a-z'\-\s]{0,28}?\bhave\s+to\b/i.test(lower);
    const usedDidHadOrHas = /\bdid\s+[a-z][a-z'\-\s]{0,28}?\b(?:had|has)\s+to\b/i.test(lower);
    const usedHadSubjectTo = /^\s*had\s+[a-z][a-z'\-\s]{0,24}?\bto\b/i.test(lower);
    const validBaseVerb = hasDidHaveTo && !hasInvalidVerbAfterHaveTo(lower);
    const isCompleteQuestion = words.length >= 5 && (sentence.endsWith("?") || /^\s*(?:what|where|when|why|who|how|did)\b/i.test(lower));

    checks.push(
      {
        id: "did-have-to-structure", labelFa: "الگوی پرسشی گذشته Did + فاعل + have to",
        passed: hasDidHaveTo && !usedDidHadOrHas && !usedHadSubjectTo,
        severity: hasDidHaveTo && !usedDidHadOrHas && !usedHadSubjectTo ? "pass" : "hint",
        feedbackFa: usedDidHadOrHas
          ? "پس از Did، شکل گذشتهٔ had یا has همیشه به صورت سادهٔ have to برمی‌گردد (Did ... have to)."
          : usedHadSubjectTo
            ? "شبیه‌ناقص have to در گذشته با Did سؤالی می‌شود نه با جابه‌جایی Had (مثلاً Did he have to ...?)."
            : hasDidHaveTo
              ? "ساختار پرسشی گذشته «Did + فاعل + have to» به‌درستی نوشته شده است."
              : "سؤال را با Did + فاعل + have to + فعل ساده بسازید (مثلاً Did he have to wake up early yesterday?).",
      },
      {
        id: "have-to-base-verb", labelFa: "فعل ساده (V1) پس از have to",
        passed: validBaseVerb, severity: validBaseVerb ? "pass" : "hint",
        feedbackFa: validBaseVerb
          ? "فعل اصلی پس از have to به‌درستی در شکل ساده آمده است."
          : "بلافاصله پس از have to یک فعل ساده (مانند wake up / stay / work) بدون ed یا ing بنویسید.",
      },
      {
        id: "did-question-complete", labelFa: "قالب کامل جملهٔ پرسشی",
        passed: isCompleteQuestion, severity: isCompleteQuestion ? "pass" : "hint",
        feedbackFa: isCompleteQuestion
          ? "جملهٔ پرسشی کامل و خوش‌ساختار است."
          : "جملهٔ پرسشی را کامل بنویسید (حداقل ۵ واژه و ترجیحاً با علامت سؤال ? در پایان).",
      },
    );
  }

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
