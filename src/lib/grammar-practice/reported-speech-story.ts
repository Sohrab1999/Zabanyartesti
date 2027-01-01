/**
 * تحلیل‌گر قاعده‌محور خالص برای مبحث [story-g-2] — نقل‌قول مستقیم و غیرمستقیم در دیالوگ‌های داستانی
 * (Direct & Indirect / Reported Speech in Stories).
 * بدون وابستگی به React، DOM یا حافظهٔ مرورگر.
 */

const REPORTING_PAST_RE = /\b(?:said|told(?:\s+\w+)?|replied|answered|explained|added|promised)\b/i;
const REPORTING_ASKED_RE = /\b(?:asked|wanted\s+to\s+know|wondered)(?:\s+(?:me|him|her|us|them|ali|sara|mina|the\s+\w+))?\b/i;
const REPORTING_PRESENT_RE = /\b(?:says|tells(?:\s+\w+)?|asks(?:\s+\w+)?)\b/i;

const BACKSHIFT_VERB_RE =
  /\b(?:was|were|would|could|might|had(?:\s+(?:already|just|never))?\s+[a-z]+(?:ed|en|t|n|d|own|ung|un)|lived|worked|played|liked|loved|needed|wanted|knew|saw|went|came|met|left|bought|found|made|took|gave|got|spoke|wrote|read|ate|drank|helped|called|stayed|finished|started|arrived|studied|felt|heard|said|told)\b/i;

const NO_BACKSHIFT_STATEMENT_RE =
  /\b(?:said|told\s+\w+|replied|answered|explained)\s+(?:that\s+)?(?:he|she|they|we|i|ali|sara|mina)\s+(?:am|is|are|will|can|may|do\s+not|does\s+not|don't|doesn't|live|lives|work|works|play|plays|like|likes|want|wants|know|knows|have|has)\b/i;

const PRONOUN_NOT_SHIFTED_RE =
  /\b(?:he|she|ali|sara|mina|the\s+(?:man|boy|girl|woman|stranger|shopkeeper))\s+(?:said|told\s+\w+|replied|answered|explained)\s+(?:that\s+)?(?:i\s+(?:was|am|would|will|could|can|had|lived|live)|(?:he|she|i)\s+(?:was|is)\s+looking\s+for\s+my\b|my\s+(?:hat|book|bag|coat|key|ticket|friend|brother|sister|parents|phone|umbrella))\b/i;

const QUESTION_INVERSION_RE =
  /\b(?:asked|wondered|wanted\s+to\s+know)(?:\s+(?:me|him|her|us|them|ali|sara|mina|the\s+\w+))?\s+(?:where|what|when|why|how|who|which|if|whether)\s+(?:do|does|did|am|is|are|was|were|had|have|has|will|would|can|could)\s+(?:i|you|he|she|it|we|they|the\s+\w+|ali|sara|mina)\b/i;

const INDIRECT_WH_OR_IF_RE =
  /\b(?:where|what|when|why|how|who|which|if|whether)\s+(?:i|you|he|she|it|we|they|the\s+\w+|a\s+\w+|ali|sara|mina)\s+(?:was|were|had|would|could|might|lived|worked|bought|went|came|saw|met|found|left|finished|started|arrived|stayed|liked|wanted|knew|needed|felt|called|made|took|gave|got|spoke|wrote|ate|drank|read|slept|studied|played|opened|closed|is|are|will|can)\b/i;

const PRESENT_REPORT_WRONG_BACKSHIFT_RE =
  /\b(?:he|she|ali|sara|mina)\s+says\s+(?:that\s+)?(?:he|she)\s+(?:was|were|would|could)\b/i;

export interface StoryReportedStatementAnalysis {
  hasPastReportingVerb: boolean;
  hasBackshiftedVerb: boolean;
  hasNoErrors: boolean;
}

export interface StoryReportedQuestionAnalysis {
  hasAskedVerb: boolean;
  hasIndirectClause: boolean;
  hasNoQuestionMark: boolean;
  hasNoErrors: boolean;
}

export function detectStoryNoBackshiftError(text: string): boolean {
  return NO_BACKSHIFT_STATEMENT_RE.test(text) && !PRESENT_REPORT_WRONG_BACKSHIFT_RE.test(text);
}

export function detectStoryPronounNotShiftedError(text: string): boolean {
  return PRONOUN_NOT_SHIFTED_RE.test(text);
}

export function detectStoryQuestionOrderKeptError(text: string): boolean {
  return QUESTION_INVERSION_RE.test(text);
}

export function detectStoryPresentReportingBackshiftError(text: string): boolean {
  return PRESENT_REPORT_WRONG_BACKSHIFT_RE.test(text);
}

export function hasStoryReportedError(text: string): boolean {
  return (
    detectStoryNoBackshiftError(text) ||
    detectStoryPronounNotShiftedError(text) ||
    detectStoryQuestionOrderKeptError(text) ||
    detectStoryPresentReportingBackshiftError(text)
  );
}

/** تحلیل جملهٔ خبریِ گزارش‌شده (تغییر ضمیر + عقب‌بردن زمان، با یا بدون that) */
export function analyzeStoryReportedStatement(text: string): StoryReportedStatementAnalysis {
  const clean = text.trim();
  const hasPastReportingVerb = REPORTING_PAST_RE.test(clean) && !REPORTING_PRESENT_RE.test(clean);
  const afterReporting = clean.replace(/^(?:[\w\s']+?\b(?:said|told\s+\w+|replied|answered|explained|added|promised)\b(?:\s+that)?)/i, " ");
  const hasBackshiftedVerb = BACKSHIFT_VERB_RE.test(afterReporting);
  const hasNoErrors = !hasStoryReportedError(clean);
  return { hasPastReportingVerb, hasBackshiftedVerb, hasNoErrors };
}

/** تحلیل جملهٔ پرسشیِ غیرمستقیم (حذف do/does/did، ترتیب خبری و بدون علامت سؤال) */
export function analyzeStoryReportedQuestion(text: string): StoryReportedQuestionAnalysis {
  const clean = text.trim();
  const hasAskedVerb = REPORTING_ASKED_RE.test(clean);
  const hasIndirectClause = INDIRECT_WH_OR_IF_RE.test(clean) && !detectStoryQuestionOrderKeptError(clean);
  const hasNoQuestionMark = !clean.includes("?");
  const hasNoErrors = !hasStoryReportedError(clean) && hasNoQuestionMark;
  return { hasAskedVerb, hasIndirectClause, hasNoQuestionMark, hasNoErrors };
}
