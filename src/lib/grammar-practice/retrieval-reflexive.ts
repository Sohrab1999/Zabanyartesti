/**
 * بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای مبحث [l3-g2] (`vision-one:l3-g2`):
 * (۱) جمله با ساختار `by + ضمیر انعکاسی استاندارد` به معنای «به‌تنهایی» و تطابق فاعل با ضمیر
 * (۲) جمله با ساختار `Let's ... ourselves` و نبود صورت‌های غیراستاندارد (`hisself / theirselves / ourself`)
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

type StandardReflexive =
  | "myself" | "yourself" | "himself" | "herself"
  | "itself" | "ourselves" | "yourselves" | "themselves";

const STANDARD_REFLEXIVE_RE =
  /\b(myself|yourself|himself|herself|itself|ourselves|yourselves|themselves)\b/i;

const BY_REFLEXIVE_RE =
  /\bby\s+(myself|yourself|himself|herself|itself|ourselves|yourselves|themselves)\b/i;

const BY_OBJECT_PRONOUN_RE = /\bby\s+(me|him|her|us|them|you|it)\b/i;

const NONSTANDARD_REFLEXIVE_RE =
  /\b(hisself|theirselves|ourself|meself|herselfs|himselfs|myselves|themself)\b/i;

const LETS_START_RE = /^(?:let's|let\s+us)\s+[a-z]{2,}\b/i;
const LETS_PREFIX_RE = /^(?:let's|let\s+us)\b/i;

const COMPOUND_WITH_I_RE = /^(?:[a-z']+\s+){1,3}and\s+i\b/i;
const COMPOUND_WITH_YOU_RE = /^you\s+and\s+(?:[a-z']+\s+){0,2}[a-z]+\b/i;
const MALE_HEAD_RE =
  /^(?:(?:my|his|her|our|your|their|the|a|[a-z]+'s)\s+){1,2}(?:father|dad|brother|son|boy|man|uncle|grandfather)\b/i;
const FEMALE_HEAD_RE =
  /^(?:(?:my|his|her|our|your|their|the|a|[a-z]+'s)\s+){1,2}(?:mother|mom|sister|daughter|girl|woman|aunt|grandmother)\b/i;

function inferExpectedReflexives(lower: string): readonly StandardReflexive[] | null {
  if (COMPOUND_WITH_I_RE.test(lower)) return ["ourselves"];
  if (COMPOUND_WITH_YOU_RE.test(lower)) return ["yourselves"];
  if (MALE_HEAD_RE.test(lower)) return ["himself"];
  if (FEMALE_HEAD_RE.test(lower)) return ["herself"];
  if (/^i\b/.test(lower)) return ["myself"];
  if (/^he\b/.test(lower)) return ["himself"];
  if (/^she\b/.test(lower)) return ["herself"];
  if (/^it\b/.test(lower)) return ["itself"];
  if (/^we\b/.test(lower)) return ["ourselves"];
  if (/^they\b/.test(lower)) return ["themselves"];
  if (/^you\b/.test(lower)) return ["yourself", "yourselves"];
  return null;
}

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa };
}

/** بررسی ساختاری آفلاین ۲ جملهٔ بازیابی مبحث ضمایر انعکاسی و تأکیدی (`vision-one:l3-g2`) */
export function checkReflexiveRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  const nonstandardMatch = lower.match(NONSTANDARD_REFLEXIVE_RE);
  const nonstandardForm = nonstandardMatch?.[1] ?? null;
  let checks: RetrievalCheckItem[];

  if (field.targetTense === "reflexive-by-self") {
    const byMatch = lower.match(BY_REFLEXIVE_RE);
    const usedReflexive = (byMatch?.[1] as StandardReflexive | undefined) ?? null;
    const hasBareReflexive = usedReflexive === null && STANDARD_REFLEXIVE_RE.test(lower);
    const hasByObject = usedReflexive === null && BY_OBJECT_PRONOUN_RE.test(lower);
    const expected = inferExpectedReflexives(lower);
    const subjectMismatch = usedReflexive !== null && expected !== null && !expected.includes(usedReflexive);

    const byFailFa = nonstandardForm
      ? `صورت «${nonstandardForm}» در انگلیسی استاندارد وجود ندارد؛ پس از by از یکی از ۸ ضمیر استاندارد (myself تا themselves) استفاده کنید.`
      : hasBareReflexive
        ? "ضمیر انعکاسی در جمله هست، اما برای معنای «به‌تنهایی» باید حرف اضافهٔ by را پیش از آن بیاورید (مثلاً by herself)."
        : hasByObject
          ? "پس از by برای معنای «به‌تنهایی» ضمیر مفعولی (me/him/her) نمی‌آید؛ از ضمیر انعکاسی (by myself / by himself) استفاده کنید."
          : "الگوی «by + ضمیر انعکاسی استاندارد» (مانند by myself، by herself یا by themselves) را در جمله به کار ببرید.";

    const matchFailFa = subjectMismatch && expected
      ? `ضمیر «${usedReflexive}» با فاعل آغاز جمله هم‌خوانی ندارد؛ برای این فاعل از ${expected.join(" / ")} استفاده کنید.`
      : "ابتدا ساختار by + ضمیر انعکاسی را کامل کنید و مطمئن شوید با فاعل جمله (مثلاً She ← herself یا Maryam and I ← ourselves) مطابقت دارد.";

    const cleanFailFa = nonstandardForm
      ? `صورت غیراستاندارد «${nonstandardForm}» مجاز نیست؛ از صورت استاندارد جدول ۸ ضمیر (himself / themselves / ourselves / myself) استفاده کنید.`
      : "جمله را کامل‌تر بنویسید (حداقل ۴ واژه با فاعل، فعل و عبارت by + ضمیر انعکاسی).";

    checks = [
      mkCheck("ref-by-pattern", "ساختار by + ضمیر انعکاسی (به‌تنهایی)", usedReflexive !== null,
        `ساختار «by ${usedReflexive}» برای بیان معنای «به‌تنهایی» به‌درستی در جمله به کار رفته است.`, byFailFa),
      mkCheck("ref-subject-match", "تطابق فاعل جمله با ضمیر انعکاسی", usedReflexive !== null && !subjectMismatch,
        "تطابق فاعل جمله با ضمیر انعکاسی به‌درستی رعایت شده است.", matchFailFa),
      mkCheck("ref-clean-complete", "نبود صورت غیراستاندارد و کامل بودن جمله", nonstandardForm === null && words.length >= 4,
        "جمله کامل است و هیچ صورت غیراستانداردی (مانند hisself، theirselves یا ourself) در آن دیده نشد.", cleanFailFa),
    ];
  } else {
    const startsWithLetsPrefix = LETS_PREFIX_RE.test(lower);
    const startsWithLetsVerb = LETS_START_RE.test(lower);
    const hasOurselves = /\bourselves\b/i.test(lower);
    const otherRefMatch = lower.match(STANDARD_REFLEXIVE_RE);
    const otherRef = otherRefMatch?.[1] && otherRefMatch[1] !== "ourselves" ? otherRefMatch[1] : null;

    const letsFailFa = startsWithLetsPrefix
      ? "پس از Let's باید یک فعل ساده بیاورید (مانند Let's clean... یا Let's paint...)."
      : "جمله را با Let's (یا Let us) و سپس فعل ساده آغاز کنید (مثلاً Let's paint the room ourselves.).";

    const ourselvesFailFa = nonstandardForm === "ourself"
      ? "صورت «ourself» غیراستاندارد است؛ چون Let's = Let us (جمع) است، باید با پسوند جمع «ourselves» بنویسید."
      : otherRef
        ? `با Let's (= Let us) ضمیر «${otherRef}» درست نیست؛ همیشه از «ourselves» استفاده کنید.`
        : "در جملاتی که با Let's شروع می‌شوند، ضمیر تأکیدی/انعکاسی همیشه «ourselves» است.";

    const cleanFailFa = nonstandardForm
      ? `صورت غیراستاندارد «${nonstandardForm}» در انگلیسی استاندارد وجود ندارد؛ آن را اصلاح کنید.`
      : "جمله را کامل‌تر بنویسید (حداقل ۴ واژه شامل Let's + فعل ساده + مفعول/بافت + ourselves).";

    checks = [
      mkCheck("ref-lets-start", "شروع جمله با Let's + فعل ساده", startsWithLetsVerb,
        "جمله به‌درستی با Let's و فعل ساده آغاز شده است.", letsFailFa),
      mkCheck("ref-lets-ourselves", "کاربرد دقیق ourselves همراه با Let's", hasOurselves,
        "ضمیر «ourselves» به‌درستی در هماهنگی با Let's (= Let us) به کار رفته است.", ourselvesFailFa),
      mkCheck("ref-lets-clean-complete", "نبود صورت غیراستاندارد و کامل بودن جمله",
        nonstandardForm === null && words.length >= 4,
        "جمله کامل است و هیچ صورت غیراستانداردی در آن دیده نشد.", cleanFailFa),
    ];
  }

  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
