import { resolveExampleTranslationFa } from "@/data/dictionary-examples";
import type { BookData, DictEntry, VocabEntry } from "@/data/types";
import { cleanHeadword } from "../word-clean";
import { COLLOCATION_GLOSS_FA } from "./collocation-glosses";
import { resolveAnyExampleFa } from "./example-translation-resolver";

export interface DailyBookSpotlight {
  dateKey: string;
  bookId: string;
  word: string;
  phonetic?: string;
  meaningFa: string;
  exampleEn?: string;
  exampleFa?: string;
  collocationEn: string;
  collocationFa: string;
  lessonLabel?: string;
}

export interface DailySpotlightInput {
  bookId: string;
  entries: readonly DictEntry[];
  vocab: readonly VocabEntry[];
  bookData?: BookData;
  date?: Date | string;
}

const PERSIAN_RE = /[\u0600-\u06FF]/;
const COLLOCATION_ENTRIES = Object.entries(COLLOCATION_GLOSS_FA);

/** ساخت کلید تاریخ محلی YYYY-MM-DD (پایدار در طول کل روز بدون خطای نصفه‌شب UTC) */
export function formatLocalDateKey(date: Date | string = new Date()): string {
  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())) return date.trim();
  const d = typeof date === "string" ? new Date(date) : date;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** هش قطعی FNV-1a برای انتخاب یکنواخت بر اساس تاریخ روز و شناسهٔ کتاب */
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface SpotlightCandidate {
  word: string;
  norm: string;
  phonetic?: string;
  meaningFa: string;
  exampleEn?: string;
  exampleFa?: string;
  lessonLabel?: string;
}

function resolveCollocationForBook(
  chosenNorm: string,
  vocabNormSet: ReadonlySet<string>,
  vocab: readonly VocabEntry[],
  dateKey: string,
  bookId: string,
): { collocationEn: string; collocationFa: string } {
  // ۱) اولویت با هم‌آیند مستقیمِ خودِ واژهٔ انتخاب‌شده
  for (const [phrase, fa] of COLLOCATION_ENTRIES) {
    if (phrase.toLowerCase().split(/\s+/).includes(chosenNorm)) {
      return { collocationEn: phrase, collocationFa: fa };
    }
  }

  // ۲) اگر کتاب دارای عبارات چندکلمه‌ای است (به‌ویژه کتاب کالوکیشن)، از هم‌آیندهای همان کتاب انتخاب کن
  const bookPhrases = vocab.filter((v) => {
    const clean = (cleanHeadword(v.word) || v.word).trim();
    const parts = clean.split(/\s+/);
    return parts.length >= 2 && parts.length <= 4 && clean.toLowerCase() !== chosenNorm && Boolean(v.meaning?.trim());
  });
  if (bookPhrases.length > 0) {
    const picked = bookPhrases[hashSeed(`${dateKey}:${bookId}:book-collo`) % bookPhrases.length]!;
    return { collocationEn: (cleanHeadword(picked.word) || picked.word).trim(), collocationFa: picked.meaning.trim() };
  }

  // ۳) هم‌آیندهای بانک فارسی که یکی از واژگان آن در کتاب فعال وجود دارد
  const bookMatchedCollos = COLLOCATION_ENTRIES.filter(([phrase]) =>
    phrase.toLowerCase().split(/\s+/).some((tok) => tok.length >= 3 && vocabNormSet.has(tok)),
  );
  const pool = bookMatchedCollos.length > 0 ? bookMatchedCollos : COLLOCATION_ENTRIES;
  const [collocationEn, collocationFa] = pool[hashSeed(`${dateKey}:${bookId}:collo`) % pool.length]!;
  return { collocationEn, collocationFa };
}

/**
 * انتخابگر قطعی «واژه و هم‌آیند روز کتاب فعال»:
 * - در کل طول یک روز برای هر کتاب نتیجهٔ یکسان می‌دهد.
 * - در روز بعد به‌طور خودکار به واژهٔ جدید می‌رود.
 * - اولویت با واژگان دارای مثال دوزبانه (EN + FA) است.
 */
export function pickDailyBookSpotlight(input: DailySpotlightInput): DailyBookSpotlight | null {
  const dateKey = formatLocalDateKey(input.date);
  const vocabByNorm = new Map<string, VocabEntry>();
  const vocabNormSet = new Set<string>();
  for (const v of input.vocab) {
    const clean = (cleanHeadword(v.word) || v.word).trim();
    const norm = clean.toLowerCase();
    if (!norm) continue;
    vocabNormSet.add(norm);
    if (!vocabByNorm.has(norm)) vocabByNorm.set(norm, v);
  }

  const getFa = (en: string): string | undefined =>
    input.bookData ? resolveAnyExampleFa(en, input.bookData) : resolveExampleTranslationFa(en);

  const seen = new Set<string>();
  const tier1Bilingual: SpotlightCandidate[] = [];
  const tier2WithExample: SpotlightCandidate[] = [];
  const tier3AnyMeaning: SpotlightCandidate[] = [];

  const consider = (rawWord: string, phonetic: string | undefined, def: string | undefined, examples: readonly string[], lessonLabel?: string) => {
    const word = (cleanHeadword(rawWord) || rawWord).trim();
    const norm = word.toLowerCase();
    if (!word || !/[a-z]/i.test(word) || seen.has(norm)) return;
    seen.add(norm);

    const v = vocabByNorm.get(norm);
    const meaningFa = v?.meaning?.trim() || (def && PERSIAN_RE.test(def) ? def.trim() : "");
    if (!meaningFa) return;

    const allEx = [...examples, ...(v?.example ? [v.example] : [])].map((s) => s.trim()).filter((s) => s.length >= 10);
    let bestEn: string | undefined;
    let bestFa: string | undefined;
    for (const ex of allEx) {
      const fa = getFa(ex);
      if (fa) { bestEn = ex; bestFa = fa; break; }
      if (!bestEn) bestEn = ex;
    }

    const cand: SpotlightCandidate = { word, norm, phonetic: phonetic || v?.phonetic, meaningFa, exampleEn: bestEn, exampleFa: bestFa, lessonLabel: lessonLabel || v?.lessonLabel };
    if (bestEn && bestFa) tier1Bilingual.push(cand);
    else if (bestEn) tier2WithExample.push(cand);
    else tier3AnyMeaning.push(cand);
  };

  for (const d of input.entries) consider(d.word, d.phonetic, d.definition, d.examples, d.lessonLabel);
  for (const v of input.vocab) consider(v.word, v.phonetic, v.meaning, v.example ? [v.example] : [], v.lessonLabel);

  const pool = tier1Bilingual.length > 0 ? tier1Bilingual : tier2WithExample.length > 0 ? tier2WithExample : tier3AnyMeaning;
  if (pool.length === 0) return null;

  // استفاده از شمارهٔ روز (از مبدا epoch) + هش bookId برای تضمین تغییر در روزهای متوالی حتی در لیست‌های کوچک
  const dayOrdinal = Math.floor(Date.UTC(Number(dateKey.slice(0, 4)), Number(dateKey.slice(5, 7)) - 1, Number(dateKey.slice(8, 10))) / 86_400_000);
  const bookOffset = hashSeed(input.bookId) % pool.length;
  const chosen = pool[(dayOrdinal + bookOffset) % pool.length]!;
  const collo = resolveCollocationForBook(chosen.norm, vocabNormSet, input.vocab, dateKey, input.bookId);

  return {
    dateKey,
    bookId: input.bookId,
    word: chosen.word,
    phonetic: chosen.phonetic,
    meaningFa: chosen.meaningFa,
    exampleEn: chosen.exampleEn,
    exampleFa: chosen.exampleFa,
    collocationEn: collo.collocationEn,
    collocationFa: collo.collocationFa,
    lessonLabel: chosen.lessonLabel,
  };
}
