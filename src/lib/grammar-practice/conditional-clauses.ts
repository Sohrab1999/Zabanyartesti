/**
 * تجزیه‌گر آفلاین دو بند جملات شرطی نوع اول (First Conditional — `g11-3-1`).
 * منبع: `src/data/grade-11/grammar.ts` (صفحهٔ ۹۴، خطوط ۹۷۱–۱۰۶۹ — فرمول پایه و ۶ نکتهٔ کنکوری).
 */

export type ConditionalIfPosition = "start" | "middle" | "none";
export type ForbiddenIfVerbKind = "will" | "going-to" | "would" | "was" | null;
export type IfClauseTenseKind = "present-simple" | "present-continuous" | "present-perfect" | "forbidden" | "past-invalid";
export type MainClausePatternKind = "will" | "modal" | "going-to" | "imperative" | "question" | "would-or-past" | "other";

export interface SplitConditionalResult {
  ifPosition: ConditionalIfPosition;
  ifClause: string;
  mainClause: string;
  hasCommaAfterInitialIf: boolean;
  hasCommaBeforeMiddleIf: boolean;
  endsWithQuestionMark: boolean;
}

const V3_PARTICIPLE_RE = /\b(?:[a-z]{3,}ed|written|done|gone|seen|been|made|taken|given|bought|found|left|read|eaten|drunk|sent|told|heard|built|lost|won|spoken|broken|chosen|driven|fallen|known|paid|put|run|said|sold|slept|spent|taught|thought|understood|worn|met|come|become)\b/i;
const THIRD_PERSON_MISSING_S_RE = /\b(?:he|she|it)\s+(?:come|rain|go|study|work|answer|win|ring|finish|hurry|call|write|stay|pass|learn|miss|invite|read|play|eat|drink|buy|find|see|have|don't|do\s+not)\b/i;
const PAST_ONLY_IF_RE = /\b(?:did|didn't|were|went|had|bought|found|came|saw|ate|took|made|gave|told|knew|left|won|wrote|studied|rained|answered|finished|worked|used|played|stayed|called|missed)\b/i;
const IMPERATIVE_START_RE = /^(?:please\s+)?(?:(?:don't|do\s+not)\s+[a-z]+|(?:tell|call|post|answer|open|close|touch|take|ask|give|send|bring|come|go|stay|stop|wait|help|read|write|check|clean|wash|keep|turn|leave|wear|drink|eat|buy|show|let|try|use|listen|look|watch|be|have|do|make|put|run|sit|stand|remember|forget|visit|invite|study)\b)/i;
const MAIN_QUESTION_START_RE = /^(?:(?:what|where|when|who|how|why)\s+)?(?:will|won't|can|can't|may|should|shouldn't|must|are|is|am)\s+[a-z]+/i;
const MAIN_PAST_TRAP_RE = /\b(?:had\s+gone|were\s+going|was\s+going|went|called|stayed|missed|bought|found|studied|rained)\b/i;
const FALLBACK_NO_COMMA_RE = /^(.+?)\s+((?:i|you|we|they|he|she|it|there)\s+(?:will|'ll|won't|can|may|must|should|am|is|are|'m|'s|'re|would)\b.+|(?:will|can|may|should)\s+(?:i|you|we|they|he|she|it)\b.+|(?:don't|please|tell|call|post|answer)\b.+)$/i;

export function splitConditionalSentence(sentence: string): SplitConditionalResult {
  const clean = sentence.trim().replace(/\s+/g, " ");
  const endsWithQuestionMark = clean.endsWith("?");
  const noEnd = clean.replace(/[.!?]+$/, "").trim();

  if (/^if\b/i.test(noEnd)) {
    const commaIdx = noEnd.indexOf(",");
    if (commaIdx > 2) {
      return {
        ifPosition: "start",
        ifClause: noEnd.slice(0, commaIdx).replace(/^if\s+/i, "").trim(),
        mainClause: noEnd.slice(commaIdx + 1).trim(),
        hasCommaAfterInitialIf: true,
        hasCommaBeforeMiddleIf: false,
        endsWithQuestionMark,
      };
    }
    const body = noEnd.replace(/^if\s+/i, "").trim();
    const m = body.match(FALLBACK_NO_COMMA_RE);
    return {
      ifPosition: "start",
      ifClause: m ? m[1].trim() : body,
      mainClause: m ? m[2].trim() : "",
      hasCommaAfterInitialIf: false,
      hasCommaBeforeMiddleIf: false,
      endsWithQuestionMark,
    };
  }

  const mid = noEnd.match(/^(.*?)(,?)\s+\bif\b\s+(.+)$/i);
  if (mid) {
    return {
      ifPosition: "middle",
      mainClause: mid[1].trim(),
      hasCommaBeforeMiddleIf: mid[2] === ",",
      ifClause: mid[3].trim(),
      hasCommaAfterInitialIf: false,
      endsWithQuestionMark,
    };
  }

  return { ifPosition: "none", ifClause: "", mainClause: noEnd, hasCommaAfterInitialIf: false, hasCommaBeforeMiddleIf: false, endsWithQuestionMark };
}

export function detectForbiddenIfVerb(ifClause: string): ForbiddenIfVerbKind {
  const low = ifClause.trim().toLowerCase();
  if (!low) return null;
  if (/\b(?:am|is|are|'m|'s|'re)\s+(?:not\s+)?going\s+to\b/.test(low)) return "going-to";
  if (/\b(?:will|won't)\b|\b(?:i|you|we|they|he|she|it|there)'ll\b/.test(low)) return "will";
  if (/\b(?:would|wouldn't)\b|\b(?:i|you|we|they|he|she|it)'d\s+[a-z]+/.test(low)) return "would";
  if (/\b(?:was|wasn't)\b/.test(low)) return "was";
  return null;
}

export function detectIfClauseQuestion(ifClause: string): boolean {
  return /^(?:does|do|did|will|won't|can|may|must|should|would|is|are|am|has|have)\s+[a-z]+\b/i.test(ifClause.trim());
}

export function detectIfClauseTense(ifClause: string): { tense: IfClauseTenseKind; missingThirdPersonS: boolean } {
  const low = ifClause.trim().toLowerCase();
  if (!low || detectForbiddenIfVerb(low)) return { tense: "forbidden", missingThirdPersonS: false };
  if (/\b(?:am|is|are|'m|'s|'re)\s+(?:not\s+)?(?!going\s+to\b)[a-z]{2,}ing\b/.test(low)) {
    return { tense: "present-continuous", missingThirdPersonS: false };
  }
  if (/(?:\b(?:have|has|haven't|hasn't)|'ve|'s)\s+(?:not\s+|already\s+|just\s+|never\s+)?/.test(low) && V3_PARTICIPLE_RE.test(low)) {
    return { tense: "present-perfect", missingThirdPersonS: false };
  }
  if (PAST_ONLY_IF_RE.test(low)) return { tense: "past-invalid", missingThirdPersonS: false };
  return { tense: "present-simple", missingThirdPersonS: THIRD_PERSON_MISSING_S_RE.test(low) };
}

export function detectMainClausePattern(mainClause: string, _endsWithQuestionMark = false): MainClausePatternKind {
  const low = mainClause.trim().toLowerCase().replace(/[.!?]+$/, "");
  if (!low) return "other";
  if (/\b(?:would|wouldn't)\b/.test(low)) return "would-or-past";
  if (MAIN_QUESTION_START_RE.test(low)) return "question";
  if (/\b(?:am|is|are|'m|'s|'re)\s+(?:not\s+)?going\s+to\b/.test(low)) return "going-to";
  if (/\b(?:can|can't|cannot|may|must|mustn't|should|shouldn't)\b/.test(low)) return "modal";
  if (/\b(?:will|won't)\b|\b(?:i|you|we|they|he|she|it|there)'ll\b/.test(low)) return "will";
  if (IMPERATIVE_START_RE.test(low)) return "imperative";
  if (MAIN_PAST_TRAP_RE.test(low)) return "would-or-past";
  return "other";
}
