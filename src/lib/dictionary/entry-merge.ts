import { normalizeExampleKey } from "./bilingual-corpus";
import { normFa, posFamilyOf } from "./local-aggregator-suggest";
import type { CollocationItem, DictSense, UniversalDictEntry, WordFamilyItem } from "./types";

function mergeUniqueStrings(base: string[], incoming: string[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of [...base, ...incoming]) {
    const clean = raw.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

function mergeCollocations(base: CollocationItem[], incoming: CollocationItem[], max = 6): CollocationItem[] {
  const map = new Map<string, CollocationItem>();
  for (const col of [...base, ...incoming]) {
    const phrase = col.phrase.trim();
    const key = phrase.toLowerCase();
    if (!key) continue;
    const prev = map.get(key);
    if (!prev) {
      map.set(key, { phrase, meaningFa: col.meaningFa?.trim() || undefined });
    } else if (!prev.meaningFa && col.meaningFa?.trim()) {
      prev.meaningFa = col.meaningFa.trim();
    }
    if (map.size >= max) break;
  }
  return [...map.values()];
}

function mergeWordFamily(base: WordFamilyItem[], incoming: WordFamilyItem[], max = 6): WordFamilyItem[] {
  const map = new Map<string, WordFamilyItem>();
  for (const item of [...base, ...incoming]) {
    const word = item.word.trim();
    const key = word.toLowerCase();
    if (!key) continue;
    const prev = map.get(key);
    if (!prev) map.set(key, { ...item, word });
    else if (!prev.meaningFa && item.meaningFa) prev.meaningFa = item.meaningFa;
    if (map.size >= max) break;
  }
  return [...map.values()];
}

function mergeSensePair(target: DictSense, incoming: DictSense): DictSense {
  const examples = [...target.examples];
  for (const ex of incoming.examples) {
    const key = normalizeExampleKey(ex.en);
    if (!key) continue;
    const existing = examples.find((e) => normalizeExampleKey(e.en) === key);
    if (existing) {
      if (!existing.fa && ex.fa) existing.fa = ex.fa;
      if (!existing.sourceLabel && ex.sourceLabel) existing.sourceLabel = ex.sourceLabel;
    } else if (examples.length < 3) {
      examples.push(ex);
    }
  }
  return {
    ...target,
    pos: target.pos && target.pos !== "word" ? target.pos : incoming.pos || target.pos,
    meaningFa: target.meaningFa || incoming.meaningFa,
    definitionEn: target.definitionEn || incoming.definitionEn,
    naturalFa: target.naturalFa || incoming.naturalFa,
    pattern: target.pattern || incoming.pattern,
    usageNoteFa: target.usageNoteFa || incoming.usageNoteFa,
    commonMistakeFa: target.commonMistakeFa || incoming.commonMistakeFa,
    register: target.register || incoming.register,
    countability: target.countability || incoming.countability,
    examples,
  };
}

/** ادغام بدون اتلاف خروجی هوش مصنوعی یا کش در مدخل واقعی ۱۱ کتاب (حفظ حس‌ها، مثال‌ها و sourceLabelها) */
export function mergeEnrichmentIntoEntry(base: UniversalDictEntry, incoming: Partial<UniversalDictEntry>): UniversalDictEntry {
  const incSenses = incoming.senses ?? [];
  const usedIncoming = new Set<number>();
  const mergedSenses: DictSense[] = base.senses.map((s, idx) => {
    const sFam = posFamilyOf(s.pos);
    let matchIdx = incSenses.findIndex(
      (cs, i) => !usedIncoming.has(i) && sFam && posFamilyOf(cs.pos) === sFam,
    );
    if (matchIdx < 0 && idx < incSenses.length && !usedIncoming.has(idx)) {
      const cFam = posFamilyOf(incSenses[idx]!.pos);
      if (!sFam || !cFam || sFam === cFam) matchIdx = idx;
    }
    if (matchIdx < 0) return s;
    usedIncoming.add(matchIdx);
    return mergeSensePair(s, incSenses[matchIdx]!);
  });

  for (let i = 0; i < incSenses.length; i++) {
    if (usedIncoming.has(i) || mergedSenses.length >= 4) continue;
    const extra = incSenses[i]!;
    const dupMeaning = extra.meaningFa && mergedSenses.some((m) => normFa(m.meaningFa) === normFa(extra.meaningFa));
    if (!dupMeaning) mergedSenses.push(extra);
  }

  return {
    ...base,
    phoneticUk: base.phoneticUk || incoming.phoneticUk,
    phoneticUs: base.phoneticUs || incoming.phoneticUs,
    cefr: base.cefr || incoming.cefr,
    topic: base.topic || incoming.topic,
    irregularForms: base.irregularForms ?? incoming.irregularForms,
    bookOccurrences: base.bookOccurrences.length ? base.bookOccurrences : (incoming.bookOccurrences ?? []),
    imageUrl: base.imageUrl ?? incoming.imageUrl,
    thumbUrl: base.thumbUrl ?? incoming.thumbUrl,
    senses: mergedSenses.length > 0 ? mergedSenses : incSenses,
    synonyms: mergeUniqueStrings(base.synonyms, incoming.synonyms ?? [], 6),
    antonyms: mergeUniqueStrings(base.antonyms, incoming.antonyms ?? [], 5),
    synonymGlosses: { ...(incoming.synonymGlosses ?? {}), ...(base.synonymGlosses ?? {}) },
    antonymGlosses: { ...(incoming.antonymGlosses ?? {}), ...(base.antonymGlosses ?? {}) },
    collocations: mergeCollocations(base.collocations, incoming.collocations ?? [], 6),
    relatedPhrases: base.relatedPhrases?.length ? base.relatedPhrases : incoming.relatedPhrases,
    wordFamily: mergeWordFamily(base.wordFamily, incoming.wordFamily ?? [], 6),
    source: "hybrid",
  };
}

/** تشخیص نیاز واقعی مدخل به تکمیل هوش مصنوعی (نبود تعریف انگلیسی، مثال دوزبانه یا مترادف/هم‌آیند) */
export function shouldHighlightAiEnrichCta(entry: UniversalDictEntry): boolean {
  if (entry.source === "ai" || entry.source === "hybrid") return false;
  const hasDefEn = entry.senses.some((s) => Boolean(s.definitionEn?.trim()));
  const hasBilingualEx = entry.senses.some((s) => s.examples.some((ex) => Boolean(ex.en && ex.fa)));
  const hasRelations = entry.synonyms.length > 0 || entry.collocations.length > 0;
  return !hasDefEn || !hasBilingualEx || !hasRelations;
}
