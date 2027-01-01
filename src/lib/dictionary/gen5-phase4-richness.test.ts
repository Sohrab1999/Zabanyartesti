import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { CORE_COLLOCATIONS_WORD_COUNT } from "./collocations-core-bank";
import { CORE_DEFINITIONS_COUNT } from "./core-definitions-bank";
import { listLocalUniversalEntries, lookupLocalUniversalEntry } from "./local-aggregator";
import { PERSIAN_RE } from "./local-aggregator-suggest";
import { getPedagogicalNoteCount } from "./pedagogical-notes";
import { PHONETICS_CORE_COUNT } from "./phonetics-core-bank";
import { WORD_FAMILY_GROUP_COUNT, WORD_FAMILY_MEMBER_COUNT, lookupWordFamily } from "./word-family-lexicon";

const ROOT = process.cwd();
const PHASE4_FILES = [
  "src/lib/dictionary/word-family-data-a.ts",
  "src/lib/dictionary/word-family-data-b.ts",
  "src/lib/dictionary/word-family-lexicon.ts",
  "src/lib/dictionary/phonetics-core-bank.ts",
  "src/lib/dictionary/collocations-core-bank.ts",
  "src/lib/dictionary/core-definitions-data-a.ts",
  "src/lib/dictionary/core-definitions-data-b.ts",
  "src/lib/dictionary/core-definitions-bank.ts",
  "src/lib/dictionary/pedagogical-lexicon-ext.ts",
  "src/lib/dictionary/pedagogical-notes.ts",
  "src/lib/dictionary/lexical-richness.ts",
  "src/lib/dictionary/local-aggregator-enrich.ts",
];

describe("Gen 5 Phase 4 — Lexical Richness (Word Family, UK/US IPA, Core Defs, Collocations & Pedagogy)", () => {
  it("provides 200+ bidirectional word-family groups with automatic Persian glosses", async () => {
    assert.ok(WORD_FAMILY_GROUP_COUNT >= 200, `Expected >=200 groups, got ${WORD_FAMILY_GROUP_COUNT}`);
    assert.ok(WORD_FAMILY_MEMBER_COUNT >= 700, `Expected >=700 family members, got ${WORD_FAMILY_MEMBER_COUNT}`);

    const list = await listLocalUniversalEntries();
    const map = new Map(list.map((e) => [e.headword.toLowerCase(), e]));
    const protectFam = lookupWordFamily("protect", map);
    const protectionFam = lookupWordFamily("protection", map);
    assert.ok(protectFam.some((m) => m.word === "protection" && Boolean(m.meaningFa)), "protect -> protection with Persian gloss");
    assert.ok(protectionFam.some((m) => m.word === "protect" && Boolean(m.meaningFa)), "protection -> protect bidirectional");

    const educateEntry = await lookupLocalUniversalEntry("educate");
    const educationEntry = await lookupLocalUniversalEntry("education");
    assert.ok(educateEntry?.wordFamily.some((m) => m.word === "education"), "educate entry has education");
    assert.ok(educationEntry?.wordFamily.some((m) => m.word === "educate"), "education entry has educate");

    const withFamily = list.filter((e) => e.wordFamily.length > 0).length;
    assert.ok(withFamily >= 600, `Expected >=600 indexed entries with wordFamily, got ${withFamily}`);
  });

  it("achieves 100% UK/US IPA coverage for 3+ book single words with authentic UK≠US dialect pairs", async () => {
    assert.ok(PHONETICS_CORE_COUNT >= 200, `Expected >=200 core IPA entries, got ${PHONETICS_CORE_COUNT}`);
    const list = await listLocalUniversalEntries();
    const missingIpa: string[] = [];
    let gte3Single = 0;

    for (const entry of list) {
      if (entry.bookOccurrences.length >= 3 && !entry.headword.includes(" ")) {
        gte3Single++;
        if (!entry.phoneticUk?.trim()) missingIpa.push(entry.headword);
      }
    }
    assert.ok(gte3Single >= 350, `Expected >=350 3+ book single words, got ${gte3Single}`);
    assert.deepEqual(missingIpa, [], `3+ book single words missing phoneticUk: ${missingIpa.slice(0, 10).join(", ")}`);

    for (const w of ["office", "fast", "letter", "new", "stupid", "tuesday"]) {
      const e = await lookupLocalUniversalEntry(w);
      assert.ok(e?.phoneticUk && e?.phoneticUs, `${w} must have both UK & US IPA`);
      assert.notEqual(e!.phoneticUk, e!.phoneticUs, `${w} must distinguish UK (${e!.phoneticUk}) vs US (${e!.phoneticUs})`);
    }
  });

  it("achieves 100% clean English definition coverage for 3+ book single words", async () => {
    assert.ok(CORE_DEFINITIONS_COUNT >= 220, `Expected >=220 core definitions, got ${CORE_DEFINITIONS_COUNT}`);
    const list = await listLocalUniversalEntries();
    const missingDef: string[] = [];
    const persianLeak: string[] = [];

    for (const entry of list) {
      if (entry.bookOccurrences.length >= 3 && !entry.headword.includes(" ")) {
        const defs = entry.senses.map((s) => s.definitionEn?.trim()).filter(Boolean) as string[];
        if (defs.length === 0) missingDef.push(entry.headword);
        if (defs.some((d) => PERSIAN_RE.test(d))) persianLeak.push(entry.headword);
      }
    }
    assert.deepEqual(missingDef, [], `3+ book single words missing definitionEn: ${missingDef.slice(0, 10).join(", ")}`);
    assert.deepEqual(persianLeak, [], `Persian leaked into definitionEn: ${persianLeak.join(", ")}`);
  });

  it("expands collocations and Persian-learner pedagogical notes across high-frequency entries", async () => {
    assert.ok(CORE_COLLOCATIONS_WORD_COUNT >= 95, `Expected >=95 collocation headwords, got ${CORE_COLLOCATIONS_WORD_COUNT}`);
    assert.ok(getPedagogicalNoteCount() >= 240, `Expected >=240 total pedagogical notes, got ${getPedagogicalNoteCount()}`);

    const list = await listLocalUniversalEntries();
    const withColloc = list.filter((e) => e.collocations.length > 0).length;
    const withPed = list.filter((e) => e.senses.some((s) => Boolean(s.usageNoteFa || s.commonMistakeFa || s.pattern))).length;
    assert.ok(withColloc >= 150, `Expected >=150 entries with collocations, got ${withColloc}`);
    assert.ok(withPed >= 200, `Expected >=200 entries with pedagogical notes, got ${withPed}`);

    for (const w of ["call", "exam", "mistake", "save", "holiday"]) {
      const e = await lookupLocalUniversalEntry(w);
      assert.ok((e?.collocations.length ?? 0) > 0, `${w} should have collocations`);
      assert.ok(e?.collocations.some((c) => Boolean(c.meaningFa)), `${w} collocations should include Persian gloss`);
    }
    for (const w of ["call", "between", "can", "furniture", "quiet", "quite", "suppose"]) {
      const e = await lookupLocalUniversalEntry(w);
      assert.ok(
        e?.senses.some((s) => Boolean(s.usageNoteFa || s.commonMistakeFa || s.pattern)),
        `${w} should have pedagogical note applied`,
      );
    }
  });

  it("keeps every Phase 4 module strictly within the <= 200 line ceiling", () => {
    for (const rel of PHASE4_FILES) {
      const lines = fs.readFileSync(path.join(ROOT, rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (max 200)`);
    }
  });
});
