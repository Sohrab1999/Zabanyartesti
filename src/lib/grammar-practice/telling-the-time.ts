/**
 * منطق دامنهٔ مبحث `[g7-7-1]` — بیان ساعت (`Telling the Time`).
 * منطبق با صفحه ۹۵ جزوهٔ پایه هفتم (`src/data/grade-7/grammar.ts` خطوط ۷۲۶–۷۶۷).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G7_7_1_TIME_PAIRS = [
  { digital: "2:15", pastTo: "It's quarter past two.", direct: "It's two fifteen." },
  { digital: "2:30", pastTo: "It's half past two.", direct: "It's two thirty." },
  { digital: "4:40", pastTo: "It's twenty to five.", direct: "It's four forty." },
  { digital: "6:50", pastTo: "It's ten to seven.", direct: "It's six fifty." },
  { digital: "10:10", pastTo: "It's ten past ten.", direct: "It's ten ten." },
  { digital: "10:50", pastTo: "It's ten to eleven.", direct: "It's ten fifty." },
] as const;

export const TEXTBOOK_G7_7_1_CLOCK_PHRASES = [
  "O'clock",
  "Five past",
  "Ten past",
  "Quarter past",
  "Twenty past",
  "Twenty-five past",
  "Half past",
  "Twenty-five to",
  "Twenty to",
  "Quarter to",
  "Ten to",
  "Five to",
] as const;

const HOURS_EN = "(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)";
const MIN_WORDS = "(?:five|ten|quarter|a\\s+quarter|twenty|twenty\\s+five|half)";
const UNSUBTRACTED_TO_MINS = "(?:thirty\\s+five|forty|forty\\s+five|fifty|fifty\\s+five)";
const NONZERO_MIN_WORDS = "(?:five|ten|fifteen|twenty|twenty\\s+five|thirty|thirty\\s+five|forty|forty\\s+five|fifty|fifty\\s+five|quarter|half)";

export function normalizeTimeExpression(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ");
}

const RE_UNSUBTRACTED_TO = new RegExp(`\\b${UNSUBTRACTED_TO_MINS}\\s+to\\s+${HOURS_EN}\\b`, "i");
const RE_REVERSED_HOUR_FIRST = new RegExp(
  `\\b${HOURS_EN}\\s+(?:past|to)\\s+(?:${MIN_WORDS}|forty\\s+five|fifty)\\b|\\b${HOURS_EN}\\s+half\\s+past\\b`,
  "i",
);
const RE_OCLOCK_WITH_NONZERO_MIN = new RegExp(`\\b${HOURS_EN}\\s+${NONZERO_MIN_WORDS}\\s+o'?clock\\b|\\bo'?clock\\s+(?:past|to|${HOURS_EN})\\b`, "i");
const RE_TWO_HALF_WITHOUT_PAST = new RegExp(`\\b${HOURS_EN}\\s+(?:half|quarter)\\b`, "i");
const RE_HALF_WITH_TO = /\bhalf\s+to\b/i;
const RE_AND_IN_DIRECT_TIME = new RegExp(`\\b${HOURS_EN}\\s+and\\s+(?:five|ten|fifteen|twenty|thirty|forty|fifty)\\b`, "i");
const RE_PAST_BEFORE_DIRECT = new RegExp(`\\bpast\\s+${HOURS_EN}\\s+(?:five|ten|fifteen|twenty|thirty|forty|fifty)\\b`, "i");

export function detectHourNotIncrementedWithToError(
  text: string,
  expectedNextHour?: string,
  currentHour?: string,
): boolean {
  const n = normalizeTimeExpression(text);
  if (!n) return false;
  if (expectedNextHour && currentHour) {
    const segs = n.split(/[/;\n]+/);
    return segs.some((seg) => {
      const m = seg.match(new RegExp(`\\b(?:five|ten|quarter|a\\s+quarter|twenty|twenty\\s+five)\\s+to\\s+(${HOURS_EN})\\b`));
      return m ? m[1] === currentHour.toLowerCase() && m[1] !== expectedNextHour.toLowerCase() : false;
    });
  }
  return (
    /\btwenty\s+to\s+four\b/.test(n) ||
    /\bten\s+to\s+six\b/.test(n) ||
    /\bten\s+to\s+ten\b/.test(n) ||
    /\bquarter\s+to\s+(?:seven|eleven)\b/.test(n) ||
    /\btwenty\s+to\s+nine\b/.test(n)
  );
}

export function detectMinuteNotSubtractedWithToError(text: string): boolean {
  const n = normalizeTimeExpression(text);
  return Boolean(n) && RE_UNSUBTRACTED_TO.test(n);
}

export function detectReversedOrderInPastToError(text: string): boolean {
  const n = normalizeTimeExpression(text);
  return Boolean(n) && RE_REVERSED_HOUR_FIRST.test(n);
}

export function detectMixingTwoTimeMethodsError(text: string): boolean {
  const n = normalizeTimeExpression(text);
  if (!n) return false;
  return (
    RE_OCLOCK_WITH_NONZERO_MIN.test(n) ||
    RE_TWO_HALF_WITHOUT_PAST.test(n) ||
    RE_HALF_WITH_TO.test(n) ||
    RE_AND_IN_DIRECT_TIME.test(n) ||
    RE_PAST_BEFORE_DIRECT.test(n)
  );
}

export type RetrievalTimeTarget = "3:15" | "8:30" | "9:40";

export interface DualMethodTimeAnalysis {
  hasValidPastTo: boolean;
  hasValidDirect: boolean;
  noMixingOrWrongTo: boolean;
}

const TARGET_PATTERNS: Record<
  RetrievalTimeTarget,
  { pastToRe: RegExp; directRe: RegExp; badDirectRe: RegExp; nextHour?: string; currHour?: string }
> = {
  "3:15": {
    pastToRe: /\b(?:a\s+)?quarter\s+past\s+three\b/i,
    directRe: /\bthree\s+fifteen\b(?!\s+o'?clock)/i,
    badDirectRe: /\bthree\s+fifteen\s+o'?clock\b/i,
  },
  "8:30": {
    pastToRe: /\bhalf\s+past\s+eight\b/i,
    directRe: /\beight\s+thirty\b(?!\s+o'?clock)/i,
    badDirectRe: /\beight\s+thirty\s+o'?clock\b/i,
  },
  "9:40": {
    pastToRe: /\btwenty\s+to\s+ten\b/i,
    directRe: /\bnine\s+forty\b(?!\s+o'?clock)/i,
    badDirectRe: /\bnine\s+forty\s+o'?clock\b/i,
    nextHour: "ten",
    currHour: "nine",
  },
};

export function analyzeDualMethodTimeSentence(text: string, target: RetrievalTimeTarget): DualMethodTimeAnalysis {
  const n = normalizeTimeExpression(text);
  const spec = TARGET_PATTERNS[target];
  const badHour = spec.nextHour && spec.currHour ? detectHourNotIncrementedWithToError(n, spec.nextHour, spec.currHour) : false;
  const badMin = detectMinuteNotSubtractedWithToError(n);
  const badOrder = detectReversedOrderInPastToError(n);
  const badMix = detectMixingTwoTimeMethodsError(n) || spec.badDirectRe.test(n);

  const hasValidPastTo = Boolean(n) && spec.pastToRe.test(n) && !badHour && !badMin && !badOrder;
  const hasValidDirect = Boolean(n) && spec.directRe.test(n) && !badMix;
  const noMixingOrWrongTo = Boolean(n) && !badHour && !badMin && !badOrder && !badMix;

  return { hasValidPastTo, hasValidDirect, noMixingOrWrongTo };
}
