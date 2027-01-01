/**
 * منطق دامنهٔ مبحث [g9-3-1] — زمان حال ساده (Simple Present Tense).
 * منطبق با درس ۳ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۴۰۱ تا ۴۶۳).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_3_1_CONJUGATION_ROWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ["I / you / we / they", "I speak", "I do not speak", "Do I speak?"],
  ["he / she / it", "he speaks", "he does not speak", "Does he speak?"],
] as const;

export const TEXTBOOK_G9_3_1_SPELLING_MAP: Readonly<Record<string, string>> = {
  do: "does", wash: "washes", worry: "worries", try: "tries", play: "plays",
  go: "goes", watch: "watches", fix: "fixes", study: "studies", pass: "passes",
};

export const TEXTBOOK_G9_3_1_FREQUENCY_ROWS: ReadonlyArray<readonly [string, string, string]> = [
  ["never", "هرگز", "۰٪"],
  ["rarely", "به‌ندرت", "کم"],
  ["sometimes", "گاهی اوقات", "۳۰٪"],
  ["often", "اغلب", "۶۰٪"],
  ["usually", "معمولاً", "۸۰٪"],
  ["always", "همیشه", "۱۰۰٪"],
] as const;

export const TEXTBOOK_G9_3_1_EXAMPLES = [
  "I usually play football with my friends.",
  "Sometimes she plays piano for us.",
] as const;

const FREQ_ADVERBS = "(?:never|rarely|sometimes|often|usually|always)";
const BASE_3SG_VERBS =
  "(?:play|wash|worry|try|study|speak|like|leave|go|fix|watch|stay|enjoy|buy|pack|brush|teach|catch|pass|miss)";
const S_FORM_VERBS =
  "(?:speaks|worries|washes|plays|goes|does|tries|studies|fixes|watches|likes|leaves|stays|enjoys|buys|packs|puts|brushes|teaches|catches|passes|misses)";

const BAD_Y_SPELLING_RE =
  /\b(?:plaies|staies|buies|enjoies|saies|paies|worrys|trys|studys|crys|flys|carrys|hurrys)\b/i;
const MISSING_ES_RE =
  /\b(?:washs|watchs|dos|gos|go's|fixs|passs|misss|miss's|brushs|pushs|teachs|catchs|kiss's|kisss|buzzs|mixs|relaxs)\b/i;
const S_RETAINED_WITH_DOES_RE = new RegExp(
  "\\b(?:does|doesn't|does\\s+not)\\s+(?:(?:he|she|it|ali|mina|reza|sara|colin|my\\s+(?:brother|sister|friend|father|mother)|the\\s+(?:boy|girl|bus|teacher|forward))\\s+)?(?:" +
    FREQ_ADVERBS +
    "\\s+)?" +
    S_FORM_VERBS +
    "\\b",
  "i",
);
const THIRD_PERSON_BASE_RE = new RegExp(
  "\\b(he|she|it)\\s+(?:" + FREQ_ADVERBS + "\\s+)?(" + BASE_3SG_VERBS + ")\\b",
  "gi",
);
const AUX_BEFORE_SUBJECT_RE = /\b(?:does|doesn't|did|didn't|do|don't|will|won't|would|can|can't|could|should|must|may|might|not)\s*$/i;

const ES_OR_IES_VERB_RE = /\b(?:washes|does|goes|watches|fixes|passes|misses|brushes|teaches|catches|worries|tries|studies|carries|flies|cries)\b/i;
const VOWEL_Y_S_VERB_RE = /\b(?:plays|stays|enjoys|buys|pays|says|obeys)\b/i;
const THIRD_PERSON_SUBJECT_RE = /\b(?:he|she|it)\b/i;
const NEG_DO_DOES_RE = new RegExp(
  "\\b(?:doesn't|does\\s+not|don't|do\\s+not)\\s+(?:" + FREQ_ADVERBS + "\\s+)?[a-z]+\\b",
  "i",
);
const FREQ_ADVERB_RE = new RegExp("\\b" + FREQ_ADVERBS + "\\b", "i");

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectChangingYAfterVowelOrMissingIesError(text: string): boolean {
  const s = cleanEn(text);
  return s ? BAD_Y_SPELLING_RE.test(s) : false;
}

export function detectMissingEsAfterSibilantOrOError(text: string): boolean {
  const s = cleanEn(text);
  return s ? MISSING_ES_RE.test(s) : false;
}

export function detectSRetainedWithDoesError(text: string): boolean {
  const s = cleanEn(text);
  return s ? S_RETAINED_WITH_DOES_RE.test(s) : false;
}

export function detectMissingThirdPersonSError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  THIRD_PERSON_BASE_RE.lastIndex = 0;
  let match: RegExpExecArray | null = THIRD_PERSON_BASE_RE.exec(s);
  while (match !== null) {
    const before = s.slice(0, match.index);
    if (!AUX_BEFORE_SUBJECT_RE.test(before)) return true;
    match = THIRD_PERSON_BASE_RE.exec(s);
  }
  return false;
}

function hasAnyG931Error(s: string): boolean {
  return (
    detectChangingYAfterVowelOrMissingIesError(s) ||
    detectMissingEsAfterSibilantOrOError(s) ||
    detectSRetainedWithDoesError(s) ||
    detectMissingThirdPersonSError(s)
  );
}

export interface G931SpellingAnalysis {
  hasEsOrIesVerb: boolean;
  hasVowelYSVerb: boolean;
  hasNoErrors: boolean;
}

export function analyzeG931SpellingSentences(text: string): G931SpellingAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasEsOrIesVerb: false, hasVowelYSVerb: false, hasNoErrors: false };
  const hasSubj = THIRD_PERSON_SUBJECT_RE.test(s);
  return {
    hasEsOrIesVerb: hasSubj && ES_OR_IES_VERB_RE.test(s),
    hasVowelYSVerb: hasSubj && VOWEL_Y_S_VERB_RE.test(s),
    hasNoErrors: !hasAnyG931Error(s),
  };
}

export interface G931NegativeFrequencyAnalysis {
  hasNegativeAux: boolean;
  hasFrequencyAdverb: boolean;
  hasNoErrors: boolean;
}

export function analyzeG931NegativeFrequency(text: string): G931NegativeFrequencyAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasNegativeAux: false, hasFrequencyAdverb: false, hasNoErrors: false };
  return {
    hasNegativeAux: NEG_DO_DOES_RE.test(s),
    hasFrequencyAdverb: FREQ_ADVERB_RE.test(s),
    hasNoErrors: !hasAnyG931Error(s),
  };
}
