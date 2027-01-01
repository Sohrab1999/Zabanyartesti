/**
 * بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای مبحث [l3-g3] (`vision-one:l3-g3`):
 * (۱) جمله با یکی از افعال دومعنایی منبع در معنای حالتی و زمان ساده (بدون -ing)
 * (۲) جمله با یکی از افعال دومعنایی منبع در معنای کنشی و زمان استمراری (be + V-ing)
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const DUAL_SIMPLE_RE =
  /\b(have|has|had|think|thinks|thought|taste|tastes|tasted|smell|smells|smelled|smelt|look|looks|looked|see|sees|saw|appear|appears|appeared|feel|feels|felt|weigh|weighs|weighed)\b/i;

const DUAL_ING_RE =
  /\b(having|thinking|tasting|smelling|looking|seeing|appearing|feeling|weighing)\b/i;

const PURE_STATE_ING_RE =
  /\b(owning|needing|knowing|belonging|possessing|believing|understanding|remembering|forgetting|wanting|loving|liking|hating|seeming|containing|consisting|depending|owing|doubting|recognizing|noticing)\b/i;

const BE_DUAL_ING_RE =
  /\b(?:am|is|are|was|were|isn't|aren't|wasn't|weren't|[a-z]+'(?:m|s|re))\s+(?:not\s+)?(?:(?:still|just|currently|now)\s+)?(having|thinking|tasting|smelling|looking|seeing|appearing|feeling|weighing)\b/i;

const BE_ANY_ING_RE =
  /\b(?:am|is|are|was|were|isn't|aren't|wasn't|weren't|[a-z]+'(?:m|s|re))\s+(?:not\s+)?(?:(?:still|just|currently|now)\s+)?([a-z]{3,}ing)\b/gi;

const NON_VERB_ING = new Set([
  "morning", "evening", "thing", "nothing", "something", "everything", "anything",
  "boring", "interesting", "exciting", "amazing", "tiring", "surprising", "during",
  "spring", "building", "wedding", "meeting", "ceiling",
]);

const ACTION_ONLY_IN_STATIVE_RE =
  /\b(?:have|has|had)\s+(?:a\s+)?(?:dinner|lunch|breakfast|shower|bath|fun|good\s+time|great\s+time|party)\b|\b(?:look|looks|looked)\s+at\b/i;

const DYNAMIC_CUE_RE =
  /\b(right\s+now|at\s+the\s+moment|at\s+present|currently|now|dinner|lunch|breakfast|shower|bath|fun|party|about|at|soup|food|cake|pizza|milk|flowers|perfume|box|bag|luggage|suitcase|apples|doctor|dentist|look|listen|be\s+quiet)\b/i;

function hasContinuousVerbForm(lower: string): boolean {
  BE_ANY_ING_RE.lastIndex = 0;
  let match: RegExpExecArray | null = BE_ANY_ING_RE.exec(lower);
  while (match !== null) {
    if (!NON_VERB_ING.has(match[1]!.toLowerCase())) return true;
    match = BE_ANY_ING_RE.exec(lower);
  }
  return false;
}

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa };
}

/** بررسی ساختاری آفلاین ۲ جملهٔ بازیابی مبحث افعال حالتی و کنشی (`vision-one:l3-g3`) */
export function checkStateActionRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  const pureStateIng = lower.match(PURE_STATE_ING_RE)?.[1] ?? null;
  let checks: RetrievalCheckItem[];

  if (field.targetTense === "state-action-stative") {
    const dualSimple = lower.match(DUAL_SIMPLE_RE)?.[1] ?? null;
    const hasContinuous = hasContinuousVerbForm(lower) || DUAL_ING_RE.test(lower);
    const hasActionPhrase = ACTION_ONLY_IN_STATIVE_RE.test(lower);

    const verbFailFa = hasContinuous
      ? "در جملهٔ اول باید از یکی از افعال دومعنایی (have, think, taste, smell, look, feel, weigh) در شکل «ساده» و بدون -ing استفاده کنید."
      : "از یکی از افعال دومعنایی منبع (have, think, taste, smell, look, see, appear, feel, weigh) در شکل ساده استفاده کنید (مثلاً This soup tastes delicious.).";

    const noContFailFa = pureStateIng
      ? `فعل حالتیِ خالص «${pureStateIng}» هرگز در زمان استمراری (-ing) نمی‌آید؛ آن را به زمان ساده برگردانید.`
      : "در معنای حالتی (مالکیت، عقیده یا ویژگی)، فعل دومعنایی نباید شکل استمراری (be + V-ing) بگیرد؛ از زمان ساده استفاده کنید.";

    const completeFailFa = hasActionPhrase
      ? "عبارتی مثل have dinner/lunch یا look at معنای «کنشی» دارد؛ برای جملهٔ اول معنای «حالتی» بنویسید (مثلاً She has a red car. یا He looks tired.)."
      : "جمله را کامل‌تر بنویسید (حداقل ۴ واژه با فاعل، فعل دومعنایی ساده و ادامهٔ جمله).";

    checks = [
      mkCheck("sa-stative-dual-verb", "کاربرد فعل دومعنایی در شکل ساده", dualSimple !== null,
        `فعل دومعنایی «${dualSimple}» به‌درستی در شکل ساده به کار رفته است.`, verbFailFa),
      mkCheck("sa-stative-no-continuous", "نبود ساختار استمراری در معنای حالتی",
        !hasContinuous && pureStateIng === null,
        "هیچ ساختار استمراری (-ing) در جملهٔ حالتی دیده نشد.", noContFailFa),
      mkCheck("sa-stative-complete-meaning", "معنای حالتی و کامل بودن جمله",
        words.length >= 4 && !hasActionPhrase,
        "جمله کامل است و معنای حالتی (وضعیت، مالکیت، عقیده یا ویژگی) را به‌خوبی بیان می‌کند.", completeFailFa),
    ];
  } else {
    const beDualMatch = lower.match(BE_DUAL_ING_RE);
    const dynamicVerb = beDualMatch?.[1] ?? null;
    const hasBareDualIng = dynamicVerb === null && DUAL_ING_RE.test(lower);
    const hasSimpleOnly = dynamicVerb === null && !hasBareDualIng && DUAL_SIMPLE_RE.test(lower);
    const hasDynamicCue = DYNAMIC_CUE_RE.test(lower);

    const dynamicVerbFailFa = pureStateIng
      ? `فعل «${pureStateIng}» یک فعل حالتیِ خالص است و هرگز استمراری نمی‌شود؛ از یکی از افعال دومعنایی در معنای کنشی (مثل is having / is tasting / is looking) استفاده کنید.`
      : hasBareDualIng
        ? "شکل ing-دار فعل دومعنایی دیده می‌شود، اما فعل کمکی am / is / are / was / were پیش از آن جا افتاده است."
        : hasSimpleOnly
          ? "برای بیان معنای کنشی و در حال انجام در جملهٔ دوم، فعل دومعنایی را با الگوی am/is/are + V-ing بنویسید (مثلاً is having lunch / is tasting the soup)."
          : "از الگوی «am/is/are/was/were + فعل دومعنایی ing-دار» (مانند is having، is tasting، is looking یا am thinking) استفاده کنید.";

    const cueFailFa =
      "پیشنهاد: یک نشانهٔ لحظه یا بافت کنشی (مانند now، right now، lunch/dinner، the soup، about یا at) به جمله اضافه کنید تا معنای کنشی کاملاً روشن شود.";

    const cleanFailFa = pureStateIng
      ? `فعل حالتیِ خالص «${pureStateIng}» در زمان استمراری مجاز نیست؛ آن را حذف یا به فعل دومعنایی کنشی تبدیل کنید.`
      : "جمله را کامل‌تر بنویسید (حداقل ۴ واژه با فاعل، be + V-ing و بافت کنشی).";

    checks = [
      mkCheck("sa-dynamic-be-dual-ing", "ساختار be + فعل دومعنایی (معنای کنشی)",
        dynamicVerb !== null && pureStateIng === null,
        `ساختار استمراری «be + ${dynamicVerb}» برای بیان معنای کنشی به‌درستی به کار رفته است.`, dynamicVerbFailFa),
      mkCheck("sa-dynamic-action-cue", "نشانهٔ لحظه یا بافت کنشی", hasDynamicCue,
        "بافت یا نشانهٔ کنشی (مانند now / right now / lunch / soup / about / at) معنای حرکتی جمله را روشن کرده است.", cueFailFa),
      mkCheck("sa-dynamic-clean-complete", "نبود فعل حالتی خالص در استمراری و کامل بودن جمله",
        pureStateIng === null && words.length >= 4,
        "جمله کامل است و هیچ فعل حالتیِ خالصی به اشتباه استمراری نشده است.", cleanFailFa),
    ];
  }

  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
