import type { Reading } from "@/data/types";
import { resolveExampleTranslationFa } from "@/data/dictionary-examples";
import { collectBookBilingualCorpus, normalizeExampleKey, type BilingualSentenceRecord, type BookEnrichmentSource } from "./bilingual-corpus";
import { applyCuratedBilingualExamples } from "./bilingual-example-bank";
import { applyCefrAndTopicFallback } from "./cefr-topic-resolver";
import { enrichEntryCollocations } from "./collocation-glosses";
import { applyLexicalRichness } from "./lexical-richness";
import { PERSIAN_RE } from "./local-aggregator-suggest";
import { applyEntryMeaningHygiene } from "./meaning-hygiene";
import { applyPedagogicalNote, formatPosContextFa } from "./pedagogical-notes";
import { buildEntryMatchPattern, buildVerbLookupMaps, expandIndexTokenKeys } from "./phrase-matcher";
import { applyEntryPosBackfill } from "./pos-backfill";
import { populateRelatedPhrases } from "./related-phrases";
import { populateEntryRelationGlosses } from "./relation-gloss-lexicon";
import { alignExamplesToSensePos, consolidateEntrySenses, isNearDuplicateSentence, normalizeEntryDialectPhonetics } from "./sense-consolidator";
import type { DictSense, DictSenseExample, UniversalDictEntry } from "./types";

const MAX_BUCKET_SIZE = 260;

/** استخراج مثال‌های دوزبانهٔ واقعی از آرایهٔ readings یک کتاب (تک‌واژه و عبارت چندکلمه‌ای) */
export function extractReadingBilingualExamples(
  readings: Reading[],
  bookTitle: string,
  headword: string,
  max = 2,
): DictSenseExample[] {
  const match = buildEntryMatchPattern(headword);
  if (!match) return [];
  const { indexable } = collectBookBilingualCorpus([{ title: bookTitle, readings }]);
  const seen = new Set<string>();
  const results: DictSenseExample[] = [];
  for (const rec of indexable) {
    if (seen.has(rec.normEn) || !match.regex.test(rec.en)) continue;
    seen.add(rec.normEn);
    results.push({ en: rec.en, fa: rec.fa, sourceLabel: rec.sourceLabel });
    if (results.length >= max) break;
  }
  return results;
}

/** حذف مثال‌های تکراری و شبه‌تکراری درون یک مدخل با حفظ ترجمه و منبع */
export function deduplicateEntryExamples(entry: UniversalDictEntry): void {
  const kept = new Map<string, DictSenseExample>();
  for (const sense of entry.senses) {
    const next: DictSenseExample[] = [];
    for (const ex of sense.examples) {
      const key = normalizeExampleKey(ex.en);
      if (!key) continue;
      const existing = kept.get(key) ?? [...kept.values()].find((k) => isNearDuplicateSentence(k.en, ex.en));
      if (existing) {
        if (!existing.fa && ex.fa) existing.fa = ex.fa;
        if (!existing.sourceLabel && ex.sourceLabel) existing.sourceLabel = ex.sourceLabel;
        continue;
      }
      kept.set(key, ex);
      next.push(ex);
    }
    next.sort((a, b) => Number(Boolean(b.fa)) - Number(Boolean(a.fa)));
    sense.examples = next;
  }
}

function recordQualityRank(rec: BilingualSentenceRecord): number {
  const idealLen = rec.en.length >= 22 && rec.en.length <= 135 ? 1 : 0;
  const pureEn = PERSIAN_RE.test(rec.en) ? -3 : 0;
  return (rec.fa ? 10 : 0) + rec.priority + idealLen + pureEn;
}

function backfillExactTranslations(
  entries: Map<string, UniversalDictEntry>,
  exactFaByNorm: Map<string, { fa: string; sourceLabel?: string }>,
): void {
  const allExamples = [...entries.values()].flatMap((e) => e.senses.flatMap((s) => s.examples));
  for (const ex of allExamples) {
    if (!ex.fa) continue;
    const key = normalizeExampleKey(ex.en);
    if (key && !exactFaByNorm.has(key)) exactFaByNorm.set(key, { fa: ex.fa, sourceLabel: ex.sourceLabel });
  }
  for (const ex of allExamples) {
    const hit = exactFaByNorm.get(normalizeExampleKey(ex.en));
    if (hit) {
      if (!ex.fa) ex.fa = hit.fa;
      if (!ex.sourceLabel && hit.sourceLabel) ex.sourceLabel = hit.sourceLabel;
    } else if (!ex.fa) {
      ex.fa = resolveExampleTranslationFa(ex.en);
    }
  }
}

function buildTokenBucketIndex(records: BilingualSentenceRecord[], formToBase: Map<string, string>) {
  const byToken = new Map<string, BilingualSentenceRecord[]>();
  const seen = new Map<string, Set<string>>();
  for (const rec of records) {
    for (const tok of rec.tokens) {
      if (tok.length < 2) continue;
      for (const key of expandIndexTokenKeys(tok, formToBase)) {
        if (key.length < 2) continue;
        const bucket = byToken.get(key) ?? (byToken.set(key, []), byToken.get(key)!);
        const normSet = seen.get(key) ?? (seen.set(key, new Set()), seen.get(key)!);
        if (bucket.length < MAX_BUCKET_SIZE && !normSet.has(rec.normEn)) {
          normSet.add(rec.normEn);
          bucket.push(rec);
        }
      }
    }
  }
  return byToken;
}

/** غنی‌سازی مثال‌های همهٔ مدخل‌ها (تک‌کلمه‌ای و چندکلمه‌ای) از ریدینگ، مکالمه، تمرین و گرامر ۱۱ کتاب */
export function attachReadingExamplesToEntries(
  entries: Map<string, UniversalDictEntry>,
  books: BookEnrichmentSource[],
  maxPerEntry = 2,
): void {
  const { indexable, exactFaByNorm } = collectBookBilingualCorpus(books);
  backfillExactTranslations(entries, exactFaByNorm);

  const verbMaps = buildVerbLookupMaps(entries);
  const bilingualOnly = indexable.filter((r) => Boolean(r.fa)).sort((a, b) => recordQualityRank(b) - recordQualityRank(a));
  const byToken = buildTokenBucketIndex(bilingualOnly, verbMaps.formToBase);

  for (const entry of entries.values()) {
    const primary = entry.senses[0];
    if (!primary) continue;
    const existingWithFa = primary.examples.filter((e) => Boolean(e.fa)).length;
    if (existingWithFa >= maxPerEntry) continue;

    const pattern = buildEntryMatchPattern(entry.headword, verbMaps.baseToForms);
    const candidates = pattern ? byToken.get(pattern.anchorToken) : undefined;
    if (!pattern || !candidates?.length) continue;

    const ownTitles = new Set(entry.bookOccurrences.map((o) => o.bookTitle));
    const ordered = ownTitles.size > 0
      ? [...candidates.filter((r) => [...ownTitles].some((t) => r.sourceLabel.startsWith(t))), ...candidates.filter((r) => ![...ownTitles].some((t) => r.sourceLabel.startsWith(t)))]
      : candidates;

    const existingKeys = entry.senses.flatMap((s) => s.examples.map((ex) => normalizeExampleKey(ex.en))).filter(Boolean);
    const added: DictSenseExample[] = [];
    for (const rec of ordered) {
      if (!rec.fa || !pattern.regex.test(rec.en)) continue;
      if (existingKeys.some((k) => k === rec.normEn || k.includes(rec.normEn) || rec.normEn.includes(k))) continue;
      existingKeys.push(rec.normEn);
      added.push({ en: rec.en, fa: rec.fa, sourceLabel: rec.sourceLabel });
      if (existingWithFa + added.length >= maxPerEntry) break;
    }
    if (added.length > 0) {
      primary.examples = [...added, ...primary.examples].slice(0, maxPerEntry + 1);
      primary.examples.sort((a, b) => Number(Boolean(b.fa)) - Number(Boolean(a.fa)));
    }
  }
}

function scoreSenseCompleteness(sense: DictSense): number {
  return (
    (sense.meaningFa && sense.definitionEn ? 4 : 0) +
    (sense.meaningFa ? 2 : 0) +
    (sense.definitionEn ? 1 : 0) +
    (sense.examples.some((ex) => Boolean(ex.fa)) ? 2 : sense.examples.length > 0 ? 1 : 0) +
    (sense.pos && sense.pos !== "word" ? 1 : 0)
  );
}

/** مرتب‌سازی معانی چندگانه (کامل‌ترین و کاربردی‌ترین در صدر) + افزودن بافت کوتاه دستوری */
export function rankAndSortSenses(entry: UniversalDictEntry): void {
  if (entry.senses.length <= 1) return;
  entry.senses.sort((a, b) => scoreSenseCompleteness(b) - scoreSenseCompleteness(a));
  for (const sense of entry.senses) {
    if (!sense.contextHintFa) sense.contextHintFa = formatPosContextFa(sense.pos) || undefined;
  }
}

/** افزودن معنی فارسی کوتاه کنار مترادف‌ها و متضادها از بانک ۱۱ کتاب + واژه‌نامهٔ روابط */
export function populateRelationGlosses(entries: Map<string, UniversalDictEntry>): void {
  for (const entry of entries.values()) {
    populateEntryRelationGlosses(entry, entries);
    enrichEntryCollocations(entry, entries);
  }
}

/** تکمیل آنلاین یک مدخل پس از ادغام جزئیات WordAtlas */
export function enrichLiveLookupEntry(entry: UniversalDictEntry, entries?: Map<string, UniversalDictEntry>): UniversalDictEntry {
  applyEntryMeaningHygiene(entry); applyEntryPosBackfill(entry); applyLexicalRichness(entry, entries);
  normalizeEntryDialectPhonetics(entry); applyCefrAndTopicFallback(entry); applyPedagogicalNote(entry);
  populateEntryRelationGlosses(entry, entries); enrichEntryCollocations(entry, entries); populateRelatedPhrases(entry, entries);
  return entry;
}

/** اجرای یکپارچهٔ غنی‌سازی، پاکسازی، ادغام حس‌ها، تفکیک UK/US و غنای زبانی نسل ۵ روی ایندکس ۱۱ کتاب */
export function enrichAggregatedIndex(entries: Map<string, UniversalDictEntry>, books: BookEnrichmentSource[]): void {
  for (const entry of entries.values()) { applyEntryMeaningHygiene(entry); applyEntryPosBackfill(entry); consolidateEntrySenses(entry); rankAndSortSenses(entry); }
  attachReadingExamplesToEntries(entries, books); applyCuratedBilingualExamples(entries);
  for (const entry of entries.values()) {
    alignExamplesToSensePos(entry); deduplicateEntryExamples(entry); consolidateEntrySenses(entry); applyEntryMeaningHygiene(entry); applyEntryPosBackfill(entry);
    applyLexicalRichness(entry, entries); rankAndSortSenses(entry); normalizeEntryDialectPhonetics(entry); applyCefrAndTopicFallback(entry); applyPedagogicalNote(entry);
  }
  populateRelationGlosses(entries);
}
