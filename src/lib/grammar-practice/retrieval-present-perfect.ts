/**
 * بررسی‌کنندهٔ ساختاری آفلاین برای تمرین بازیابی ۳بخشی مبحث حال کامل (`grade-11:g11-2-1`):
 * ۱) جملهٔ مرکب با `Present Perfect + since + Simple Past clause`،
 * ۲) تقابل `Simple Past` با قید دقیق گذشته در برابر `Present Perfect` با `for / so far / recently`،
 * ۳) جملهٔ منفی حال کامل با حفظ الزامی `for + مدت‌زمان` یا `yet` در پایان جمله.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const PP_IRREG =
  "been|gone|seen|written|done|had|read|bought|driven|broken|eaten|known|made|taken|met|found|lost|built|taught|slept|kept|left|spoken|chosen|forgotten|given|sent|spent|told|won|come|become|begun|run|drunk|sung|swum|shown|grown|drawn|worn|paid|heard|felt|held|sold|understood|brought|thought|caught|fought|put|cut|set|hurt|cost";
const PP_TOKEN = `(?:[a-z]{2,}ed|${PP_IRREG})`;
const V2_OR_BASE_TRAP =
  "went|saw|wrote|did|ate|broke|drove|took|began|spoke|chose|forgot|gave|knew|came|ran|drank|sang|swam|grew|drew|wore|finish|work|live|visit|clean|watch|study|play|write|eat|drive|break|see|go|buy|do|take";
const PAST_CLAUSE_VERB =
  "(?:[a-z]{2,}ed|was|were|got|came|left|met|bought|went|saw|wrote|did|had|made|took|found|lost|knew|told|spent|built|taught|became|began|ran|ate|drove|broke|gave|spoke|felt|heard|read|put|sat|stood|won|sent|kept|slept|paid)";

const PERFECT_AUX_PP_RE = new RegExp(`\\b(?:have|has|'ve|'s)\\s+(?:(?:not|never|always|just|already|ever)\\s+)?${PP_TOKEN}\\b`, "i");
const NEG_PERFECT_PP_RE = new RegExp(`\\b(?:haven't|hasn't|have\\s+not|has\\s+not)\\s+(?:(?:ever|yet)\\s+)?${PP_TOKEN}\\b`, "i");
const V2_AFTER_AUX_RE = new RegExp(`\\b(?:have|has|haven't|hasn't|'ve|'s)(?:\\s+(?:not|never|always|just|already|ever))?\\s+(?:${V2_OR_BASE_TRAP})\\b`, "i");
const SUBJ_AUX_MISMATCH_RE =
  /\b(?:(?:i|you|we|they|people|children|students|friends|my\s+parents|my\s+friends)\s+(?:has|hasn't)|(?:he|she|it|my\s+brother|my\s+sister|my\s+father|my\s+mother|ali|reza|jack|sarah)\s+(?:have|haven't))\b/i;

const PAST_EXACT_ADVERB_RE =
  /\b(?:yesterday|last\s+(?:night|week|month|year|summer|winter|friday|monday|sunday|evening|morning)|(?:\d+|two|three|four|five|six|seven|eight|nine|ten|a\s+few|many|several)\s+(?:days?|weeks?|months?|years?|hours?|minutes?)\s+ago|in\s+(?:13\d{2}|140[0-4]|19\d{2}|20(?:0\d|1\d|2[0-5])))\b/i;
const SIMPLE_PAST_CLAUSE_RE = new RegExp(`\\b(?:i|you|he|she|it|we|they|[a-z]{2,})\\s+${PAST_CLAUSE_VERB}\\b`, "i");
const SINCE_PERFECT_TRAP_RE = /\b(?:have|has|haven't|hasn't|'ve|'s)\b/i;

const DURATION_CORE =
  "(?:a\\s+long\\s+time|ages|(?:a\\s+few|several|many|some|a|an|one|two|three|four|five|six|seven|eight|nine|ten|\\d+)\\s+(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?))";
const FOR_DURATION_RE = new RegExp(`\\bfor\\s+${DURATION_CORE}\\b`, "i");
const BARE_DURATION_RE = new RegExp(`\\b${DURATION_CORE}\\b`, "i");
const SINCE_DURATION_TRAP_RE = new RegExp(`\\bsince\\s+${DURATION_CORE}\\b`, "i");
const PERFECT_CUE_RE = new RegExp(
  `\\b(?:for\\s+${DURATION_CORE}|so\\s+far|up\\s+to\\s+now|till\\s+now|until\\s+now|recently|lately|in\\s+the\\s+last|during\\s+the\\s+last|already|yet|twice|several\\s+times|many\\s+times|ever|always|never|since)\\b`,
  "i",
);
const YET_END_RE = /\byet\s*[.!?]?$/i;
const ALREADY_END_RE = /\balready\s*[.!?]?$/i;

function makeCheck(id: string, labelFa: string, passed: boolean, passFa: string, failFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : failFa };
}

function hasValidPerfect(chunk: string): boolean {
  return (PERFECT_AUX_PP_RE.test(chunk) || NEG_PERFECT_PP_RE.test(chunk)) && !V2_AFTER_AUX_RE.test(chunk) && !SUBJ_AUX_MISMATCH_RE.test(chunk);
}

/** بررسی ساختاری بازیابی مبحث حال کامل (`grade-11:g11-2-1`) */
export function checkPresentPerfectRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const text = lower.replace(/[’‘]/g, "'");
  const words = sentence.split(/\s+/).filter(Boolean);
  const hasV2Trap = V2_AFTER_AUX_RE.test(text);
  const hasSubjTrap = SUBJ_AUX_MISMATCH_RE.test(text);
  let checks: RetrievalCheckItem[];

  if (field.targetTense === "g11-2-1-since-clause") {
    const sinceIdx = text.search(/\bsince\b/i);
    const mainPart = sinceIdx >= 0 ? text.slice(0, sinceIdx) : text;
    const sincePart = sinceIdx >= 0 ? text.slice(sinceIdx + 5).trim() : "";
    const hasSinceDurationTrap = SINCE_DURATION_TRAP_RE.test(text);
    const hasSincePerfectTrap = sinceIdx >= 0 && SINCE_PERFECT_TRAP_RE.test(sincePart);
    const validSinceClause = sinceIdx >= 0 && !hasSinceDurationTrap && !hasSincePerfectTrap && SIMPLE_PAST_CLAUSE_RE.test(sincePart);
    const mainPastClash = PAST_EXACT_ADVERB_RE.test(mainPart);

    checks = [
      makeCheck("g11-2-1-main-perfect", "بند اصلی در زمان حال کامل (have/has + P.P.) با مطابقت درست فاعل", hasValidPerfect(mainPart),
        "بند اصلی پیش از since به‌درستی با have/has + شکل سوم (P.P.) ساخته شده است.",
        hasV2Trap ? "بعد از have/has باید شکل سوم فعل (P.P.) بیاید نه شکل دوم یا ساده (has gone / has lived ✓)."
          : hasSubjTrap ? "مطابقت فاعل با have/has را اصلاح کنید (he/she/it → has؛ I/we/they/people → have)."
            : "پیش از since یک بند حال کامل بیاورید؛ مثلاً She has lived in Tabriz..."),
      makeCheck("g11-2-1-since-past-clause", "بند پیرو پس از since در زمان گذشتهٔ ساده (Simple Past)", validSinceClause,
        "پس از since بند پیرو با فعل گذشتهٔ ساده آمده و از تلهٔ حال کامل یا طول مدت پرهیز شده است.",
        hasSincePerfectTrap ? "بعد از since هرگز از حال کامل استفاده نکنید؛ زمان جملهٔ پس از since باید گذشتهٔ ساده باشد (since she moved ✓)."
          : hasSinceDurationTrap ? "پیش از مدت‌زمان (مثل five years) باید for بیاید نه since؛ پس از since بند گذشتهٔ ساده بیاورید."
            : "پس از since یک جملهٔ کامل با فعل گذشتهٔ ساده بیاورید؛ مثلاً since she moved here / since she got up."),
      makeCheck("g11-2-1-no-past-adverb-clash", "نبود قید دقیق گذشته در بند اصلی و کامل بودن جمله (حداقل ۷ واژه)",
        !mainPastClash && words.length >= 7,
        "بند اصلی عاری از قید دقیق گذشته است و ساختار جمله کامل است.",
        mainPastClash ? "قید زمان دقیق گذشته (yesterday / last week / ago) در بند حال کامل مجاز نیست."
          : "جملهٔ مرکب کامل‌تری (حداقل ۷ واژه) شامل بند حال کامل + since + بند گذشتهٔ ساده بنویسید."),
    ];
  } else if (field.targetTense === "g11-2-1-past-vs-perfect") {
    const clauses = text.split(/[.!?;]+|\b(?:and|but|while|however)\b|\bso\s+(?!far\b)/i).map((c) => c.trim()).filter(Boolean);
    const hasPastPerfectClash = clauses.some((c) => PAST_EXACT_ADVERB_RE.test(c) && (PERFECT_AUX_PP_RE.test(c) || NEG_PERFECT_PP_RE.test(c)));
    const hasCleanPastClause = clauses.some((c) => PAST_EXACT_ADVERB_RE.test(c) && SIMPLE_PAST_CLAUSE_RE.test(c) && !PERFECT_AUX_PP_RE.test(c) && !NEG_PERFECT_PP_RE.test(c));
    const hasCleanPerfectClause = clauses.some((c) => hasValidPerfect(c) && PERFECT_CUE_RE.test(c) && !PAST_EXACT_ADVERB_RE.test(c));

    checks = [
      makeCheck("g11-2-1-simple-past-anchor", "بخش گذشتهٔ ساده همراه با قید دقیق گذشته (بدون ترکیب با have/has)",
        hasCleanPastClause && !hasPastPerfectClash,
        "قید زمان دقیق گذشته به‌درستی فقط در کنار فعل گذشتهٔ ساده به کار رفته است.",
        hasPastPerfectClash ? "قیدهای دقیق گذشته (ago / yesterday / last week) با حال کامل جمع نمی‌شوند؛ آن بخش را با گذشتهٔ ساده بنویسید (I bought... two weeks ago)."
          : "یک بخش گذشتهٔ ساده همراه با قید دقیق گذشته بیاورید؛ مثلاً I bought this book two weeks ago."),
      makeCheck("g11-2-1-perfect-duration-cue", "بخش حال کامل (have/has + P.P.) همراه با نشانهٔ تداوم/تجربه (for / so far / recently)",
        hasCleanPerfectClause && !hasV2Trap && !hasSubjTrap,
        "بخش حال کامل با نشانهٔ معتبر زمانی و شکل سوم درست فعل تنظیم شده است.",
        hasV2Trap ? "در بخش حال کامل بعد از have/has حتماً شکل سوم فعل (P.P.) بیاورید (have had / have seen ✓)."
          : hasSubjTrap ? "فعل کمکی have/has را با فاعل هماهنگ کنید."
            : "در بخش دوم، حال کامل (have/has + P.P.) را همراه با for / so far / recently بیاورید؛ مثلاً I have had it for two weeks."),
      makeCheck("g11-2-1-two-clauses-complete", "کامل بودن جملهٔ تقابلی (حداقل ۸ واژه) بدون خطای ساختاری",
        words.length >= 8 && !hasV2Trap && !hasSubjTrap,
        "تقابل گذشتهٔ ساده و حال کامل در یک جمله/جفت‌جملهٔ کامل روشن شده است.",
        "جملهٔ تقابلی کامل‌تری (حداقل ۸ واژه) شامل هر دو بخش گذشتهٔ ساده و حال کامل بنویسید."),
    ];
  } else {
    const validNegPerfect = NEG_PERFECT_PP_RE.test(text) && !hasV2Trap && !hasSubjTrap;
    const hasForDuration = FOR_DURATION_RE.test(text);
    const hasYetEnd = YET_END_RE.test(text);
    const hasSinceDurTrap = SINCE_DURATION_TRAP_RE.test(text);
    const hasAlreadyEndTrap = ALREADY_END_RE.test(text);
    const hasMissingForTrap = !hasForDuration && !hasSinceDurTrap && BARE_DURATION_RE.test(text);
    const validForOrYet = (hasForDuration || hasYetEnd) && !hasSinceDurTrap && !hasAlreadyEndTrap;
    const hasPastAdverb = PAST_EXACT_ADVERB_RE.test(text);

    checks = [
      makeCheck("g11-2-1-negative-perfect", "ساختار منفی حال کامل (haven't / hasn't + P.P.) بدون خطای V2 یا فاعل", validNegPerfect,
        "ساختار منفی حال کامل با مطابقت درست فاعل و شکل سوم فعل ساخته شده است.",
        hasV2Trap ? "بعد از haven't / hasn't شکل سوم فعل (P.P.) لازم است نه شکل ساده یا گذشته (haven't seen / hasn't finished ✓)."
          : hasSubjTrap ? "فعل کمکی منفی را با فاعل هماهنگ کنید (he/she/it → hasn't؛ I/we/they → haven't)."
            : "از ساختار منفی حال کامل (haven't / hasn't + P.P.) استفاده کنید؛ مثلاً They haven't visited..."),
      makeCheck("g11-2-1-for-or-yet-kept", "حفظ الزامی for + مدت‌زمان یا yet در پایان جملهٔ منفی", validForOrYet,
        "قید مدت‌زمان با for (یا yet در پایان جملهٔ منفی) به‌درستی حفظ شده است.",
        hasAlreadyEndTrap ? "در پایان جملهٔ منفی به‌جای already باید از yet استفاده کنید (haven't finished yet ✓)."
          : hasSinceDurTrap ? "پیش از مدت‌زمان (مثل five years) باید for بیاید نه since."
            : hasMissingForTrap ? "در جملهٔ منفی حال کامل، حذف حرف اضافهٔ for مجاز نیست؛ حتماً for را پیش از مدت‌زمان بنویسید (for three months ✓)."
              : "در جملهٔ منفی حال کامل، for + مدت‌زمان (مثل for three months) یا yet در پایان جمله بیاورید."),
      makeCheck("g11-2-1-no-past-adverb", "نبود قید دقیق گذشته و کامل بودن جمله (حداقل ۶ واژه)", !hasPastAdverb && words.length >= 6,
        "جملهٔ منفی کامل است و با قید زمان گذشتهٔ دقیق تداخل ندارد.",
        hasPastAdverb ? "قید زمان دقیق گذشته (yesterday / ago / last week) با حال کامل منفی نمی‌آید."
          : "جملهٔ منفی کامل‌تری (حداقل ۶ واژه) بنویسید."),
    ];
  }

  return { fieldId: field.id, sentence, isReady: checks.every((c) => c.passed), checks, disclaimerFa };
}
