/**
 * تحلیل‌گر قاعده‌محور خالص برای مبحث [story-g-3] — جمله‌واره‌های موصولی و ربط‌دهنده‌های داستان
 * (Relative Clauses & Story Connectors).
 * بدون وابستگی به React، DOM یا حافظهٔ مرورگر.
 */

const REL_PRONOUN_RE = /\b(?:who|which|that|where)\b/i;

const PERSON_WITH_WHICH_RE =
  /\b(?:the\s+|a\s+|an\s+)?(?:shopkeeper|stranger|man|woman|boy|girl|friend|friends|traveler|teacher|doctor|detective|farmer|king|queen|guard|driver|child|children|person|people|neighbor|baker|old\s+man|old\s+woman|young\s+man|young\s+woman)\s+which\b/i;

const THING_WITH_WHO_RE =
  /\b(?:the\s+|a\s+|an\s+)?(?:coat|key|ticket|bag|hat|box|book|door|house|shop|cafe|café|park|station|river|letter|map|ring|watch|phone|lamp|painting|table|chair|umbrella|road|bridge|village|city|room|car|boat|tree)\s+who\b/i;

const RESUMPTIVE_PERSON_RE =
  /\b(?:who|that)\s+(?:he|she|they)\s+(?:sold|bought|found|opened|closed|saw|met|helped|called|made|took|gave|lost|smiled|lived|worked|ran|went|came|asked|told|said|stood|sat|entered|stepped)\b/i;

const RESUMPTIVE_THING_RE =
  /\b(?:which|that)\s+(?:i|you|he|she|it|we|they|the\s+\w+|ali|sara|mina)\s+(?:bought|found|sold|lost|opened|closed|saw|held|read|wrote|took|gave|made|kept|dropped|carried|showed|hid|left|wore|liked|loved|used)\s+(?:it|them)\b/i;

const PLACE_WHERE_PLUS_VERB_RE =
  /\b(?:the\s+|a\s+|an\s+)?(?:old\s+|small\s+|big\s+|quiet\s+|new\s+)?(?:house|shop|park|cafe|café|station|village|city|building|room|school|store|library|bridge|hotel|office|market|garden|forest)\s+where\s+(?:stood|opened|closed|had|was|were|is|are|fell|burned|grew|became|looked|seemed|remained)\b/i;

const STORY_CONNECTOR_START_RE =
  /^\s*(?:first|second|then|next|after\s+that|suddenly|meanwhile|finally|in\s+the\s+end|at\s+last|later|soon)\b/i;

const STORY_CONNECTOR_COMMA_RE =
  /^\s*(?:first|second|then|next|after\s+that|suddenly|meanwhile|finally|in\s+the\s+end|at\s+last|later|soon)\s*,/i;

const SENTENCE_VERB_RE =
  /\b(?:is|are|was|were|had|has|have|sold|bought|found|opened|closed|stepped|entered|smiled|met|lived|worked|stood|went|came|saw|heard|ran|walked|left|lost|knocked|started|stopped|began|ended|turned|picked|showed|gave|took|made|said|told|asked|called|answered|arrived|reached|noticed|realized|knew|wanted|watched|waited|helped)\b/i;

export interface StoryRelativeClauseAnalysis {
  hasRelativePronoun: boolean;
  hasVerbClause: boolean;
  hasNoErrors: boolean;
}

export interface StoryConnectorAnalysis {
  hasConnector: boolean;
  hasCommaAfterConnector: boolean;
  hasVerbClause: boolean;
  hasNoErrors: boolean;
}

export function detectStoryWhoWhichSwapError(text: string): boolean {
  return PERSON_WITH_WHICH_RE.test(text) || THING_WITH_WHO_RE.test(text);
}

export function detectStoryResumptivePronounError(text: string): boolean {
  return RESUMPTIVE_PERSON_RE.test(text) || RESUMPTIVE_THING_RE.test(text);
}

export function detectStoryWhereForPlaceSubjectError(text: string): boolean {
  return PLACE_WHERE_PLUS_VERB_RE.test(text);
}

export function hasStoryRelativeOrConnectorError(text: string): boolean {
  return (
    detectStoryWhoWhichSwapError(text) ||
    detectStoryResumptivePronounError(text) ||
    detectStoryWhereForPlaceSubjectError(text)
  );
}

/** تحلیل جملهٔ دارای ضمیر موصولی (who / which / that / where) بدون ضمیر تکراری */
export function analyzeStoryRelativeClause(text: string): StoryRelativeClauseAnalysis {
  const clean = text.trim();
  const hasRelativePronoun = REL_PRONOUN_RE.test(clean);
  const hasVerbClause = SENTENCE_VERB_RE.test(clean) && clean.split(/\s+/).length >= 5;
  const hasNoErrors = !hasStoryRelativeOrConnectorError(clean);
  return { hasRelativePronoun, hasVerbClause, hasNoErrors };
}

/** تحلیل جملهٔ دارای ربط‌دهندهٔ داستانی (First / Then / Suddenly / Finally و کامای پس از آن) */
export function analyzeStoryConnectorSentence(text: string): StoryConnectorAnalysis {
  const clean = text.trim();
  const hasConnector = STORY_CONNECTOR_START_RE.test(clean);
  const hasCommaAfterConnector = STORY_CONNECTOR_COMMA_RE.test(clean);
  const hasVerbClause = SENTENCE_VERB_RE.test(clean) && clean.split(/\s+/).length >= 4;
  const hasNoErrors = !hasStoryRelativeOrConnectorError(clean);
  return { hasConnector, hasCommaAfterConnector, hasVerbClause, hasNoErrors };
}
