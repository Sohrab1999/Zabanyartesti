/**
 * تحلیل‌گر قاعده‌محور خالص برای مبحث [colloc-g-2] — ساختارهای صفت + اسم و قید + صفت
 * (Adjective + Noun & Adverb + Adjective Collocations).
 * بدون وابستگی به React، DOM یا حافظهٔ مرورگر.
 */

const ADJ_NOUN_COLLOC_RE =
  /\b(?:heavy\s+(?:rain|snow|traffic|storm|loss|burden|fine|smoker|sleeper)|bitter\s+(?:cold|disappointment|winter|wind|argument|end|truth)|strong\s+(?:wind|winds|coffee|accent|feeling|opinion|support|evidence))\b/i;

const ADV_ADJ_COLLOC_RE =
  /\b(?:deeply\s+(?:concerned|disappointed|grateful|sorry|hurt|moved|regretful|ashamed|rooted|religious)|highly\s+(?:unlikely|likely|successful|recommended|effective|qualified|respected|valued|competitive|trained)|strictly\s+(?:forbidden|prohibited|confidential|necessary|limited|enforced|controlled))\b/i;

const LITERAL_ADJ_SWAP_RE =
  /\b(?:strong|big|hard|large)\s+(?:rain|traffic|snow)\b|\b(?:heavy|big|hard)\s+wind\b|\b(?:sour|strong)\s+(?:cold|disappointment)\b/i;

const WRONG_INTENSIFIER_RE =
  /\b(?:strongly|heavily|bitterly|strictly)\s+(?:unlikely|likely|successful|recommended)\b|\b(?:heavily|strictly|highly)\s+concerned\b|\b(?:deeply|heavily|bitterly|strongly)\s+(?:forbidden|prohibited|confidential)\b/i;

const VERY_UNIDIOMATIC_RE =
  /\bvery\s+(?:unlikely|concerned|forbidden|prohibited|confidential|disappointed)\b/i;

const ADJ_INSTEAD_OF_ADV_RE =
  /\b(?:high|deep|strict|heavy|strong|bitter)\s+(?:unlikely|likely|successful|recommended|concerned|disappointed|forbidden|prohibited|confidential)\b/i;

export interface CollocAdjNounAnalysis {
  hasAdjNounColloc: boolean;
  hasContextWords: boolean;
  hasNoErrors: boolean;
}

export interface CollocAdvAdjAnalysis {
  hasAdvAdjColloc: boolean;
  avoidsGenericVery: boolean;
  hasNoErrors: boolean;
}

export function detectColloc2LiteralAdjSwap(text: string): boolean {
  return LITERAL_ADJ_SWAP_RE.test(text);
}

export function detectColloc2WrongIntensifier(text: string): boolean {
  return WRONG_INTENSIFIER_RE.test(text);
}

export function detectColloc2VeryUnidiomatic(text: string): boolean {
  return VERY_UNIDIOMATIC_RE.test(text);
}

export function detectColloc2AdjInsteadOfAdv(text: string): boolean {
  return ADJ_INSTEAD_OF_ADV_RE.test(text);
}

export function hasCollocG2Error(text: string): boolean {
  return (
    detectColloc2LiteralAdjSwap(text) ||
    detectColloc2WrongIntensifier(text) ||
    detectColloc2VeryUnidiomatic(text) ||
    detectColloc2AdjInsteadOfAdv(text)
  );
}

/** تحلیل جملهٔ دارای کالوکیشن صفت + اسم (مثل heavy rain / heavy traffic / bitter cold / strong wind) */
export function analyzeCollocAdjNounSentence(text: string): CollocAdjNounAnalysis {
  const clean = text.trim();
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  return {
    hasAdjNounColloc: ADJ_NOUN_COLLOC_RE.test(clean),
    hasContextWords: wordCount >= 4,
    hasNoErrors: !hasCollocG2Error(clean),
  };
}

/** تحلیل جملهٔ دارای کالوکیشن قید تشدیدکننده + صفت (مثل deeply concerned / highly unlikely / strictly forbidden) */
export function analyzeCollocAdvAdjSentence(text: string): CollocAdvAdjAnalysis {
  const clean = text.trim();
  return {
    hasAdvAdjColloc: ADV_ADJ_COLLOC_RE.test(clean),
    avoidsGenericVery: !detectColloc2VeryUnidiomatic(clean),
    hasNoErrors: !hasCollocG2Error(clean),
  };
}
