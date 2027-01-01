import type { BookData, BookId } from "@/data/books/types";
import { CORE_DICTIONARY_WORDS } from "@/data/dictionary-core";
import type { DictEntry, Reading, VocabEntry } from "@/data/types";
import { resolveBookConversations } from "./conversation-synthesizer";
import { resolveBookDictionaryEntries } from "./dictionary/book-dict-fallback";
import { buildEntryMatchPattern } from "./dictionary/phrase-matcher";
import { filterGrammarLessons, resolveBookGrammar, resolveBookVerbs } from "./grammar-verbs-synthesizer";
import { resolveWordAtlasMedia } from "./word-atlas/resolver";
import { cleanHeadword, resolveBestPhonetic } from "./word-clean";

const VERIFIED_IPA_MAP: Record<string, string> = {
  abandon: "əˈbændən", ability: "əˈbɪləti", abroad: "əˈbrɔːd", accept: "əkˈsept", achieve: "əˈtʃiːv",
  actually: "ˈæktʃuəli", ancient: "ˈeɪnʃənt", anxious: "ˈæŋkʃəs", attention: "əˈtenʃən", behavior: "bɪˈheɪvjər",
  carefully: "ˈkeəfəli", certainly: "ˈsɜːtnli", comfortable: "ˈkʌmftəbl", culture: "ˈkʌltʃər", dangerous: "ˈdeɪndʒərəs",
  decision: "dɪˈsɪʒən", delicious: "dɪˈlɪʃəs", different: "ˈdɪfrənt", difficult: "ˈdɪfɪkəlt", education: "ˌedʒuˈkeɪʃən",
  environment: "ɪnˈvaɪrənmənt", especially: "ɪˈspeʃəli", experience: "ɪkˈspɪəriəns", favorite: "ˈfeɪvərɪt", foreign: "ˈfɒrən",
  future: "ˈfjuːtʃər", government: "ˈɡʌvənmənt", healthy: "ˈhelθi", important: "ɪmˈpɔːtnt", information: "ˌɪnfəˈmeɪʃən",
  interest: "ˈɪntrəst", knowledge: "ˈnɒlɪdʒ", language: "ˈlæŋɡwɪdʒ", laughter: "ˈlɑːftər", immediately: "ɪˈmiːdiətli",
  medicine: "ˈmedsn", mountain: "ˈmaʊntən", natural: "ˈnætʃrəl", necessary: "ˈnesəsəri", neighbor: "ˈneɪbər",
  nature: "ˈneɪtʃər", patient: "ˈpeɪʃnt", pleasure: "ˈpleʒər", popular: "ˈpɒpjələr", possible: "ˈpɒsəbl",
  practice: "ˈpræktɪs", pressure: "ˈpreʃər", promise: "ˈprɒmɪs", protect: "prəˈtekt", question: "ˈkwestʃən",
  quickly: "ˈkwɪkli", quietly: "ˈkwaɪətli", receive: "rɪˈsiːv", remember: "rɪˈmembər", respect: "rɪˈspekt",
  science: "ˈsaɪəns", scientist: "ˈsaɪəntɪst", serious: "ˈsɪəriəs", special: "ˈspeʃl", stomach: "ˈstʌmək",
  straight: "streɪt", strength: "streŋθ", suddenly: "ˈsʌdənli", suggest: "səˈdʒest", surprise: "səˈpraɪz",
  temperature: "ˈtemprətʃər", terrible: "ˈterəbl", through: "θruː", thought: "θɔːt", together: "təˈɡeðər",
  tomorrow: "təˈmɒrəʊ", treasure: "ˈtreʒər", usually: "ˈjuːʒuəli", valuable: "ˈvæljuəbl", village: "ˈvɪlɪdʒ",
  weather: "ˈweðər", wonderful: "ˈwʌndəfl",
};

let coreIpaIndex: Map<string, string> | null = null;
function getCoreIpa(head: string): string {
  if (!coreIpaIndex) {
    coreIpaIndex = new Map();
    for (const c of CORE_DICTIONARY_WORDS) {
      const k = c.headword.trim().toLowerCase();
      const ipa = (c.uk || c.us || "").trim();
      if (k && ipa && !coreIpaIndex.has(k)) coreIpaIndex.set(k, ipa);
    }
  }
  return coreIpaIndex.get(head) ?? "";
}

/** بازیابی آوانگاری معتبر IPA صرفاً از منابع تأییدشده (WordAtlas / لایهٔ هسته / جدول استاندارد) — بدون ساخت تلفظ جعلی */
export function synthesizeEnglishIpa(word: string): string {
  const head = (cleanHeadword(word) || word).trim().toLowerCase();
  if (!head || head.includes(" ")) return "";
  const atlas = resolveWordAtlasMedia(head, { allowKeywordFallback: false });
  const atlasIpa = (atlas?.phoneticUk || atlas?.phoneticUs || "").trim();
  if (atlasIpa) return atlasIpa;
  const coreIpa = getCoreIpa(head);
  if (coreIpa) return coreIpa;
  const known = VERIFIED_IPA_MAP[head];
  return known ? `/${known}/` : "";
}

interface IndexedReadingSentences {
  byToken: Map<string, Array<{ lesson: number; text: string }>>;
  all: Array<{ lesson: number; text: string }>;
}

const TOKEN_SCAN_RE = /[a-z]+(?:['-][a-z]+)*/g;

function indexReadingSentences(readings: Reading[]): IndexedReadingSentences {
  const byToken = new Map<string, Array<{ lesson: number; text: string }>>();
  const all: Array<{ lesson: number; text: string }> = [];
  for (const r of readings) {
    for (const p of r.paragraphs) {
      for (const s of p.en.split(/(?<=[.!?])\s+/)) {
        const text = s.trim();
        if (text.length < 18 || text.length > 150) continue;
        const item = { lesson: r.lesson, text };
        all.push(item);
        const toks = new Set(text.toLowerCase().match(TOKEN_SCAN_RE) ?? []);
        for (const tok of toks) {
          if (tok.length < 2) continue;
          const keys = [tok, tok.replace(/(?:ies|es|ed|ing|s)$/, "")].filter((k) => k.length >= 2);
          for (const k of keys) {
            let bucket = byToken.get(k);
            if (!bucket) { bucket = []; byToken.set(k, bucket); }
            if (bucket.length < 160 && bucket[bucket.length - 1] !== item) bucket.push(item);
          }
        }
      }
    }
  }
  return { byToken, all };
}

/** استخراج جملهٔ مثال طبیعی از دیکشنری یا متن‌های همان کتاب با تطبیق دقیق مرز واژه (بدون تطبیق زیررشته‌ای غلط) */
export function findContextualExample(
  word: string,
  lesson: number,
  readings: Reading[],
  dictMap: Map<string, DictEntry>,
  _pos?: string,
  preindexed?: IndexedReadingSentences,
): string {
  const head = (cleanHeadword(word) || word).trim();
  const lower = head.toLowerCase();
  const dictHit = dictMap.get(lower);
  if (dictHit && dictHit.examples.length > 0 && dictHit.examples[0].trim()) {
    return dictHit.examples[0].trim();
  }

  const pattern = buildEntryMatchPattern(head);
  if (!pattern) return "";

  const idx = preindexed ?? indexReadingSentences(readings);
  const candidates = idx.byToken.get(pattern.anchorToken) ?? idx.byToken.get(pattern.anchorToken.replace(/(?:ies|es|ed|ing|s)$/, ""));
  if (!candidates || candidates.length === 0) return "";

  for (const item of candidates) {
    if (item.lesson === lesson && pattern.regex.test(item.text)) return item.text;
  }
  for (const item of candidates) {
    if (item.lesson !== lesson && pattern.regex.test(item.text)) return item.text;
  }
  return "";
}

export function enrichVocabEntries(entries: VocabEntry[], readings: Reading[], dictionary: DictEntry[]): VocabEntry[] {
  const dictMap = new Map<string, DictEntry>();
  for (const d of dictionary) {
    const key = (cleanHeadword(d.word) || d.word).toLowerCase();
    if (key && !dictMap.has(key)) dictMap.set(key, d);
  }
  const preindexed = indexReadingSentences(readings);

  return entries.map((entry) => {
    const head = (cleanHeadword(entry.word) || entry.word).toLowerCase();
    const dictHit = dictMap.get(head);
    const atlas = resolveWordAtlasMedia(entry.word, { allowKeywordFallback: false });

    const phonetic =
      resolveBestPhonetic(
        entry.word,
        entry.phonetic?.trim() || dictHit?.phonetic?.trim(),
        atlas?.phoneticUk,
        atlas?.phoneticUs,
      ) || synthesizeEnglishIpa(entry.word);

    const example =
      entry.example?.trim() ||
      findContextualExample(entry.word, entry.lesson, readings, dictMap, entry.pos, preindexed);

    if (phonetic === (entry.phonetic ?? "") && example === (entry.example ?? "")) return entry;
    return { ...entry, phonetic, example };
  });
}

export function enrichBookData(bookId: BookId, book: BookData): BookData {
  const enrichedAll = enrichVocabEntries(book.vocab.all, book.readings, book.dictionary);
  const byLesson = new Map<number, VocabEntry[]>();
  for (const item of enrichedAll) {
    const list = byLesson.get(item.lesson) ?? [];
    list.push(item);
    byLesson.set(item.lesson, list);
  }

  const resolvedGrammar = resolveBookGrammar(bookId, book.grammar.lessons, book.chapters);
  const resolvedVerbs = resolveBookVerbs(book.verbs);
  const resolvedConvs = resolveBookConversations(book.conversations, book.readings);
  const resolvedDict = resolveBookDictionaryEntries(book.dictionary, enrichedAll, book.readings);

  const chapters = book.chapters.map((ch) => {
    if (ch.grammarTopics && ch.grammarTopics.length > 0) return ch;
    const chLessons = filterGrammarLessons(resolvedGrammar.lessons, ch.id, bookId, book.chapters);
    return { ...ch, grammarTopics: chLessons.map((g) => g.titleFa) };
  });

  return {
    ...book,
    chapters,
    conversations: resolvedConvs.conversations,
    dictionary: resolvedDict.entries,
    stats: {
      ...book.stats,
      words: enrichedAll.length,
      grammarLessons: resolvedGrammar.lessons.length,
      verbs: resolvedVerbs.verbs.length,
      conversations: resolvedConvs.conversations.length,
      dictionary: resolvedDict.entries.length,
      dictEntries: resolvedDict.entries.length,
    },
    vocab: {
      ...book.vocab,
      all: enrichedAll,
      ofLesson: (lesson: number) => byLesson.get(lesson) ?? [],
    },
    grammar: {
      lessons: resolvedGrammar.lessons,
      ofLesson: (lesson: number) => filterGrammarLessons(resolvedGrammar.lessons, lesson, bookId, chapters),
    },
    verbs: resolvedVerbs.verbs,
  };
}
