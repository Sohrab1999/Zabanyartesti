/**
 * تحلیل‌گر قاعده‌محور خالص برای مبحث [story-g-1] — زمان‌های روایت داستان
 * (Past Simple, Past Continuous & Past Perfect).
 * بدون وابستگی به React، DOM یا حافظهٔ مرورگر.
 */

const PAST_SIMPLE_VERBS =
  /\b(?:found|arrived|opened|looked|saw|came|went|met|heard|felt|lost|left|took|gave|got|made|ran|spoke|wrote|ate|drank|read|bought|said|told|asked|called|knocked|dropped|fell|broke|started|began|stopped|continued|reached|noticed|realized|knew|wanted|believed|decided|smiled|entered|stepped|turned|picked|walked|closed|shut|rang|woke|slept|sat|stood|caught|held|kept|paid|put|sent|spent|thought|understood|built|brought|chose|drove|flew|forgot|grew|won|finished|visited|lived|played|worked|stayed|waited|watched|listened|helped|moved|passed|tried|returned|jumped|shouted|answered|explained|remembered)\b/i;

const V2_WRONG_AFTER_HAD =
  /\bhad\s+(?:(?:already|just|never|ever|also)\s+)?(?:went|saw|wrote|ate|drank|spoke|took|gave|began|broke|chose|drove|fell|flew|forgot|grew|knew|ran|rang|stole|swam|woke|did)\b/i;

const STATIVE_IN_PAST_CONT =
  /\b(?:was|were)\s+(?:not\s+|n't\s+)?(?:knowing|realizing|believing|wanting|liking|loving|hating|understanding|remembering|forgetting|owning|needing|seeming|preferring)\b/i;

const WHILE_SIMPLE_PAST_PAIR =
  /\bwhile\s+(?:i|you|he|she|it|we|they|the\s+\w+|a\s+\w+|an\s+\w+|\w+)\s+(?:walked|ran|slept|worked|studied|played|cooked|drove|read|wrote|ate|watched|waited|talked|sat|stood|lived|rained|snowed)\b[^,.!?]*,\s*(?:i|you|he|she|it|we|they|the\s+\w+|a\s+\w+|an\s+\w+|\w+)\s+(?:found|saw|heard|met|dropped|fell|broke|called|arrived|opened|lost|noticed|realized|rang|started|stopped|came|got)\b/i;

const FLASHBACK_CUE_RE = /\b(?:already|before|after|by\s+the\s+time|earlier|previously|because)\b/i;
const MISSING_HAD_WITH_ALREADY =
  /\b(?:when|by\s+the\s+time)\b[^.!?]{2,45}\b(?:already\s+(?:left|gone|finished|started|closed|arrived|eaten|read|sold|fallen|broken|taken|lost|escaped|stopped)|(?:was|were)\s+already\s+(?:leaving|going|finishing|starting|closing))\b/i;

const PAST_CONT_RE = /\b(?:was|were)(?:\s+not|n't)?\s+[a-z]{2,}ing\b/i;
const WHILE_OR_WHEN_RE = /\b(?:while|when|as)\b/i;

const HAD_PP_RE =
  /\b(?:had(?:\s+not|n't)?|(?:\w+)'d)\s+(?:(?:already|just|never|ever|still|soon|also|long)\s+)?(?:been|become|begun|broken|brought|built|bought|caught|chosen|come|done|drunk|driven|eaten|fallen|felt|found|flown|forgotten|got|gotten|given|gone|grown|had|heard|kept|known|left|lost|made|met|paid|put|read|run|said|seen|sent|spoken|spent|taken|told|thought|understood|written|arrived|opened|closed|finished|started|stopped|rested|walked|lived|worked|played|studied|cooked|cleaned|helped|called|visited|reached|returned|dropped|locked|unlocked|packed|missed|escaped|ended|changed|decided|noticed|waited|prepared|ordered|borrowed|saved|hidden|stolen|woken)\b/i;

const HAD_REGULAR_ED_RE =
  /\b(?:had(?:\s+not|n't)?|(?:\w+)'d)\s+(?:(?:already|just|never|ever|also)\s+)?[a-z]{3,}ed\b/i;

export interface StoryBackgroundAnalysis {
  hasPastContinuous: boolean;
  hasPastSimpleEvent: boolean;
  hasTimeLink: boolean;
  hasNoErrors: boolean;
}

export interface StoryFlashbackAnalysis {
  hasPastPerfect: boolean;
  hasPastSimpleAnchor: boolean;
  hasTimeCue: boolean;
  hasNoErrors: boolean;
}

export function detectStoryV2AfterHadError(text: string): boolean {
  return V2_WRONG_AFTER_HAD.test(text);
}

export function detectStoryStativeContinuousError(text: string): boolean {
  return STATIVE_IN_PAST_CONT.test(text);
}

export function detectStoryWhileSimplePastError(text: string): boolean {
  return WHILE_SIMPLE_PAST_PAIR.test(text) && !PAST_CONT_RE.test(text);
}

export function detectStoryMissingFlashbackError(text: string): boolean {
  return (
    MISSING_HAD_WITH_ALREADY.test(text) &&
    !HAD_PP_RE.test(text) &&
    !HAD_REGULAR_ED_RE.test(text)
  );
}

export function hasStoryPastPerfect(text: string): boolean {
  return (HAD_PP_RE.test(text) || HAD_REGULAR_ED_RE.test(text)) && !detectStoryV2AfterHadError(text);
}

export function hasStoryAnyNarrativeError(text: string): boolean {
  return (
    detectStoryV2AfterHadError(text) ||
    detectStoryStativeContinuousError(text) ||
    detectStoryWhileSimplePastError(text) ||
    detectStoryMissingFlashbackError(text)
  );
}

/** تحلیل جملهٔ ترکیبی پس‌زمینه (Past Continuous) و رویداد ناگهانی (Past Simple) */
export function analyzeStoryBackgroundSentence(text: string): StoryBackgroundAnalysis {
  const clean = text.trim();
  const hasPastContinuous = PAST_CONT_RE.test(clean) && !detectStoryStativeContinuousError(clean);
  const withoutCont = clean.replace(PAST_CONT_RE, " ");
  const hasPastSimpleEvent = PAST_SIMPLE_VERBS.test(withoutCont);
  const hasTimeLink = WHILE_OR_WHEN_RE.test(clean);
  const hasNoErrors = !hasStoryAnyNarrativeError(clean);
  return { hasPastContinuous, hasPastSimpleEvent, hasTimeLink, hasNoErrors };
}

/** تحلیل جملهٔ فلاش‌بک (Past Perfect) در پیوند با رویداد اصلی داستان (Past Simple) */
export function analyzeStoryFlashbackSentence(text: string): StoryFlashbackAnalysis {
  const clean = text.trim();
  const hasPastPerfect = hasStoryPastPerfect(clean);
  const withoutPerfect = clean.replace(HAD_PP_RE, " ").replace(HAD_REGULAR_ED_RE, " ");
  const hasPastSimpleAnchor = PAST_SIMPLE_VERBS.test(withoutPerfect);
  const hasTimeCue = WHILE_OR_WHEN_RE.test(clean) || FLASHBACK_CUE_RE.test(clean);
  const hasNoErrors = !hasStoryAnyNarrativeError(clean);
  return { hasPastPerfect, hasPastSimpleAnchor, hasTimeCue, hasNoErrors };
}
