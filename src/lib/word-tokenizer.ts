import type { DictEntry, IrregularVerb, VocabEntry, VocabWord } from "@/data/types";
import { expandHeadwordVariants, extractInlinePos } from "./word-clean";
import {
  buildIrregularVerbMap, CONTRACTIONS_AND_TITLES, generateMorphCandidates, type IrregularInflection,
} from "./word-lemmatizer";

export interface LookupMaps {
  dict: Map<string, DictEntry>;
  vocab: Map<string, VocabWord>;
  phrases: Set<string>;
  verbs: Map<string, IrregularInflection>;
}

export interface LookupHit {
  word: string;
  queriedForm?: string;
  grammarNote?: string;
  dict?: DictEntry;
  vocab?: VocabWord;
  related?: VocabWord[];
}

export interface WordSpan { raw: string; norm: string; start: number; end: number; }
export interface Segment { kind: "text" | "word"; raw: string; norm?: string; }

export function normalize(raw: string): string {
  return raw.replace(/[’‘]/g, "'").replace(/[^A-Za-z' \-]/g, "").trim().toLowerCase();
}

export function buildMaps(
  dictionary: DictEntry[], vocabList: VocabEntry[], irregularVerbs: IrregularVerb[] = [],
): LookupMaps {
  const dict = new Map<string, DictEntry>();
  const vocab = new Map<string, VocabWord>();
  const phrases = new Set<string>();
  const verbs = buildIrregularVerbMap(irregularVerbs);

  for (const d of dictionary) {
    for (const key of expandHeadwordVariants(d.word)) {
      if (!dict.has(key)) dict.set(key, d);
      if (key.includes(" ")) phrases.add(key);
    }
  }
  for (const v of vocabList) {
    const inferredPos = extractInlinePos(v.word, v.pos);
    const enriched: VocabWord = inferredPos && !v.pos ? { ...v, pos: inferredPos } : v;
    for (const key of expandHeadwordVariants(v.word)) {
      const prev = vocab.get(key);
      if (!prev) {
        vocab.set(key, enriched);
      } else if (prev.lesson === 0 && enriched.lesson > 0) {
        vocab.set(key, enriched);
      } else if (prev.lesson === enriched.lesson && prev.word !== enriched.word && !prev.meaning.includes(enriched.meaning)) {
        vocab.set(key, {
          ...prev,
          meaning: `${prev.meaning} / ${enriched.meaning}`,
          pos: [prev.pos, enriched.pos].filter(Boolean).join(" | ") || undefined,
        });
      }
      if (key.includes(" ")) phrases.add(key);
    }
  }
  return { dict, vocab, phrases, verbs };
}

let mapsCache: { dictionary: DictEntry[]; vocab: VocabEntry[]; verbs?: IrregularVerb[]; maps: LookupMaps } | null = null;

export function getLookupMaps(dictionary: DictEntry[], vocab: VocabEntry[], verbs?: IrregularVerb[]): LookupMaps {
  if (mapsCache && mapsCache.dictionary === dictionary && mapsCache.vocab === vocab && mapsCache.verbs === verbs) {
    return mapsCache.maps;
  }
  const maps = buildMaps(dictionary, vocab, verbs);
  mapsCache = { dictionary, vocab, verbs, maps };
  return maps;
}

export function lookup(maps: LookupMaps, norm: string): LookupHit {
  const directDict = maps.dict.get(norm);
  const directVocab = maps.vocab.get(norm);
  if (directDict || directVocab) return { word: norm, dict: directDict, vocab: directVocab };

  const contraction = CONTRACTIONS_AND_TITLES[norm];
  if (contraction) {
    const baseNorm = normalize(contraction.base.split("/")[0]);
    return {
      word: norm, queriedForm: contraction.base, grammarNote: contraction.grammarNote,
      dict: maps.dict.get(baseNorm),
      vocab: maps.vocab.get(baseNorm) ?? { word: contraction.base, meaning: contraction.meaning, lesson: 0, pos: contraction.pos },
    };
  }

  const irreg = maps.verbs.get(norm);
  if (irreg) {
    return {
      word: irreg.base, queriedForm: irreg.base !== norm ? norm : undefined, grammarNote: irreg.grammarNote,
      dict: maps.dict.get(irreg.base),
      vocab: maps.vocab.get(irreg.base) ?? { word: irreg.base, meaning: irreg.meaning, lesson: 0, pos: "v." },
    };
  }

  for (const cand of generateMorphCandidates(norm)) {
    const hitDict = maps.dict.get(cand.stem);
    const hitVocab = maps.vocab.get(cand.stem);
    if (hitDict || hitVocab) {
      return { word: cand.stem, queriedForm: norm, grammarNote: cand.grammarNote, dict: hitDict, vocab: hitVocab };
    }
    const candIrreg = maps.verbs.get(cand.stem);
    if (candIrreg) {
      return {
        word: candIrreg.base, queriedForm: norm, grammarNote: cand.grammarNote || candIrreg.grammarNote,
        dict: maps.dict.get(candIrreg.base),
        vocab: maps.vocab.get(candIrreg.base) ?? { word: candIrreg.base, meaning: candIrreg.meaning, lesson: 0, pos: "v." },
      };
    }
  }

  if (norm.length >= 3) {
    const re = new RegExp(`(^|\\s|[^a-z])${norm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|\\s|[^a-z])`);
    const related: VocabWord[] = [];
    for (const v of maps.vocab.values()) {
      if (related.length >= 5) break;
      if (re.test(normalize(v.word))) related.push(v);
    }
    if (related.length > 0) return { word: norm, related };
  }
  return { word: norm };
}

/** Checks whether a normalized token matches book vocabulary directly or via irregular/morphological stem. */
export function matchesVocabTarget(maps: LookupMaps, norm: string): boolean {
  if (!norm) return false;
  if (maps.vocab.has(norm)) return true;
  const irreg = maps.verbs.get(norm);
  if (irreg && maps.vocab.has(irreg.base)) return true;
  for (const cand of generateMorphCandidates(norm)) {
    if (maps.vocab.has(cand.stem)) return true;
    const candIrreg = maps.verbs.get(cand.stem);
    if (candIrreg && maps.vocab.has(candIrreg.base)) return true;
  }
  return false;
}

const WORD_RE = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;

export function extractWords(text: string, maps: LookupMaps): WordSpan[] {
  const words: WordSpan[] = [];
  for (const m of text.matchAll(WORD_RE)) {
    const start = m.index ?? 0;
    const raw = m[0];
    words.push({ raw, norm: normalize(raw), start, end: start + raw.length });
  }
  const merged: WordSpan[] = [];
  let i = 0;
  while (i < words.length) {
    const a = words[i];
    const b = words[i + 1];
    if (b && maps.phrases.has(`${a.norm} ${b.norm}`) && /^\s+$/.test(text.slice(a.end, b.start))) {
      merged.push({ raw: text.slice(a.start, b.end), norm: `${a.norm} ${b.norm}`, start: a.start, end: b.end });
      i += 2;
    } else {
      merged.push(a);
      i += 1;
    }
  }
  return merged;
}

export function segmentText(text: string, maps: LookupMaps): Segment[] {
  const words = extractWords(text, maps);
  const segs: Segment[] = [];
  let pos = 0;
  for (const w of words) {
    if (w.start > pos) segs.push({ kind: "text", raw: text.slice(pos, w.start) });
    segs.push({ kind: "word", raw: w.raw, norm: w.norm });
    pos = w.end;
  }
  if (pos < text.length) segs.push({ kind: "text", raw: text.slice(pos) });
  return segs;
}
