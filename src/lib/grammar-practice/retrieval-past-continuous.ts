/**
 * بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای مبحث [l3-g1] (`vision-one:l3-g1`):
 * (۱) یک عملِ در جریان همراه با یک عمل قطع‌کننده (`when / while` + `was/were + V-ing` و `V2`)
 * (۲) دو عمل هم‌زمان و طولانی (`while / when / as` و هر دو جمله‌واره در گذشته استمراری)
 * با بازاستفاده از موتور افعال بی‌قاعده (`irregular-verb-detector.ts`).
 */

import { findIrregularPastVerbsUsed, findRegularizedIrregulars } from "./irregular-verb-detector";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const NON_PARTICIPLE_ING_WORDS = new Set([
  "morning", "evening", "nothing", "something", "everything", "anything", "thing",
  "building", "wedding", "meeting", "boring", "interesting", "exciting", "amazing",
  "tiring", "surprising", "during", "spring", "ceiling", "king", "ring", "wing",
  "bring", "sing", "sting", "swing", "string",
]);

const ED_NON_VERBS = new Set([
  "tired", "excited", "bored", "interested", "worried", "scared", "surprised",
  "married", "pleased", "confused", "crowded", "closed", "frightened", "disappointed",
  "exhausted", "bed", "red", "hundred", "speed", "need", "seed", "feed",
]);

const PAST_CONT_RE =
  /\b(?:was|were|wasn't|weren't)\s+(?:not\s+)?(?:(?:still|just|always|loudly|quietly|carefully|slowly|quickly)\s+)?([a-z]{2,}ing)\b/gi;
const PRESENT_CONT_RE =
  /\b(?:am|is|are|isn't|aren't|[a-z]+'(?:m|s|re))\s+(?:not\s+)?(?:(?:still|just|currently|now)\s+)?([a-z]{2,}ing)\b/gi;
const STATIVE_CONT_RE =
  /\b(?:was|were|wasn't|weren't|am|is|are)\s+(?:not\s+)?(?:seeing|hearing|knowing|wanting|needing)\b/i;
const PLURAL_WAS_RE = /\b(?:we|they|you)\s+(?:was|wasn't)\b/i;
const SINGULAR_WERE_RE = /\b(?:he|she|it|i)\s+(?:were|weren't)\b/i;
const IF_I_WERE_RE = /\bif\s+i\s+were\b/i;
const INTERRUPT_CONJ_RE = /\b(?:when|while)\b/i;
const PARALLEL_CONJ_RE = /\b(?:while|when|as)\b/i;
const DID_NOT_VERB_RE = /\b(?:didn't|did\s+not)\s+[a-z]{2,}\b/i;

function countPastContinuousClauses(lower: string): number {
  let count = 0;
  PAST_CONT_RE.lastIndex = 0;
  let m: RegExpExecArray | null = PAST_CONT_RE.exec(lower);
  while (m !== null) {
    if (!NON_PARTICIPLE_ING_WORDS.has(m[1]!)) count += 1;
    m = PAST_CONT_RE.exec(lower);
  }
  return count;
}

function hasPresentContinuous(lower: string): boolean {
  PRESENT_CONT_RE.lastIndex = 0;
  let m: RegExpExecArray | null = PRESENT_CONT_RE.exec(lower);
  while (m !== null) {
    if (!NON_PARTICIPLE_ING_WORDS.has(m[1]!)) return true;
    m = PRESENT_CONT_RE.exec(lower);
  }
  return false;
}

function hasAnyParticipleIng(lower: string): boolean {
  const words = lower.match(/\b[a-z]{2,}ing\b/g) ?? [];
  return words.some((w) => !NON_PARTICIPLE_ING_WORDS.has(w));
}

function hasWasWereAgreementError(lower: string): boolean {
  if (PLURAL_WAS_RE.test(lower)) return true;
  if (SINGULAR_WERE_RE.test(lower) && !IF_I_WERE_RE.test(lower)) return true;
  return false;
}

function hasValidPastSimpleVerb(lower: string, regularized: readonly string[]): boolean {
  if (findIrregularPastVerbsUsed(lower).length > 0) return true;
  if (DID_NOT_VERB_RE.test(lower)) return true;
  const regSet = new Set(regularized);
  const edWords = lower.match(/\b[a-z]{3,}ed\b/g) ?? [];
  return edWords.some((w) => !ED_NON_VERBS.has(w) && !regSet.has(w));
}

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa };
}

/** بررسی ساختاری آفلاین ۲ جملهٔ بازیابی مبحث زمان گذشته استمراری (`vision-one:l3-g1`) */
export function checkPastContinuousRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const pcCount = countPastContinuousClauses(lower);
  const agreementErr = hasWasWereAgreementError(lower);
  const presentCont = hasPresentContinuous(lower);
  const stativeCont = STATIVE_CONT_RE.test(lower);
  const missingBe = pcCount === 0 && !presentCont && hasAnyParticipleIng(lower);
  let checks: RetrievalCheckItem[];

  if (field.targetTense === "past-continuous-interrupted") {
    const hasConj = INTERRUPT_CONJ_RE.test(lower);
    const regularized = findRegularizedIrregulars(lower);
    const hasPastSimple = hasValidPastSimpleVerb(lower, regularized);
    const contFailFa = agreementErr
      ? "تطابق فاعل با was/were را بررسی کنید: I/he/she/it با was و you/we/they با were می‌آیند."
      : presentCont
        ? "این جمله در گذشته است؛ به جای am/is/are + V-ing از was/were + V-ing استفاده کنید."
        : missingBe
          ? "پیش از فعل ing-دار، فعل کمکی was یا were جا افتاده است (مثلاً was sleeping)."
          : "برای بیان عمل طولانی و پس‌زمینه از الگوی was/were + V-ing استفاده کنید.";
    const pastFailFa = regularized.length > 0
      ? `فعل «${regularized[0]}» بی‌قاعده است و نباید با -ed صرف شود؛ شکل دوم (V2) آن را از جدول افعال بی‌قاعده بیاورید.`
      : !hasConj
        ? "برای پیوند دادن دو عمل از حرف ربط when (پیش از عمل قطع‌کننده) یا while (پیش از عمل در جریان) استفاده کنید."
        : "برای عمل کوتاه و قطع‌کننده یک فعل گذشته ساده (-ed یا شکل دوم بی‌قاعده مانند rang / called / saw) به کار ببرید.";
    const stativeFailFa = stativeCont
      ? "افعال حالتی و حسی (see، hear، know، want، need) استمراری نمی‌شوند؛ از گذشته ساده (saw، heard، knew) استفاده کنید."
      : "در بافت گذشته از حال استمراری (am/is/are + V-ing) استفاده نکنید؛ آن را به was/were + V-ing تبدیل کنید.";
    checks = [
      mkCheck("pc-int-continuous", "ساختار گذشته استمراری (was/were + V-ing) و تطابق فاعل",
        pcCount >= 1 && !agreementErr && !presentCont,
        "ساختار گذشته استمراری (was/were + V-ing) با تطابق درست فاعل در جمله به کار رفته است.", contFailFa),
      mkCheck("pc-int-conj-and-past", "نشانهٔ when/while و عمل قطع‌کننده (گذشته ساده)",
        hasConj && hasPastSimple && regularized.length === 0,
        "حرف ربط when/while و فعل گذشته ساده برای عمل کوتاه و قطع‌کننده به‌درستی در جمله هست.", pastFailFa),
      mkCheck("pc-int-no-stative", "نبود فعل حالتیِ استمراری و نبود حال استمراری",
        !stativeCont && !presentCont,
        "خطای استمراری کردن افعال حالتی یا کاربرد حال استمراری در جمله دیده نشد.", stativeFailFa),
    ];
  } else {
    const hasConj = PARALLEL_CONJ_RE.test(lower);
    const twoContFailFa = pcCount === 1
      ? "برای دو عمل هم‌زمان و طولانی، هر دو جمله‌واره باید با was/were + V-ing نوشته شوند (اکنون فقط یک گذشته استمراری دیده می‌شود)."
      : missingBe
        ? "پیش از فعل ing-دار، فعل کمکی was یا were جا افتاده است؛ هر دو بخش باید was/were + V-ing داشته باشند."
        : "در هر دو جمله‌واره از ساختار was/were + V-ing استفاده کنید (مانند While my mother was cooking, I was studying.).";
    const cleanFailFa = agreementErr
      ? "تطابق فاعل با was/were را اصلاح کنید (I/he/she/it ← was و you/we/they ← were)."
      : stativeCont
        ? "افعال حالتی (see، hear، know، want، need) در گذشته استمراری به کار نمی‌روند؛ برای دو عمل هم‌زمان از افعال کنشی استفاده کنید."
        : "به جای حال استمراری (am/is/are + V-ing) از گذشته استمراری (was/were + V-ing) استفاده کنید.";
    checks = [
      mkCheck("pc-par-conj", "نشانهٔ هم‌زمانی (while / when / as)", hasConj,
        "حرف ربط هم‌زمانی (while / when / as) به‌درستی در جمله به کار رفته است.",
        "برای پیوند دو عمل هم‌زمان از while (یا when / as) استفاده کنید."),
      mkCheck("pc-par-two-continuous", "وجود دو ساختار گذشته استمراری برای دو عمل هم‌زمان", pcCount >= 2,
        "هر دو جمله‌واره به‌درستی با گذشته استمراری (was/were + V-ing) برای دو عمل طولانی و هم‌زمان نوشته شده‌اند.",
        twoContFailFa),
      mkCheck("pc-par-clean-tense", "تطابق was/were و نبود حال استمراری یا فعل حالتیِ استمراری",
        !agreementErr && !presentCont && !stativeCont,
        "تطابق was/were رعایت شده و خطای حال استمراری یا فعل حالتی دیده نشد.", cleanFailFa),
    ];
  }

  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
