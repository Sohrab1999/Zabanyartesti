/**
 * بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای مبحث [l2-g1]:
 * (۱) برابری as...as / not so/as...as / twice as...as
 * (۲) برتری با تشدیدکنندهٔ much/a lot/a little/a bit (بدون very، مضاعف یا elder than)
 * (۳) برترین با the (بدون مضاعف و همراه با محدودهٔ مقایسه)
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const BASE_ER_EST = new Set([
  "clever", "bitter", "sober", "eager", "proper", "tender", "slender", "honest",
  "modest", "earnest", "silver", "other", "another", "water", "paper", "winter",
  "summer", "mother", "father", "brother", "sister", "teacher", "weather", "dinner",
  "letter", "number", "member", "river", "tiger", "flower", "power", "answer",
  "center", "corner", "matter", "west", "rest", "test", "nest", "chest", "guest",
  "forest", "interest", "request", "contest", "harvest", "protest", "arrest",
]);

const IRREGULAR_DEGREES = new Set([
  "more", "most", "better", "worse", "farther", "further", "less",
  "best", "worst", "farthest", "furthest", "least",
]);
const IRREG_COMP = new Set(["better", "worse", "farther", "further", "less"]);
const IRREG_SUP = new Set(["best", "worst", "farthest", "furthest", "least"]);

const VERB_RE =
  /\b(?:am|is|are|was|were|isn't|aren't|wasn't|weren't|be|been|has|have|had|can|will|does|do|did|looks?|seems?|feels?|runs?|drives?|works?|writes?|speaks?|plays?|costs?|moves?|lives?|stays?)\b|'s\b|'re\b|'m\b/i;
const POSITIVE_AS_RE = /\b(?:twice\s+)?as\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+as\b/i;
const NEGATIVE_SO_AS_RE = /\b(?:not|n't|never)\s+(?:so|as)\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+as\b/i;
const INTENSIFIER_COMP_RE =
  /\b(?:much|a lot|a little|a bit)\s+(?:more\s+[a-z-]+|better|worse|farther|further|less|[a-z]{2,}er)\b/i;
const VERY_COMP_RE =
  /\bvery\s+(?:more\s+[a-z-]+|better|worse|farther|further|less|[a-z]{2,}er)\b/i;
const ELDER_THAN_RE = /\belder\s+than\b/i;
const SCOPE_CUE_RE = /\b(?:in\s+(?:the\s+)?[a-z-]+|of\s+(?:all|the|my|our|his|her|their|[a-z-]+)|ever|among)\b/i;

const isDegreeEr = (w: string) => w.length >= 4 && w.endsWith("er") && !BASE_ER_EST.has(w);
const isDegreeEst = (w: string) => w.length >= 4 && w.endsWith("est") && !BASE_ER_EST.has(w);

function hasDegreeWordInside(inner: string): boolean {
  return inner.toLowerCase().split(/\s+/).some(
    (w) => IRREGULAR_DEGREES.has(w) || isDegreeEr(w) || isDegreeEst(w),
  );
}

function hasDoubleDegree(lower: string, marker: "more" | "most"): boolean {
  const re = marker === "more" ? /\bmore\s+([a-z-]+)\b/g : /\bmost\s+([a-z-]+)\b/g;
  const irreg = marker === "more" ? IRREG_COMP : IRREG_SUP;
  const suffixCheck = marker === "more" ? isDegreeEr : isDegreeEst;
  for (const m of lower.matchAll(re)) {
    const next = m[1]!;
    if (irreg.has(next) || suffixCheck(next)) return true;
  }
  return false;
}

function hasComparativeWithThan(lower: string): boolean {
  if (!/\bthan\b/.test(lower)) return false;
  if (/\b(?:better|worse|farther|further|less|more\s+[a-z-]+)(?:\s+[a-z-]+){0,3}\s+than\b/.test(lower)) {
    return true;
  }
  for (const m of lower.matchAll(/\b([a-z]{2,}er)(?:\s+[a-z-]+){0,3}\s+than\b/g)) {
    if (isDegreeEr(m[1]!)) return true;
  }
  return false;
}

function hasSuperlativeWithThe(lower: string): boolean {
  if (/\bthe\s+(?:best|worst|farthest|furthest|least|most\s+[a-z-]+)\b/.test(lower)) return true;
  for (const m of lower.matchAll(/\bthe\s+([a-z]{2,}est)\b/g)) {
    if (isDegreeEst(m[1]!)) return true;
  }
  return false;
}

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa };
}

/** بررسی ساختاری آفلاین ۳ جملهٔ بازیابی مبحث صفت برابری، برتری و برترین (`vision-one:l2-g1`) */
export function checkAdjectivesRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  let checks: RetrievalCheckItem[];

  if (field.targetTense === "adjectives-equality") {
    const eqMatch = NEGATIVE_SO_AS_RE.exec(lower) ?? POSITIVE_AS_RE.exec(lower);
    const hasEq = eqMatch !== null;
    const degreeInside = eqMatch ? hasDegreeWordInside(eqMatch[1]!) : false;
    checks = [
      mkCheck("adj-equality-pattern", "ساختار برابری as ... as (یا not so/as ... as)", hasEq,
        "ساختار برابری (as ... as / not so/as ... as / twice as ... as) به‌درستی در جمله دیده شد.",
        "از الگوی «as + صفت ساده + as» (یا در منفی «not so/as ... as») استفاده کنید."),
      mkCheck("adj-equality-base-form", "استفاده از صفت ساده میان as ... as", hasEq && !degreeInside,
        "صفت میان as ... as به‌درستی به شکل ساده به کار رفته است.",
        !hasEq
          ? "ابتدا ساختار as ... as را بنویسید و صفت ساده را میان آن قرار دهید."
          : "میان as ... as فقط صفت/قید ساده می‌آید؛ شکل‌های برتری یا برترین (مانند worse، cheaper، more یا best) غیرمجازند."),
      mkCheck("adj-equality-verb", "کامل بودن جمله همراه با فعل", VERB_RE.test(lower),
        "جمله شامل فعل است و ساختار کامل دارد.",
        "برای کامل شدن جمله از فعلی مانند is / are / was / runs استفاده کنید."),
    ];
  } else if (field.targetTense === "adjectives-comparative-intensifier") {
    const hasVery = VERY_COMP_RE.test(lower);
    const hasDouble = hasDoubleDegree(lower, "more");
    const hasElder = ELDER_THAN_RE.test(lower);
    const forbiddenMsg = hasVery
      ? "پیش از صفت برتری هرگز very نمی‌آید؛ به جای آن از much یا a lot استفاده کنید."
      : hasDouble
        ? "از ترکیب هم‌زمان more و پسوند -er (یا more + better/worse) خودداری کنید."
        : "واژهٔ elder هرگز با than نمی‌آید؛ پیش از than از older استفاده کنید.";
    checks = [
      mkCheck("adj-comp-than", "ساختار صفت برتری همراه با than", hasComparativeWithThan(lower),
        "ساختار صفت برتری (-er / more / بی‌قاعده) همراه با than به‌درستی در جمله هست.",
        "از صفت برتری همراه با than (مانند faster than / more expensive than / better than) استفاده کنید."),
      mkCheck("adj-comp-intensifier", "تشدیدکنندهٔ مجاز (much / a lot / a little / a bit)", INTENSIFIER_COMP_RE.test(lower),
        "تشدیدکنندهٔ مجاز پیش از صفت برتری به‌درستی به کار رفته است.",
        "پیش از صفت برتری یکی از تشدیدکننده‌های much، a lot، a little یا a bit بیاورید."),
      mkCheck("adj-comp-no-forbidden", "نبود very، ترکیب مضاعف more + -er و elder than", !hasVery && !hasDouble && !hasElder,
        "خطای very، ترکیب مضاعف یا elder than در جمله دیده نشد.",
        forbiddenMsg),
    ];
  } else {
    const hasDoubleSup = hasDoubleDegree(lower, "most");
    checks = [
      mkCheck("adj-sup-the", "ساختار صفت برترین همراه با the", hasSuperlativeWithThe(lower),
        "ساختار صفت برترین (the + -est / the most / بی‌قاعده) به‌درستی در جمله هست.",
        "پیش از صفت برترین حتماً the بیاورید (مانند the highest / the most useful / the best)."),
      mkCheck("adj-sup-no-double", "نبود ترکیب مضاعف most + -est", !hasDoubleSup,
        "خطای ترکیب مضاعف در صفت برترین دیده نشد.",
        "هرگز most را با پسوند -est یا best/worst ترکیب نکنید (مثلاً the tallest نه the most tallest)."),
      mkCheck("adj-sup-scope", "نشانهٔ محدودهٔ مقایسه (in ... / of all)", SCOPE_CUE_RE.test(lower),
        "نشانهٔ محدودهٔ مقایسه (مانند in Iran / in the city / of all) در جمله به کار رفته است.",
        "پیشنهاد: محدودهٔ مقایسه مانند in Iran، in the world یا of all را به جمله اضافه کنید."),
    ];
  }

  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
