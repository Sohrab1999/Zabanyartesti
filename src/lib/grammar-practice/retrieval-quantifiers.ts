/**
 * بررسی‌کنندهٔ ساختاری آفلاین و قاعده‌محور برای تمرین بازیابی ۴تله‌ای مبحث کمیت‌ها (`grade-11:g11-1-2`):
 * ۱) one of + اسم جمع + فعل مفرد، ۲) very little + غیرقابل‌شمارش، ۳) قید a lot، ۴) many times در برابر much time.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const ONE_OF_PATTERN_RE =
  /\bone\s+of\s+(?:my|our|your|his|her|their|the|these|those)\s+(?:[a-z]+\s+){0,2}([a-z]+)(?:\s+(?:in|at|from|of)\s+(?:[a-z]+\s+){0,2}[a-z]+)?\s+(is|isn't|is\s+not|was|wasn't|was\s+not|has|hasn't|has\s+not|does|doesn't|does\s+not|lives|works|speaks|studies|comes|wants|likes|plays|goes|teaches|knows|writes|reads|helps|loves|wins|stays|are|aren't|are\s+not|were|weren't|were\s+not|have|haven't|have\s+not|do|don't|do\s+not)\b/i;

const PLURAL_VERBS = new Set(["are", "aren't", "are not", "were", "weren't", "were not", "have", "haven't", "have not", "do", "don't", "do not"]);
const IRREG_PLURALS = new Set(["children", "people", "men", "women", "teeth", "feet"]);

const VERY_LITTLE_UNCOUNT_RE =
  /\bvery\s+little\s+(?:free\s+|spare\s+|good\s+|extra\s+|hot\s+|cold\s+|fresh\s+)?(?:time|money|water|rice|coffee|milk|tea|fruit|sugar|bread|information|advice|homework|traffic|room|work|food|butter|snow|sleep|experience|energy|patience|salt|oil|jam|soup|honey|juice|help|luck|space|rain)\b/i;
const VERY_A_LITTLE_TRAP_RE = /\bvery\s+a\s+(?:little|few)\b/i;
const VERY_LITTLE_PLURAL_TRAP_RE =
  /\bvery\s+little\s+(?:friends|books|students|apples|houses|pens|years|months|days|times|cars|rooms|papers|glasses|people|teachers|brothers|sisters|chairs|eggs|questions)\b/i;
const DOUBLE_NEG_VERY_LITTLE_RE =
  /\b(?:don't|doesn't|didn't|do\s+not|does\s+not|did\s+not|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't|can't|cannot|won't|wouldn't|not)\b[^.!?]{0,30}\bvery\s+little\b/i;

const VERB_A_LOT_ADVERB_RE =
  /\b(?:studies|study|studied|works|work|worked|reads|read|writes|write|wrote|travels|travel|traveled|exercises|exercise|exercised|helps|help|helped|learns|learn|learned|learnt|practices|practice|practiced|sleeps|sleep|slept|talks|talk|talked|walks|walk|walked|runs|run|ran|eats|eat|ate|trains|train|trained|plays|play|played|enjoys|enjoy|enjoyed|likes|like|liked|loves|love|loved|thinks|think|thought|cries|cry|cried|smiles|smile|smiled|laughs|laugh|laughed|tries|try|tried|improves|improve|improved|changed|changes|change|missed|misses|miss|knows|know|knew)\b(?:\s+(?:me|him|her|us|them|it|english|math|french|football|music|his\s+family|her\s+family))?\s+a\s+lot\b/i;
const A_LOT_OF_TRAP_RE = /\ba\s+lot\s+of\b/i;
const A_LOT_BEFORE_NOUN_TRAP_RE =
  /\ba\s+lot\s+(?:tourists|books|water|money|time|friends|people|students|coffee|tea|milk|rice|fruit|food|work|homework|information|advice|apples|cars|houses|problems|things|questions)\b/i;

const MANY_TIMES_RE = /\bmany\s+times\b/i;
const MUCH_TIME_NEG_Q_RE =
  /\b(?:don't|doesn't|didn't|do\s+not|does\s+not|did\s+not|isn't|is\s+not|wasn't|was\s+not|haven't|hasn't|hadn't|never|hardly|not|how)\b[^.!?]{0,28}\bmuch\s+time\b/i;
const MUCH_TIME_ANY_RE = /\bmuch\s+time\b/i;
const TIMES_SWAP_TRAP_RE = /\b(?:much\s+times|many\s+time)\b/i;

function isPluralNoun(word: string): boolean {
  const clean = word.toLowerCase();
  return IRREG_PLURALS.has(clean) || (clean.length >= 3 && clean.endsWith("s") && !/(?:ss|us|is)$/.test(clean));
}

function makeCheck(id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa };
}

/** بررسی ساختاری بازیابی مبحث صفت‌های شمارش — کمیت‌ها (`grade-11:g11-1-2`) */
export function checkQuantifiersRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  let checks: RetrievalCheckItem[];

  if (field.targetTense === "g11-1-2-one-of") {
    const match = lower.match(ONE_OF_PATTERN_RE);
    const noun = match?.[1] ?? "";
    const verb = (match?.[2] ?? "").replace(/\s+/g, " ");
    const hasPluralNoun = Boolean(match && isPluralNoun(noun));
    const hasPluralVerbTrap = Boolean(match && PLURAL_VERBS.has(verb));
    const hasSingularVerb = Boolean(match && !hasPluralVerbTrap);
    checks = [
      makeCheck("g11-1-2-one-of-noun", "ساختار one of + اسم جمع قابل‌شمارش", hasPluralNoun,
        "ساختار one of به‌درستی پیش از اسم جمع قابل‌شمارش به کار رفته است.",
        "بعد از one of حتماً اسم جمع قابل‌شمارش بیاورید؛ مثلاً One of my best students has many books."),
      makeCheck("g11-1-2-one-of-verb", "تطابق فعل مفرد (has / is / was / verb-s) و نبود فعل جمع یا اسم مفرد",
        hasSingularVerb && (!match || isPluralNoun(noun)),
        "فعل جمله به‌درستی مفرد انتخاب شده و اسم پس از one of جمع است.",
        hasPluralVerbTrap
          ? "با وجود اسم جمع پس از one of، فاعل اصلی «یکی» است؛ پس فعل باید مفرد باشد (has / is ✓، نه have / are ✗)."
          : "دقت کنید پس از one of اسم باید جمع و فعل باید مفرد باشد (One of my best students has... ✓)."),
      makeCheck("g11-1-2-one-of-complete", "ساختار کامل جملهٔ انگلیسی (حداقل ۵ واژه)", words.length >= 5,
        "جملهٔ کامل و شفافی با ساختار کنکوری one of نوشته شده است.",
        "جملهٔ کامل‌تری (حداقل ۵ واژه) با فاعل one of و فعل مفرد بنویسید."),
    ];
  } else if (field.targetTense === "g11-1-2-very-little") {
    const hasVeryALittle = VERY_A_LITTLE_TRAP_RE.test(lower);
    const hasPluralTrap = VERY_LITTLE_PLURAL_TRAP_RE.test(lower);
    const hasDoubleNeg = DOUBLE_NEG_VERY_LITTLE_RE.test(lower);
    checks = [
      makeCheck("g11-1-2-very-little-core", "کاربرد very little پیش از اسم غیرقابل‌شمارش", VERY_LITTLE_UNCOUNT_RE.test(lower),
        "ترکیب very little به‌درستی پیش از اسم غیرقابل‌شمارش به کار رفته است.",
        "پیشنهاد: جمله‌ای با very little + اسم غیرقابل‌شمارش بنویسید؛ مثلاً Gary has very little time for his family."),
      makeCheck("g11-1-2-very-little-clean", "نبود very a little، اسم جمع قابل‌شمارش یا نفی مضاعف (not)",
        !hasVeryALittle && !hasPluralTrap && !hasDoubleNeg,
        "هیچ تلهٔ very a little، اسم قابل‌شمارش یا نفی مضاعف دیده نشد.",
        hasVeryALittle ? "بعد از very حرف a نمی‌آید (very little / very few ✓، نه very a little ✗)."
          : hasPluralTrap ? "برای اسم جمع قابل‌شمارش از very few استفاده می‌شود نه very little."
            : "واژهٔ little به تنهایی جمله را منفی می‌کند؛ پس دیگر don't / isn't / not نمی‌آوریم."),
      makeCheck("g11-1-2-very-little-complete", "ساختار کامل جملهٔ انگلیسی (حداقل ۴ واژه)", words.length >= 4,
        "جملهٔ کامل و خوانایی با مفهوم منفی very little نوشته شده است.",
        "جملهٔ کامل‌تری (حداقل ۴ واژه) بنویسید."),
    ];
  } else if (field.targetTense === "g11-1-2-a-lot-adverb") {
    const hasALotOfTrap = A_LOT_OF_TRAP_RE.test(lower);
    const hasNounAfterTrap = A_LOT_BEFORE_NOUN_TRAP_RE.test(lower);
    checks = [
      makeCheck("g11-1-2-a-lot-core", "کاربرد قید a lot بعد از فعل یا مفعول", VERB_A_LOT_ADVERB_RE.test(lower),
        "قید a lot به‌درستی بعد از فعل به کار رفته است.",
        "پیشنهاد: از a lot در نقش قید بعد از فعل استفاده کنید؛ مثلاً She studies a lot every evening."),
      makeCheck("g11-1-2-a-lot-clean", "نبود a lot of یا اسم بلافاصله پس از a lot", !hasALotOfTrap && !hasNounAfterTrap,
        "حرف اضافهٔ of یا اسم اضافی بعد از قید a lot وجود ندارد.",
        hasALotOfTrap ? "بدون اسم از a lot of استفاده نمی‌کنیم؛ در نقش قید فقط a lot بیاورید (She studies a lot. ✓)."
          : "قید a lot هرگز قبل از اسم نمی‌آید؛ قبل از اسم باید a lot of گذاشت."),
      makeCheck("g11-1-2-a-lot-complete", "ساختار کامل جملهٔ انگلیسی (حداقل ۳ واژه)", words.length >= 3,
        "جملهٔ کامل و درستی با قید a lot نوشته شده است.",
        "جملهٔ کامل‌تری (حداقل ۳ واژه) با فاعل، فعل و a lot بنویسید."),
    ];
  } else {
    const hasManyTimes = MANY_TIMES_RE.test(lower);
    const hasMuchTimeValid = MUCH_TIME_NEG_Q_RE.test(lower);
    const hasSwapTrap = TIMES_SWAP_TRAP_RE.test(lower);
    const hasPositiveMuchTrap = MUCH_TIME_ANY_RE.test(lower) && !hasMuchTimeValid;
    checks = [
      makeCheck("g11-1-2-times-countable", "کاربرد many times در معنای قابل‌شمارش «دفعه/بار»", hasManyTimes && !hasSwapTrap,
        "عبارت many times به‌درستی برای معنای قابل‌شمارش «دفعه» به کار رفته است.",
        "در بخشی از پاسخ از many times (به معنی «بارها/دفعات زیاد») استفاده کنید و از much times / many time پرهیز کنید."),
      makeCheck("g11-1-2-time-uncountable", "کاربرد much time در معنای غیرقابل‌شمارش «وقت» در بافت منفی/سؤالی",
        hasMuchTimeValid && !hasSwapTrap,
        "عبارت much time به‌درستی در بافت منفی یا سؤالی برای «وقت» به کار رفته است.",
        hasPositiveMuchTrap ? "طبق نکتهٔ کتاب، much time را در جملهٔ منفی یا سؤالی به کار ببرید (don't have much time / How much time ✓)."
          : "در بخش دوم از much time در جملهٔ منفی یا سؤالی (مثلاً I don't have much time) استفاده کنید."),
      makeCheck("g11-1-2-times-complete", "جملهٔ مقایسه‌ای کامل (حداقل ۶ واژه)", words.length >= 6,
        "تقابل معنای دوگانهٔ times (دفعه) و time (وقت) در بافت کامل بیان شده است.",
        "جملهٔ مقایسه‌ای کامل‌تری (حداقل ۶ واژه) شامل هر دو عبارت many times و much time بنویسید."),
    ];
  }

  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
