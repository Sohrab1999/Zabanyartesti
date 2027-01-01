/**
 * منطق دامنهٔ مبحث [g8-5-1] — پرسش مکان و توصیف شهر (Asking about Places & Describing a City).
 * منطبق با صفحات ۴۸ و ۴۹ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۶۲۵–۶۹۰).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_5_1_EXAMPLES = [
  "Where is Mashhad? — It's in the north-east of Iran.",
  "Where is it? — It's in the west.",
  "Where is Maku? — It's in the north-west.",
  "What's Tabriz like? — It's big and old.",
  "What is it like? — It's clean and beautiful.",
  "Is there a stadium? — Yes, there is. / No, there isn't.",
  "Are there any museums? — Yes, there are. / No, there aren't.",
  "A: What's Isfahan famous for? — B: It's famous for its old mosques.",
] as const;

export const TEXTBOOK_G8_5_1_TH_WORDS = [
  "north", "south", "three", "thanks", "bathroom", "toothache", "Thursday", "math",
] as const;

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectRepeatingLikeInAnswerError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:it(?:'s|\s+is)|i)\s+like\b/i.test(s) ||
    /^(?:it(?:'s|\s+is)\s+)?like\s+(?:big|old|clean|beautiful|warm|nice|small|modern)\b/i.test(s)
  );
}

export function detectIsThereWithPluralOrAnyError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\bis\s+there\s+any\b/i.test(s) ||
    /\bare\s+there\s+(?:a|an)\b/i.test(s) ||
    /\bis\s+there\s+(?:a|an)?\s*(?:museums|parks|mosques|stadiums|airports|bridges|schools|hospitals)\b/i.test(s) ||
    /\bare\s+there\s+(?:any\s+)?(?:stadium|airport|museum|park|mosque|bridge|zoo)\b(?!s)/i.test(s)
  );
}

export function detectItInsteadOfThereInShortAnswerError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:yes|no)[,\s]+(?:it\s+(?:is|isn't|is\s+not)|they\s+(?:are|aren't|are\s+not))\b/i.test(s) ||
    /^(?:it\s+(?:is|isn't)|they\s+(?:are|aren't))$/i.test(s)
  );
}

export function detectWrongPrepositionAfterFamousError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\bfamous\s+(?:of|by|to|in|at|with|from|on|about)\b/i.test(s) ||
    /^(?:of|by|to|with|from|about)$/i.test(s)
  );
}

export interface G851Part1Analysis {
  hasLocationPhrase: boolean;
  hasAppearanceAdjective: boolean;
  hasNoRepeatingLikeError: boolean;
}

export function analyzeG851CityLocationAppearance(text: string): G851Part1Analysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasLocationPhrase: false, hasAppearanceAdjective: false, hasNoRepeatingLikeError: false };
  }
  const hasLocationPhrase =
    /\b(?:it(?:'s|\s+is)|my\s+(?:city|town)\s+is|[a-z]+\s+is)\s+in\s+the\s+(?:north|south|east|west|north-?east|north-?west|south-?east|south-?west|center|centre)\b/i.test(s);
  const likeErr = detectRepeatingLikeInAnswerError(s);
  const hasAppearanceAdjective =
    !likeErr &&
    /\b(?:it(?:'s|\s+is)|my\s+(?:city|town)\s+is|[a-z]+\s+is)\s+(?:a\s+|an\s+|very\s+)?(?:big|small|large|old|new|clean|beautiful|nice|modern|quiet|busy|lovely|pretty|great|wonderful|crowded|noisy|peaceful|historic|ancient)\b/i.test(s);
  return { hasLocationPhrase, hasAppearanceAdjective, hasNoRepeatingLikeError: !likeErr };
}

export interface G851Part2Analysis {
  hasFamousForPattern: boolean;
  hasValidSubjectAndDetail: boolean;
  hasNoPrepositionErrors: boolean;
}

export function analyzeG851CityFamousFor(text: string): G851Part2Analysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasFamousForPattern: false, hasValidSubjectAndDetail: false, hasNoPrepositionErrors: false };
  }
  const prepErr = detectWrongPrepositionAfterFamousError(s);
  const likeErr = detectRepeatingLikeInAnswerError(s);
  const hasFamousForPattern = !prepErr && /\bfamous\s+for\b/i.test(s);
  const hasValidSubjectAndDetail =
    hasFamousForPattern &&
    /\b(?:it(?:'s|\s+is)|my\s+(?:city|hometown|town)\s+is|[a-z]+\s+is)\s+famous\s+for\s+(?:its\s+|the\s+|a\s+|an\s+)?[a-z]+(?:\s+[a-z]+)*/i.test(s);
  return {
    hasFamousForPattern,
    hasValidSubjectAndDetail,
    hasNoPrepositionErrors: !prepErr && !likeErr,
  };
}
