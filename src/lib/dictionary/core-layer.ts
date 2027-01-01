import { CORE_DICTIONARY_WORDS, type CoreDictWord } from "@/data/dictionary-core";
import { normalizeFaDisplay, normFa } from "./local-aggregator-suggest";
import type { DictSense, UniversalDictEntry } from "./types";

function pushUniqueStrings(target: string[], items?: readonly string[], max = 6): void {
  if (!items?.length) return;
  const seen = new Set(target.map((x) => x.toLowerCase()));
  for (const raw of items) {
    const clean = raw.trim();
    if (!clean || seen.has(clean.toLowerCase())) continue;
    target.push(clean);
    seen.add(clean.toLowerCase());
    if (target.length >= max) break;
  }
}

function mergeCoreWordIntoEntry(entry: UniversalDictEntry, core: CoreDictWord): void {
  if (!entry.phoneticUk) entry.phoneticUk = core.uk;
  if (!entry.phoneticUs) entry.phoneticUs = core.us;
  if (!entry.cefr) entry.cefr = core.cefr;
  if (!entry.topic) entry.topic = core.topic;

  const meaningFa = normalizeFaDisplay(core.meaningFa);
  const naturalFa = core.naturalFa ? normalizeFaDisplay(core.naturalFa) : undefined;
  const example = { en: core.example.en, fa: normalizeFaDisplay(core.example.fa) };

  const existingSense = entry.senses.find(
    (s) =>
      (meaningFa && normFa(s.meaningFa) === normFa(meaningFa)) ||
      (core.definitionEn && s.definitionEn.toLowerCase() === core.definitionEn.toLowerCase()),
  ) ?? entry.senses[0];

  if (existingSense && entry.senses.length > 0) {
    if (!existingSense.meaningFa) existingSense.meaningFa = meaningFa;
    if (!existingSense.definitionEn) existingSense.definitionEn = core.definitionEn;
    if (existingSense.pos === "word" && core.pos) existingSense.pos = core.pos;
    if (!existingSense.naturalFa && naturalFa) existingSense.naturalFa = naturalFa;
    if (!existingSense.pattern && core.pattern) existingSense.pattern = core.pattern;
    if (!existingSense.usageNoteFa && core.usageNoteFa) existingSense.usageNoteFa = core.usageNoteFa;
    if (!existingSense.commonMistakeFa && core.commonMistakeFa) existingSense.commonMistakeFa = core.commonMistakeFa;
    if (!existingSense.register && core.register) existingSense.register = core.register;
    if (!existingSense.examples.some((ex) => ex.en.toLowerCase() === example.en.toLowerCase())) {
      const hasFa = existingSense.examples.some((ex) => Boolean(ex.fa));
      existingSense.examples = hasFa
        ? [...existingSense.examples, example].slice(0, 3)
        : [example, ...existingSense.examples].slice(0, 3);
    }
  } else {
    const createdSense: DictSense = {
      pos: core.pos,
      meaningFa,
      naturalFa,
      definitionEn: core.definitionEn,
      examples: [example],
      pattern: core.pattern,
      usageNoteFa: core.usageNoteFa,
      commonMistakeFa: core.commonMistakeFa,
      register: core.register,
    };
    entry.senses.push(createdSense);
  }

  pushUniqueStrings(entry.synonyms, core.synonyms, 6);
  pushUniqueStrings(entry.antonyms, core.antonyms, 5);

  if (core.collocations?.length) {
    const existingColls = new Set(entry.collocations.map((c) => c.phrase.toLowerCase()));
    for (const c of core.collocations) {
      if (existingColls.has(c.phrase.toLowerCase())) continue;
      entry.collocations.push({ phrase: c.phrase, meaningFa: normalizeFaDisplay(c.meaningFa) });
      existingColls.add(c.phrase.toLowerCase());
      if (entry.collocations.length >= 5) break;
    }
  }
}

/** ادغام لایهٔ هستهٔ استاندارد آفلاین (Oxford 3000 / NGSL) در ایندکس دیکشنری جامع */
export function mergeCoreLayerIntoIndex(
  entries: Map<string, UniversalDictEntry>,
  ensureEntry: (map: Map<string, UniversalDictEntry>, headword: string) => UniversalDictEntry,
): void {
  for (const core of CORE_DICTIONARY_WORDS) {
    const head = core.headword.trim().toLowerCase();
    if (!head) continue;
    const entry = ensureEntry(entries, head);
    mergeCoreWordIntoEntry(entry, core);
  }
}
