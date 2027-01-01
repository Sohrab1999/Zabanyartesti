/**
 * تحلیلگر خالص الفبای انگلیسی، ۵ حرف صدادار و قواعد بزرگ‌نویسی پایه هفتم (`grade-7:g7-0-1`).
 * ۱۰۰٪ آفلاین و بدون هیچ وابستگی به React، DOM یا localStorage.
 */

import { normalizeApostrophesAndSpaces } from "./normalizer";

/** پنج حرف صدادار رسمی منبع (`src/data/grade-7/grammar.ts` خط ۳۱) */
export const ENGLISH_VOWELS = ["a", "e", "i", "o", "u"] as const;

export type ProperNounCategory = "person" | "place" | "language" | "month";

export interface ProperNounEntry {
  readonly canonical: string;
  readonly category: ProperNounCategory;
}

function makeEntries(category: ProperNounCategory, names: readonly string[]): ProperNounEntry[] {
  return names.map((canonical) => ({ canonical, category }));
}

/**
 * واژگان اسامی خاص ۴ دستهٔ رسمی منبع (`Ali, Hassan, Iran, Khorasan, Asia, Persian, Mehr`)
 * به‌همراه اسامی پرکاربرد پایه هفتم (Prospect 1) برای تشخیص خطای کوچک‌نویسی.
 */
export const PROPER_NOUN_LEXICON: readonly ProperNounEntry[] = [
  ...makeEntries("person", ["Ali", "Hassan", "Sara", "Reza", "Mina", "Ahmad", "Erfan", "Parham", "Narges", "Omid"]),
  ...makeEntries("place", ["Iran", "Khorasan", "Asia", "Tehran", "Shiraz", "Mashhad", "Tabriz", "Isfahan", "Europe", "Africa"]),
  ...makeEntries("language", ["Persian", "English", "Arabic", "French"]),
  ...makeEntries("month", ["Mehr", "Aban", "Azar", "Bahman", "Farvardin"]),
];

const PROPER_BY_LOWER = new Map<string, ProperNounEntry>(
  PROPER_NOUN_LEXICON.map((entry) => [entry.canonical.toLowerCase(), entry]),
);

const ENGLISH_WORD_RE = /[A-Za-z]+(?:'[A-Za-z]+)?/g;

export type AlphabetRetrievalAxis =
  | "g7-0-1-fix-proper-sentence"
  | "g7-0-1-capital-sentence";

export interface AlphabetSentenceAnalysis {
  readonly cleaned: string;
  readonly words: readonly string[];
  readonly startsWithCapital: boolean;
  readonly lowercaseProperNouns: readonly ProperNounEntry[];
  readonly capitalizedProperNouns: readonly ProperNounEntry[];
  readonly hasAllCapsWord: boolean;
}

/** تشخیص شروع جمله با حرف کوچک انگلیسی (`g7-0-1-missing-capital-start`) */
export function detectMissingCapitalStart(text: string): boolean {
  const cleaned = normalizeApostrophesAndSpaces(text);
  return /^[a-z]/.test(cleaned);
}

/** استخراج فهرست اسامی خاص ۴ دستهٔ منبع که به‌اشتباه با حرف کوچک نوشته شده‌اند */
export function detectLowercaseProperNoun(text: string): readonly ProperNounEntry[] {
  const cleaned = normalizeApostrophesAndSpaces(text);
  const words = cleaned.match(ENGLISH_WORD_RE) ?? [];
  const hits: ProperNounEntry[] = [];
  const seen = new Set<string>();
  for (const word of words) {
    const entry = PROPER_BY_LOWER.get(word.toLowerCase());
    if (!entry) continue;
    if (/^[a-z]/.test(word) && !seen.has(entry.canonical)) {
      hits.push(entry);
      seen.add(entry.canonical);
    }
  }
  return hits;
}

/** تحلیل ساختاری یک جملهٔ انگلیسی از نظر بزرگ‌نویسی ابتدا و اسامی خاص */
export function analyzeAlphabetSentence(text: string): AlphabetSentenceAnalysis {
  const cleaned = normalizeApostrophesAndSpaces(text);
  const words = cleaned.match(ENGLISH_WORD_RE) ?? [];
  const startsWithCapital = /^[A-Z]/.test(cleaned);
  const lowercaseProperNouns: ProperNounEntry[] = [];
  const capitalizedProperNouns: ProperNounEntry[] = [];
  const seenLower = new Set<string>();
  const seenCap = new Set<string>();

  for (const word of words) {
    const entry = PROPER_BY_LOWER.get(word.toLowerCase());
    if (!entry) continue;
    if (word === entry.canonical) {
      if (!seenCap.has(entry.canonical)) {
        capitalizedProperNouns.push(entry);
        seenCap.add(entry.canonical);
      }
    } else if (/^[a-z]/.test(word) && !seenLower.has(entry.canonical)) {
      lowercaseProperNouns.push(entry);
      seenLower.add(entry.canonical);
    }
  }

  const hasAllCapsWord = words.some((w) => w.length >= 2 && w === w.toUpperCase());
  return {
    cleaned,
    words,
    startsWithCapital,
    lowercaseProperNouns,
    capitalizedProperNouns,
    hasAllCapsWord,
  };
}

/** اعتبارسنجی سریع جملهٔ بازیابی برای هر دو محور مبحث `g7-0-1` */
export function detectValidAlphabetRetrievalSentence(
  text: string,
  axis: AlphabetRetrievalAxis,
): boolean {
  const info = analyzeAlphabetSentence(text);
  if (axis === "g7-0-1-fix-proper-sentence") {
    const stripped = info.cleaned.replace(/[.!?]+$/, "");
    return stripped === "Sara was born in Mehr in Mashhad";
  }
  const hasMidProper = info.words.slice(1).some((w) => /^[A-Z][a-z]+$/.test(w));
  return (
    info.words.length >= 3 &&
    info.startsWithCapital &&
    !info.hasAllCapsWord &&
    info.lowercaseProperNouns.length === 0 &&
    (info.capitalizedProperNouns.length > 0 || hasMidProper)
  );
}
