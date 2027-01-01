/**
 * تحلیلگر خالص آفلاین مبحث `[g7-4-1]` — حرف تعریف نامعین `a/an` و قواعد جمع (`y -> ies`).
 * منطبق با صفحه ۷۳ جزوهٔ پایه هفتم (`src/data/grade-7/grammar.ts` خطوط ۴۸۴ تا ۵۱۱) بدون وابستگی به React/DOM.
 */

export interface TextbookAAnPluralExample {
  readonly en: string;
  readonly fa: string;
}

export const TEXTBOOK_A_AN_PLURAL_EXAMPLES: readonly TextbookAAnPluralExample[] = [
  { en: "An apple", fa: "یک سیب" },
  { en: "An English teacher", fa: "یک معلم انگلیسی" },
  { en: "family → families", fa: "خانواده → خانواده‌ها" },
];

const VOWEL_START_RE = /^[aeiou]/i;
const CONSONANT_START_RE = /^[bcdfghjklmnpqrstvwxyz]/i;

const KNOWN_PLURALS = new Set([
  "apples", "books", "pens", "oranges", "umbrellas", "eggs", "cars", "teachers",
  "bags", "families", "babies", "cities", "boys", "girls", "students", "stories",
  "countries", "libraries", "parties", "ladies", "boxes", "cats", "dogs", "chairs",
  "desks", "tables", "pencils", "erasers", "hats", "shoes", "glasses", "houses",
]);

const BAD_Y_PLURAL_RE =
  /\b(?:familys|familyes|babys|babyes|citys|cityes|storys|storyes|librarys|libraryes|countrys|countryes|partys|partyes|ladys|ladyes|boies|daies|keies|toies|monkeies)\b/i;

const VALID_IES_PLURAL_RE =
  /\b(?:families|babies|cities|stories|libraries|countries|parties|ladies|cherries|dictionaries|butterflies|diaries|puppies|strawberries|candies|flies|skies|hobbies|ponies|activities|berries|copies|replies)\b/i;

const COMMON_ADJECTIVES = new Set([
  "old", "new", "big", "small", "red", "blue", "green", "yellow", "orange", "white",
  "black", "brown", "pink", "english", "persian", "iranian", "good", "bad", "nice",
  "tall", "short", "young", "happy", "sad", "clean", "dirty", "easy", "hard",
  "angry", "open", "empty", "interesting", "important", "exciting", "ugly", "fast",
  "slow", "hot", "cold", "long", "kind", "smart", "clever", "beautiful", "pretty",
]);

function extractWords(text: string): string[] {
  return text.replace(/[’']/g, "'").replace(/[^a-zA-Z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);
}

/** تشخیص خطای انتخاب اشتباه a/an نسبت به حرف اول کلمهٔ بلافاصله بعدی (سطح حرف‌محور پایه هفتم). */
export function detectAAnMismatchError(text: string): boolean {
  const words = extractWords(text);
  for (let i = 0; i < words.length - 1; i++) {
    const art = words[i]!.toLowerCase();
    const next = words[i + 1]!;
    if (art === "a" && VOWEL_START_RE.test(next)) return true;
    if (art === "an" && CONSONANT_START_RE.test(next)) return true;
  }
  return false;
}

/** تشخیص خطای جمع بستن اسم‌های منتهی به y (مانند familys/citys/babys یا تبدیل غلط boies). */
export function detectConsonantYNotChangedError(text: string): boolean {
  return BAD_Y_PLURAL_RE.test(text);
}

/** تشخیص خطای آوردن a/an پیش از اسم جمع (مانند an apples یا a big apples یا a families). */
export function detectAAnBeforePluralError(text: string): boolean {
  const words = extractWords(text);
  for (let i = 0; i < words.length - 1; i++) {
    const art = words[i]!.toLowerCase();
    if (art !== "a" && art !== "an") continue;
    if (KNOWN_PLURALS.has(words[i + 1]!.toLowerCase())) return true;
    const w2 = words[i + 2]?.toLowerCase();
    if (w2 && KNOWN_PLURALS.has(w2)) return true;
  }
  return false;
}

export interface VowelNounArticleAnalysis {
  readonly hasAnBeforeVowel: boolean;
  readonly hasSingularNoun: boolean;
  readonly hasCompletePhrase: boolean;
}

/** تحلیل محور ۱ بازیابی: جملهٔ کوتاه با an پیش از اسم مفرد شروع‌شده با حرف صدادار (مانند This is an orange.). */
export function analyzeVowelNounArticlePhrase(text: string): VowelNounArticleAnalysis {
  const words = extractWords(text);
  let hasAnBeforeVowel = false;
  let hasSingularNoun = false;
  for (let i = 0; i < words.length - 1; i++) {
    const art = words[i]!.toLowerCase();
    const next = words[i + 1]!.toLowerCase();
    if (art === "an" && VOWEL_START_RE.test(next) && next.length >= 2) {
      hasAnBeforeVowel = true;
      if (!KNOWN_PLURALS.has(next) && !/(?:ies|ses|ches|shes|xes)$/.test(next)) hasSingularNoun = true;
    }
  }
  return { hasAnBeforeVowel, hasSingularNoun, hasCompletePhrase: words.length >= 3 && hasAnBeforeVowel && !detectAAnMismatchError(text) };
}

export interface AdjNounArticleAnalysis {
  readonly hasThreePartStructure: boolean;
  readonly matchesAdjectiveInitial: boolean;
  readonly hasSingularFinalNoun: boolean;
}

/** تحلیل محور ۲ بازیابی: جمله یا عبارت «a/an + صفت + اسم مفرد» (مانند That is an old car. یا a big apple). */
export function analyzeAdjNounArticlePhrase(text: string): AdjNounArticleAnalysis {
  const words = extractWords(text);
  let hasThreePartStructure = false;
  let matchesAdjectiveInitial = false;
  let hasSingularFinalNoun = false;
  for (let i = 0; i < words.length - 2; i++) {
    const art = words[i]!.toLowerCase();
    if (art !== "a" && art !== "an") continue;
    const adj = words[i + 1]!.toLowerCase();
    const noun = words[i + 2]!.toLowerCase();
    if (adj.length < 2 || noun.length < 2) continue;
    if (!COMMON_ADJECTIVES.has(adj) && words.length > 4) continue;
    hasThreePartStructure = true;
    if ((art === "an" && VOWEL_START_RE.test(adj)) || (art === "a" && CONSONANT_START_RE.test(adj))) {
      matchesAdjectiveInitial = true;
    }
    if (!KNOWN_PLURALS.has(noun) && !/(?:ies|ses|ches|shes|xes)$/.test(noun)) hasSingularFinalNoun = true;
  }
  return { hasThreePartStructure, matchesAdjectiveInitial, hasSingularFinalNoun };
}

export interface ConsonantYPluralAnalysis {
  readonly hasValidIesPlural: boolean;
  readonly avoidsWrongYPlural: boolean;
  readonly avoidsArticleBeforePlural: boolean;
}

/** تحلیل محور ۳ بازیابی: جمع بستن اسم مختوم به صامت + y با تبدیل به ies (مانند There are two families.). */
export function analyzeConsonantYPluralPhrase(text: string): ConsonantYPluralAnalysis {
  const words = extractWords(text);
  return {
    hasValidIesPlural: VALID_IES_PLURAL_RE.test(text),
    avoidsWrongYPlural: words.length >= 1 && !detectConsonantYNotChangedError(text),
    avoidsArticleBeforePlural: words.length >= 1 && !detectAAnBeforePluralError(text),
  };
}
