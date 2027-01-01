import type { DictEntry, Reading, VocabEntry } from "@/data/types";
import { resolveWordAtlasMedia } from "../word-atlas/resolver";
import { cleanHeadword, resolveBestPhonetic } from "../word-clean";
import { sanitizeMeaningFa } from "./meaning-hygiene";
import { buildEntryMatchPattern } from "./phrase-matcher";
import { resolveMissingPos } from "./pos-backfill";

export interface ResolvedBookDictionary {
  entries: DictEntry[];
  isSynthesizedFromVocab: boolean;
}

/**
 * استخراج حداکثر ۲ جملهٔ انگلیسی نمونه از ریدینگ‌های همان درس با تطبیق دقیق مرز واژه و صرف معتبر
 */
function findReadingExamples(
  word: string,
  lesson: number,
  readingsByLesson: Map<number, string[]>,
): string[] {
  const sentences = readingsByLesson.get(lesson);
  if (!sentences || sentences.length === 0) return [];
  const pattern = buildEntryMatchPattern(cleanHeadword(word) || word);
  if (!pattern) return [];

  const matched: string[] = [];
  for (const s of sentences) {
    if (pattern.regex.test(s)) {
      matched.push(s);
      if (matched.length >= 2) break;
    }
  }
  return matched;
}

/**
 * تشخیص این‌که آیا آرایهٔ دیکشنری از روی واژگان سنتز شده است (تعریف فارسی) یا دیکشنری اصلی EN-EN کتاب است
 */
export function isSynthesizedDictionaryList(dictionary: DictEntry[]): boolean {
  return dictionary.length > 0 && /[\u0600-\u06FF]/.test(dictionary[0]?.definition ?? "");
}

/**
 * یکپارچه‌سازی واژه‌نامهٔ محلی هر ۱۱ کتاب:
 * - اگر کتاب دارای `dictionary` چاپی باشد، آوانگارهای ناقص را با اطلس پالایش کرده و برمی‌گرداند.
 * - اگر `dictionary` کتاب خالی باشد (`collocations` و ۴ کتاب `hill-*`)،
 *   واژگان را با مثال‌های واقعی `readings` و آوانگار معتبر `WordAtlas` تبدیل می‌کند.
 */
export function resolveBookDictionaryEntries(
  dictionary: DictEntry[],
  vocab: VocabEntry[],
  readings: Reading[] = [],
): ResolvedBookDictionary {
  if (dictionary && dictionary.length > 0) {
    const cleaned = dictionary.map((d) => {
      const atlas = resolveWordAtlasMedia(d.word, { allowKeywordFallback: false });
      const phonetic = resolveBestPhonetic(d.word, d.phonetic, atlas?.phoneticUk, atlas?.phoneticUs);
      const pos = resolveMissingPos(d.word, d.pos);
      const isFaDef = /[\u0600-\u06FF]/.test(d.definition ?? "");
      const definition = isFaDef ? sanitizeMeaningFa(d.word, d.definition) : d.definition;
      if (phonetic === d.phonetic && pos === d.pos && definition === d.definition) return d;
      return { ...d, phonetic, pos, definition };
    });
    return {
      entries: cleaned,
      isSynthesizedFromVocab: isSynthesizedDictionaryList(cleaned),
    };
  }

  const readingsByLesson = new Map<number, string[]>();
  for (const r of readings) {
    const bucket = readingsByLesson.get(r.lesson) ?? [];
    for (const p of r.paragraphs) {
      const parts = p.en
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 12 && s.length <= 180);
      bucket.push(...parts);
    }
    readingsByLesson.set(r.lesson, bucket);
  }

  const seen = new Set<string>();
  const entries: DictEntry[] = [];

  for (const v of vocab) {
    const cleanWord = v.word.trim();
    if (!cleanWord) continue;
    const key = `${v.lesson}:${cleanWord.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const examples = findReadingExamples(cleanWord, v.lesson, readingsByLesson);
    const atlas = resolveWordAtlasMedia(cleanWord, { allowKeywordFallback: false });

    entries.push({
      word: cleanWord,
      phonetic: resolveBestPhonetic(cleanWord, v.phonetic, atlas?.phoneticUk, atlas?.phoneticUs),
      pos: resolveMissingPos(cleanWord, v.pos),
      definition: sanitizeMeaningFa(cleanWord, v.meaning),
      examples,
      lesson: v.lesson,
      lessonLabel: v.lessonLabel || `درس ${v.lesson.toLocaleString("fa-IR")}`,
    });
  }

  return { entries, isSynthesizedFromVocab: true };
}
