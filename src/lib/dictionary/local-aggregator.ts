import { BOOKS, loadBookData } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import { cleanHeadword, expandHeadwordVariants, extractInlinePos, resolveBestPhonetic } from "../word-clean";
import { ensureWordAtlasIndex, lemmatizeCandidates, resolveWordAtlasMedia } from "../word-atlas/resolver";
import { formatBookBadgeLabel } from "./book-labels";
import { readPrebuiltServerIndex } from "./compact-index-server";
import { mergeCoreLayerIntoIndex } from "./core-layer";
import { fastSuggestDictionaryWords, getFastSuggestIndex, resetFastSuggestCache } from "./fast-suggest-index";
import { enrichAggregatedIndex, enrichLiveLookupEntry } from "./local-aggregator-enrich";
import { PERSIAN_RE, normFa, normalizeFaDisplay, posFamilyOf, suggestFromIndex, type AggregatedIndex } from "./local-aggregator-suggest";
import type { BookWordOccurrence, DictSense, DictSuggestionItem, IrregularVerbForms, UniversalDictEntry } from "./types";

interface GlobalDictCache { index: AggregatedIndex | null; promise: Promise<AggregatedIndex> | null; warmup: Promise<void> | null; }
const g = globalThis as typeof globalThis & { __visionOneUniversalDict?: GlobalDictCache };
const store: GlobalDictCache = (g.__visionOneUniversalDict ??= { index: null, promise: null, warmup: null });

export function resetLocalUniversalIndexCache(): void {
  store.index = null; store.promise = null; store.warmup = null;
  resetFastSuggestCache();
}
export const isLocalUniversalIndexReady = (): boolean => store.index !== null;

const lessonLabelOf = (lesson: number) => (lesson === 0 ? "مرور پایه" : `درس ${lesson.toLocaleString("fa-IR")}`);

function ensureEntry(map: Map<string, UniversalDictEntry>, headword: string): UniversalDictEntry {
  const existing = map.get(headword);
  if (existing) return existing;
  const atlas = resolveWordAtlasMedia(headword, { allowKeywordFallback: false });
  const created: UniversalDictEntry = {
    headword, phoneticUk: atlas?.phoneticUk, phoneticUs: atlas?.phoneticUs, cefr: atlas?.cefr, topic: atlas?.topicFa,
    senses: [], synonyms: [...(atlas?.synonyms ?? [])], antonyms: [...(atlas?.antonyms ?? [])],
    collocations: [...(atlas?.collocations ?? [])], wordFamily: [...(atlas?.wordFamily ?? [])],
    bookOccurrences: [], imageUrl: atlas?.imageUrl, thumbUrl: atlas?.thumbUrl, source: "local",
  };
  map.set(headword, created);
  return created;
}

function mergeSense(entry: UniversalDictEntry, incoming: DictSense): void {
  const pos = incoming.pos || "word";
  const rawDef = incoming.definitionEn.trim();
  const defIsFa = Boolean(rawDef && PERSIAN_RE.test(rawDef));
  const fa = incoming.meaningFa ? normalizeFaDisplay(incoming.meaningFa) : defIsFa ? normalizeFaDisplay(rawDef) : "";
  const def = defIsFa ? "" : rawDef;
  if (!fa && !def) return;
  const inFam = posFamilyOf(pos);
  const exact = entry.senses.find(
    (s) => (fa && normFa(s.meaningFa) === normFa(fa)) || (def && s.definitionEn.toLowerCase() === def.toLowerCase()),
  );
  const match = exact ?? entry.senses.find((s) => {
    const exFam = posFamilyOf(s.pos);
    if (inFam && exFam && inFam !== exFam) return false;
    return Boolean((fa && !s.meaningFa && s.definitionEn) || (def && !s.definitionEn && s.meaningFa));
  });
  if (match) {
    if (!match.meaningFa && fa) match.meaningFa = fa;
    if (!match.definitionEn && def) match.definitionEn = def;
    if (match.pos === "word" && pos !== "word") match.pos = pos;
    for (const ex of incoming.examples) { if (ex.en && !match.examples.some((e) => e.en === ex.en)) match.examples.push(ex); }
    return;
  }
  entry.senses.push({ pos, meaningFa: fa, definitionEn: def, examples: [...incoming.examples] });
}

function addOccurrence(entry: UniversalDictEntry, occ: BookWordOccurrence): void {
  if (!entry.bookOccurrences.some((o) => o.bookId === occ.bookId && o.lessonLabel === occ.lessonLabel)) entry.bookOccurrences.push(occ);
}

async function buildUniversalIndex(): Promise<AggregatedIndex> {
  const entries = new Map<string, UniversalDictEntry>();
  const aliases = new Map<string, string>();
  const irregularToBase = new Map<string, string>();
  const [loaded] = await Promise.all([
    Promise.all(BOOKS.map(async (meta) => ({ meta, data: await loadBookData(meta.id as BookId) }))),
    Promise.race([ensureWordAtlasIndex().catch(() => undefined), new Promise<void>((r) => setTimeout(r, 800))]),
  ]);

  for (const { meta, data } of loaded) {
    if (!data) continue;
    const badge = formatBookBadgeLabel(meta.id, meta.title);
    for (const v of data.vocab.all) {
      const head = cleanHeadword(v.word);
      if (!head) continue;
      const entry = ensureEntry(entries, head);
      const pos = extractInlinePos(v.word, v.pos) ?? "word";
      const ipa = resolveBestPhonetic(head, v.phonetic, entry.phoneticUk, entry.phoneticUs);
      if (ipa && !entry.phoneticUk) entry.phoneticUk = ipa;
      const meaningFa = normalizeFaDisplay(v.meaning);
      if (!entry.topic && v.lessonLabel?.includes("—")) entry.topic = v.lessonLabel.split("—")[1]?.trim() || undefined;
      mergeSense(entry, { pos, meaningFa, definitionEn: "", examples: v.example ? [{ en: v.example }] : [] });
      addOccurrence(entry, { bookId: meta.id, bookTitle: badge, gradeLabel: badge, lessonLabel: lessonLabelOf(v.lesson), meaningFa, pos });
      for (const variant of expandHeadwordVariants(v.word)) if (variant !== head && !aliases.has(variant)) aliases.set(variant, head);
    }

    for (const d of data.dictionary) {
      const head = cleanHeadword(d.word);
      if (!head) continue;
      const entry = ensureEntry(entries, head);
      const ipa = resolveBestPhonetic(head, d.phonetic, entry.phoneticUk, entry.phoneticUs);
      if (ipa && !entry.phoneticUk) entry.phoneticUk = ipa;
      const isFaDef = PERSIAN_RE.test(d.definition);
      mergeSense(entry, {
        pos: d.pos || "word", meaningFa: isFaDef ? d.definition : "",
        definitionEn: isFaDef ? "" : d.definition, examples: (d.examples ?? []).slice(0, 2).map((en) => ({ en })),
      });
    }

    for (const verb of data.verbs) {
      const base = cleanHeadword(verb.base);
      if (!base) continue;
      const entry = ensureEntry(entries, base);
      const meaningFa = normalizeFaDisplay(verb.meaning);
      const forms: IrregularVerbForms = { base, past: verb.past, participle: verb.participle, meaningFa };
      if (!entry.irregularForms) entry.irregularForms = forms;
      mergeSense(entry, { pos: "v.", meaningFa, definitionEn: "", examples: [] });
      for (const rawForm of [verb.base, verb.past, verb.participle]) {
        for (const piece of rawForm.split(/[\/,]/)) {
          const normForm = cleanHeadword(piece);
          if (normForm) irregularToBase.set(normForm, base);
        }
      }
    }
  }

  mergeCoreLayerIntoIndex(entries, ensureEntry);
  const sources = loaded.filter((x) => x.data).map((x) => ({
    title: formatBookBadgeLabel(x.meta.id, x.meta.title), readings: x.data!.readings, conversations: x.data!.conversations, grammarLessons: x.data!.grammar?.lessons ?? [],
  }));
  enrichAggregatedIndex(entries, sources);
  return { entries, aliases, irregularToBase, list: [...entries.values()] };
}

export const buildFreshLocalUniversalIndex = buildUniversalIndex;

async function getIndex(): Promise<AggregatedIndex> {
  if (store.index) return store.index;
  store.promise ??= (async () => {
    const idx = (await readPrebuiltServerIndex()) ?? (await buildUniversalIndex());
    store.index = idx;
    return idx;
  })();
  return store.promise;
}

/** گرم‌سازی تنبل پس‌زمینه برای حذف تأخیر Cold Start در سرور */
export function warmupLocalUniversalIndex(): Promise<void> {
  if (store.index) return Promise.resolve();
  store.warmup ??= (async () => {
    try { await getFastSuggestIndex(); await getIndex(); } catch { /* noop */ }
  })();
  return store.warmup;
}

export async function lookupLocalUniversalEntry(rawQuery: string): Promise<UniversalDictEntry | null> {
  const q = rawQuery.trim();
  if (!q) return null;
  const idx = await getIndex();

  if (PERSIAN_RE.test(q)) {
    const target = normFa(q);
    return (
      idx.list.find((e) => e.senses.some((s) => normFa(s.meaningFa) === target)) ??
      idx.list.find((e) => e.senses.some((s) => normFa(s.meaningFa).includes(target))) ??
      null
    );
  }

  const clean = cleanHeadword(q) || q.toLowerCase();
  const irregBase = idx.irregularToBase.get(clean);
  if (irregBase) return idx.entries.get(irregBase) ?? null;

  const direct = idx.entries.get(clean) ?? idx.entries.get(idx.aliases.get(clean) ?? "");
  if (direct) return direct;

  for (const lemma of lemmatizeCandidates(clean)) {
    const hit = idx.entries.get(lemma) ?? idx.entries.get(idx.aliases.get(lemma) ?? "") ?? idx.entries.get(idx.irregularToBase.get(lemma) ?? "");
    if (hit) return hit;
  }
  return null;
}

export async function suggestDictionaryWords(rawQuery: string, limit = 8): Promise<DictSuggestionItem[]> {
  if (store.index) return suggestFromIndex(store.index, rawQuery, limit);
  const res = await fastSuggestDictionaryWords(rawQuery, limit);
  const t = setTimeout(() => { void warmupLocalUniversalIndex(); }, 0);
  if (typeof t === "object" && "unref" in t) t.unref();
  return res;
}

export async function listLocalUniversalEntries(): Promise<UniversalDictEntry[]> { return (await getIndex()).list; }
export async function enrichEntryWithLocalIndex(entry: UniversalDictEntry): Promise<UniversalDictEntry> { return enrichLiveLookupEntry(entry, (await getIndex()).entries); }
