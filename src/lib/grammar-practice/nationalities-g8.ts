/**
 * منطق دامنهٔ مبحث `[g8-1-1]` — بیان ملیت‌ها و کشورها با فعل to be و حرف اضافهٔ from.
 * منطبق با صفحات ۱۵ تا ۱۷ کتاب پایه هشتم (`src/data/grade-8/grammar.ts` خطوط ۱۶۰–۳۰۵).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_1_1_COUNTRIES = [
  "Iran", "France", "China", "Spain", "England", "Brazil", "Italy", "Australia",
] as const;

export const TEXTBOOK_G8_1_1_NATIONALITIES = [
  "Iranian", "French", "Chinese", "Spanish", "English", "British", "Brazilian", "Italian", "Australian",
] as const;

export const TEXTBOOK_G8_1_1_EXAMPLES = [
  "Where is he from?",
  "What's her nationality?",
  "I am from Iran.",
  "She is from France.",
  "They are from China.",
  "You aren't from Spain.",
  "He isn't from England.",
  "I'm not from China.",
  "Are they from Spain?",
  "They are Chinese.",
  "She is Spanish.",
] as const;

const NATIONALITIES_RE = "(?:Iranian|French|Chinese|Spanish|English|British|Brazilian|Italian|Australian|American|Canadian|German|Japanese|Turkish|Indian|Russian|Korean)";
const COUNTRIES_RE = "(?:Iran|France|China|Spain|England|Britain|Brazil|Italy|Australia|America|Canada|Germany|Japan|Turkey|India|Russia|Korea)";
const TO_BE_RE = "(?:am|is|are|'m|'s|'re|am not|isn't|aren't|is not|are not)";

export function detectFromWithNationalityError(text: string): boolean {
  const s = text.trim();
  if (!s) return false;
  return new RegExp(`\\bfrom\\s+${NATIONALITIES_RE}\\b`, "i").test(s);
}

export function detectMissingFromBeforeCountryError(text: string): boolean {
  const s = text.trim();
  if (!s) return false;
  const noFromDirect = new RegExp(`\\b(?:I|you|we|they|he|she|it|\\w+)\\s+${TO_BE_RE}\\s+${COUNTRIES_RE}\\b`, "i");
  const fromPresent = new RegExp(`\\bfrom\\s+${COUNTRIES_RE}\\b`, "i");
  const whatIsCountry = /^(?:what|where)\b/i;
  return noFromDirect.test(s) && !fromPresent.test(s) && !whatIsCountry.test(s);
}

export function detectCountryNationalitySwapError(text: string): boolean {
  const s = text.trim();
  if (!s) return false;
  return /\b(?:spainish|franch|francese|franceish|chinan|chinian|brazilese|englandian|englandish|iranish|italyian|australianish)\b/i.test(s);
}

export function detectToBeOrCapitalNationalityError(text: string): boolean {
  const s = text.trim();
  if (!s) return false;
  const badBe = /\b(?:I\s+(?:is|are)|(?:you|we|they)\s+is|(?:he|she|it)\s+(?:am|are)|am\s*n't)\b/i.test(s);
  const lowerPlace = new RegExp(`\\b(?:${COUNTRIES_RE.toLowerCase()}|${NATIONALITIES_RE.toLowerCase()})\\b`).test(s);
  return badBe || lowerPlace;
}

export interface G811CountrySentenceAnalysis {
  hasBeAndFromWithCapitalCountry: boolean;
  avoidsNationalityAfterFromAndAgreementErrors: boolean;
  hasCompleteOriginSentence: boolean;
}

export function analyzeG811CountrySentence(text: string): G811CountrySentenceAnalysis {
  const s = text.trim().replace(/[’`]/g, "'");
  if (!s) {
    return {
      hasBeAndFromWithCapitalCountry: false,
      avoidsNationalityAfterFromAndAgreementErrors: false,
      hasCompleteOriginSentence: false,
    };
  }
  const hasBe = new RegExp(`\\b${TO_BE_RE}\\b`, "i").test(s);
  const hasCapFromCountry = new RegExp(`\\bfrom\\s+${COUNTRIES_RE}\\b`).test(s);
  const hasBeAndFromWithCapitalCountry = hasBe && hasCapFromCountry;
  const avoidsNationalityAfterFromAndAgreementErrors =
    !detectFromWithNationalityError(s) &&
    !detectMissingFromBeforeCountryError(s) &&
    !detectCountryNationalitySwapError(s) &&
    !detectToBeOrCapitalNationalityError(s);
  const hasCompleteOriginSentence = s.split(/\s+/).length >= 4;
  return {
    hasBeAndFromWithCapitalCountry,
    avoidsNationalityAfterFromAndAgreementErrors,
    hasCompleteOriginSentence,
  };
}

export interface G811NationalitySentenceAnalysis {
  hasBeWithCapitalNationality: boolean;
  avoidsFromAndAgreementErrors: boolean;
  hasCompleteNationalitySentence: boolean;
}

export function analyzeG811NationalitySentence(text: string): G811NationalitySentenceAnalysis {
  const s = text.trim().replace(/[’`]/g, "'");
  if (!s) {
    return {
      hasBeWithCapitalNationality: false,
      avoidsFromAndAgreementErrors: false,
      hasCompleteNationalitySentence: false,
    };
  }
  const hasBe = new RegExp(`\\b${TO_BE_RE}\\b`, "i").test(s);
  const hasCapNat = new RegExp(`\\b${NATIONALITIES_RE}\\b`).test(s);
  const hasFrom = /\bfrom\b/i.test(s);
  const hasBeWithCapitalNationality = hasBe && hasCapNat && !hasFrom;
  const avoidsFromAndAgreementErrors =
    !hasFrom &&
    !detectFromWithNationalityError(s) &&
    !detectMissingFromBeforeCountryError(s) &&
    !detectCountryNationalitySwapError(s) &&
    !detectToBeOrCapitalNationalityError(s);
  const hasCompleteNationalitySentence = s.split(/\s+/).length >= 3;
  return {
    hasBeWithCapitalNationality,
    avoidsFromAndAgreementErrors,
    hasCompleteNationalitySentence,
  };
}
