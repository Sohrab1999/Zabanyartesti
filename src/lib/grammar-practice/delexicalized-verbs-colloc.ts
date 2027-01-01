/**
 * تحلیل‌گر قاعده‌محور خالص برای مبحث [colloc-g-1] — افعال پایه‌ای در کالوکیشن‌ها
 * (Delexicalized Verbs: Make, Do, Take & Have).
 * بدون وابستگی به React، DOM یا حافظهٔ مرورگر.
 */

const MAKE_COLLOC_RE =
  /\b(?:make|makes|made|making)\s+(?:(?:a|an|the|some|any|my|his|her|our|their)\s+)?(?:(?:good|big|great|significant|huge|real|quick|new|final)\s+)?(?:decision|decisions|progress|mistake|mistakes|suggestion|suggestions|plan|plans|effort|difference|noise|promise)\b/i;

const DO_COLLOC_RE =
  /\b(?:do|does|did|doing|done)\s+(?:(?:me|him|her|us|them|you|someone|somebody)\s+)?(?:(?:my|his|her|our|their|the|a|an|some|any)\s+)?(?:homework|favor|favour|exercise|exercises|experiment|experiments|job|work|best|research|housework|laundry|dishes)\b/i;

const TAKE_COLLOC_RE =
  /\b(?:take|takes|took|taking|taken)\s+(?:(?:a|an|the|some|my|his|her|our|their)\s+)?(?:(?:short|quick|full|long|deep|good|big)\s+)?(?:break|responsibility|photo|photos|picture|pictures|temperature|seat|chance|risk|note|notes|action|care|time|trip|walk|shower)\b/i;

const HAVE_COLLOC_RE =
  /\b(?:have|has|had|having)\s+(?:(?:a|an|the|some)\s+)?(?:(?:short|quick|nice|good|great|huge|big|positive|strong|long)\s+)?(?:chat|impact|break|shower|time|meal|lunch|dinner|breakfast|rest|look|conversation|meeting|idea|dream|problem)\b/i;

const LITERAL_PERSIAN_ERROR_RE =
  /\b(?:get|gets|got|give|gives|gave)\s+(?:(?:a|an|some|my|his|her)\s+)?(?:(?:good|great|big|short|final)\s+)?(?:decision|progress|favor|favour|break|impact|mistake|homework|responsibility)\b|\b(?:do|does|did|doing)\s+(?:(?:significant|great|good|some|much)\s+)?progress\b|\b(?:make|makes|made|making)\s+(?:(?:me|him|her|us|them|someone)\s+)?(?:a\s+)?(?:favor|favour)\b/i;

const MAKE_DO_SWAP_RE =
  /\b(?:do|does|did|doing|done)\s+(?:(?:a|an|some|the|my|his|her|our|their)\s+)?(?:(?:good|big|great|final|quick|huge)\s+)?(?:decision|decisions|mistake|mistakes|suggestion|suggestions|noise|promise)\b|\b(?:make|makes|made|making)\s+(?:(?:my|his|her|our|their|the|some|an)\s+)?(?:homework|exercise|experiment|housework|laundry)\b/i;

const TENSE_UNINFLECTED_RE =
  /\b(?:he|she|it|ali|sara|mina)\s+(?:make|do|take|have)\s+(?:a\s+|an\s+|significant\s+|good\s+|short\s+)?(?:decision|progress|homework|favor|favour|break|responsibility|chat|impact|mistake)\b|\b(?:yesterday|last\s+(?:night|week|month|year)|ago)\b[^.!?]{0,40}\b(?:i|you|he|she|we|they)\s+(?:make|do|take|have)\b/i;

export interface CollocMakeDoAnalysis {
  hasMakeColloc: boolean;
  hasDoColloc: boolean;
  hasNoErrors: boolean;
}

export interface CollocTakeHaveAnalysis {
  hasTakeColloc: boolean;
  hasHaveColloc: boolean;
  hasNoErrors: boolean;
}

export function detectCollocLiteralPersianError(text: string): boolean {
  return LITERAL_PERSIAN_ERROR_RE.test(text);
}

export function detectCollocMakeDoSwapError(text: string): boolean {
  return MAKE_DO_SWAP_RE.test(text);
}

export function detectCollocTenseUninflectedError(text: string): boolean {
  return TENSE_UNINFLECTED_RE.test(text);
}

export function hasCollocG1Error(text: string): boolean {
  return (
    detectCollocLiteralPersianError(text) ||
    detectCollocMakeDoSwapError(text) ||
    detectCollocTenseUninflectedError(text)
  );
}

/** تحلیل جملهٔ ترکیبی دارای کالوکیشن‌های make و do */
export function analyzeCollocMakeDoSentence(text: string): CollocMakeDoAnalysis {
  const clean = text.trim();
  const hasMakeColloc = MAKE_COLLOC_RE.test(clean);
  const hasDoColloc = DO_COLLOC_RE.test(clean);
  const hasNoErrors = !hasCollocG1Error(clean);
  return { hasMakeColloc, hasDoColloc, hasNoErrors };
}

/** تحلیل جملهٔ ترکیبی دارای کالوکیشن‌های take و have */
export function analyzeCollocTakeHaveSentence(text: string): CollocTakeHaveAnalysis {
  const clean = text.trim();
  const hasTakeColloc = TAKE_COLLOC_RE.test(clean);
  const hasHaveColloc = HAVE_COLLOC_RE.test(clean);
  const hasNoErrors = !hasCollocG1Error(clean);
  return { hasTakeColloc, hasHaveColloc, hasNoErrors };
}
