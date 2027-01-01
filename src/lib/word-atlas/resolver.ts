import { safeReadJson } from "../safe-json";
import type { CefrLevel, CollocationItem, WordFamilyItem } from "../dictionary/types";
import {
  ATLAS_CEFR_LEVELS, ATLAS_TOPIC_KEYS, ATLAS_TOPIC_LABELS_FA,
  CURATED_WORD_RELATIONS, LEMMA_TO_ATLAS_SLUG, WORD_ATLAS_CDN_BASE,
} from "./manifest";
import {
  buildAtlasCandidates, lemmatizeCandidates, toAtlasSlug,
  type AtlasMatchKind,
} from "./matcher";

export { lemmatizeCandidates, toAtlasSlug, type AtlasMatchKind };

export interface ResolveAtlasOptions {
  /** فعال‌سازی تطبیق کلیدواژه برای عبارات چندکلمه‌ای (پیش‌فرض true؛ در بازی‌های حدس واژه false) */
  allowKeywordFallback?: boolean;
}

export interface WordAtlasMediaMatch {
  atlasSlug: string; headword: string; imageUrl: string; thumbUrl: string;
  matchKind?: AtlasMatchKind; matchedToken?: string;
  cefr?: CefrLevel; topic?: string; topicFa?: string; phoneticUk?: string; phoneticUs?: string;
  synonyms: string[]; antonyms: string[]; wordFamily: WordFamilyItem[]; collocations: CollocationItem[];
  definitionsEn?: { pos: string; en: string }[]; examplesEn?: string[];
}

interface AtlasIndexRow {
  slug: string; word: string; ipa: string; cefr: CefrLevel; topic: string; hasImage: boolean; chunkIndex: number;
}

const CHUNK_CACHE_MAX = 40;
let atlasIndexMap: Map<string, AtlasIndexRow> | null = null;
let atlasIndexPromise: Promise<Map<string, AtlasIndexRow>> | null = null;
let atlasIndexVersion = 0;
const indexListeners = new Set<() => void>();
const chunkCache = new Map<number, Record<string, Record<string, unknown>>>();

export function subscribeWordAtlasIndex(cb: () => void): () => void {
  indexListeners.add(cb);
  return () => { indexListeners.delete(cb); };
}

export function getWordAtlasIndexVersion(): number {
  return atlasIndexVersion;
}

export function resetWordAtlasCacheForTest(): void {
  atlasIndexMap = null;
  atlasIndexPromise = null;
  atlasIndexVersion = 0;
  chunkCache.clear();
}

function setChunkCached(chunkIndex: number, entry: Record<string, Record<string, unknown>>): void {
  if (chunkCache.has(chunkIndex)) chunkCache.delete(chunkIndex);
  chunkCache.set(chunkIndex, entry);
  while (chunkCache.size > CHUNK_CACHE_MAX) {
    const oldest = chunkCache.keys().next().value;
    if (oldest === undefined) break;
    chunkCache.delete(oldest);
  }
}

export function buildAtlasUrls(slug: string): { imageUrl: string; thumbUrl: string } {
  return { imageUrl: `${WORD_ATLAS_CDN_BASE}/img/${slug}.webp`, thumbUrl: `${WORD_ATLAS_CDN_BASE}/thumb/${slug}.webp` };
}

/** تطبیق همگام چندلایه (exact -> lemma -> keyword)؛ پیش از لود ایندکس تنها مداخل معتبر مانیفست */
export function resolveWordAtlasMedia(
  rawWord: string,
  options?: ResolveAtlasOptions,
): WordAtlasMediaMatch | null {
  const allowKeyword = options?.allowKeywordFallback ?? true;
  const candidates = buildAtlasCandidates(rawWord, allowKeyword);
  if (candidates.length === 0) return null;

  for (const cand of candidates) {
    const curated = CURATED_WORD_RELATIONS[cand.term];
    const mappedSlug = !atlasIndexMap ? LEMMA_TO_ATLAS_SLUG[cand.term] : undefined;
    const indexHit = atlasIndexMap?.get(cand.term) ?? atlasIndexMap?.get(toAtlasSlug(cand.term));
    if (curated || mappedSlug || (indexHit && indexHit.hasImage)) {
      const slug = curated?.atlasSlug ?? mappedSlug ?? indexHit?.slug ?? toAtlasSlug(cand.term);
      const topic = curated?.topic ?? indexHit?.topic;
      const isExact = cand.kind === "exact";
      return {
        atlasSlug: slug, headword: cand.term, ...buildAtlasUrls(slug),
        matchKind: cand.kind,
        matchedToken: cand.kind === "keyword" ? cand.matchedToken ?? cand.term : undefined,
        cefr: isExact ? (curated?.cefr ?? indexHit?.cefr) : undefined,
        topic, topicFa: topic ? ATLAS_TOPIC_LABELS_FA[topic] : undefined,
        phoneticUk: isExact ? (curated?.uk ?? indexHit?.ipa) : undefined,
        phoneticUs: isExact ? (curated?.us ?? indexHit?.ipa) : undefined,
        synonyms: isExact ? (curated?.synonyms ?? []) : [],
        antonyms: isExact ? (curated?.antonyms ?? []) : [],
        wordFamily: isExact ? (curated?.wordFamily ?? []) : [],
        collocations: isExact ? (curated?.collocations ?? []) : [],
      };
    }
  }
  return null;
}

function awaitWithSignal<T>(promise: Promise<T>, fallback: T, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.resolve(fallback);
  return new Promise<T>((resolve) => {
    const onAbort = () => resolve(fallback);
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (val) => { signal.removeEventListener("abort", onAbort); resolve(val); },
      () => { signal.removeEventListener("abort", onAbort); resolve(fallback); },
    );
  });
}

/** بارگذاری تنبل و کش‌شدهٔ ایندکس ۷۲۹۸ واژهٔ Word Atlas با امکان Retry پس از خطای شبکه و جداسازی AbortSignal فراخواننده */
export async function ensureWordAtlasIndex(signal?: AbortSignal): Promise<Map<string, AtlasIndexRow>> {
  if (signal?.aborted) return new Map();
  if (atlasIndexMap) return atlasIndexMap;
  if (!atlasIndexPromise) {
    atlasIndexPromise = (async () => {
      const map = new Map<string, AtlasIndexRow>();
      try {
        const res = await fetch(`${WORD_ATLAS_CDN_BASE}/index.json`);
        if (!res.ok) { atlasIndexPromise = null; return map; }
        const data = await safeReadJson<{ words?: [string, string, string, string, number, number, number][] }>(res);
        if (!data) { atlasIndexPromise = null; return map; }
        (data.words ?? []).forEach((w, idx) => {
          const row: AtlasIndexRow = {
            slug: w[0], word: w[1].toLowerCase(), ipa: w[3] || "",
            cefr: ATLAS_CEFR_LEVELS[w[4]] ?? "B1", topic: ATLAS_TOPIC_KEYS[w[5]] ?? "daily",
            hasImage: (w[6] & 1) === 1, chunkIndex: Math.floor(idx / 100),
          };
          map.set(row.word, row);
          map.set(row.slug, row);
        });
        atlasIndexMap = map;
        atlasIndexVersion += 1;
        indexListeners.forEach((fn) => fn());
        return map;
      } catch {
        atlasIndexPromise = null;
        return map;
      }
    })();
  }
  return awaitWithSignal(atlasIndexPromise, new Map(), signal);
}

/** واکشی جزئیات کامل مدخل از چانک‌های Word Atlas (با کش LRU و AbortSignal) */
export async function fetchWordAtlasEntryDetails(
  rawWord: string,
  signal?: AbortSignal,
): Promise<Partial<WordAtlasMediaMatch> | null> {
  const index = await ensureWordAtlasIndex(signal);
  if (signal?.aborted) return null;
  const hit = lemmatizeCandidates(rawWord).map((c) => index.get(c) ?? index.get(toAtlasSlug(c))).find(Boolean);
  if (!hit) return null;
  try {
    if (!chunkCache.has(hit.chunkIndex)) {
      const r = await fetch(`${WORD_ATLAS_CDN_BASE}/entries/${hit.chunkIndex}.json`, signal ? { signal } : undefined);
      if (r.ok) {
        const parsed = await safeReadJson<Record<string, Record<string, unknown>> | Record<string, unknown>[]>(r);
        if (Array.isArray(parsed)) {
          const byKey: Record<string, Record<string, unknown>> = {};
          for (const item of parsed) {
            if (item && typeof item === "object") {
              const id = typeof item.id === "string" ? item.id : "";
              const w = typeof item.w === "string" ? item.w.toLowerCase() : "";
              if (id) byKey[id] = item;
              if (w) byKey[w] = item;
            }
          }
          setChunkCached(hit.chunkIndex, byKey);
        } else if (parsed && typeof parsed === "object") {
          setChunkCached(hit.chunkIndex, parsed);
        }
      }
    }
    const raw = chunkCache.get(hit.chunkIndex)?.[hit.slug] ?? chunkCache.get(hit.chunkIndex)?.[hit.word];
    if (!raw) return null;
    const isExactEntry = hit.word === toAtlasSlug(rawWord).replace(/-/g, " ") || hit.slug === toAtlasSlug(rawWord);
    const stripZh = (s: string) => s.split(/[｜|]/)[0].replace(/[\u4E00-\u9FFF]+/g, "").trim();
    return {
      phoneticUk: isExactEntry ? (typeof raw.uk === "string" ? raw.uk : hit.ipa) : undefined,
      phoneticUs: isExactEntry ? (typeof raw.us === "string" ? raw.us : hit.ipa) : undefined,
      synonyms: isExactEntry && Array.isArray(raw.syn) ? raw.syn.map((x) => stripZh(String(x))).filter(Boolean) : [],
      antonyms: isExactEntry && Array.isArray(raw.ant) ? raw.ant.map((x) => stripZh(String(x))).filter(Boolean) : [],
      collocations: isExactEntry && Array.isArray(raw.col) ? raw.col.map((x) => ({ phrase: stripZh(String(x)) })).filter((c) => c.phrase) : [],
    };
  } catch { return null; }
}
