import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { enrichEntryWithLocalIndex, lookupLocalUniversalEntry, resetLocalUniversalIndexCache } from "./local-aggregator";

test("Gen 5 Phase 2 — افعال پایه (put/look/take/get/turn/keep) افعال عبارتی و ترکیب‌های مرتبط را با اولویت درست می‌گیرند", async () => {
  resetLocalUniversalIndexCache();

  const cases: { word: string; expectedAny: string[]; requirePhrasalFirst?: boolean }[] = [
    { word: "put", expectedAny: ["put out", "put aside", "put in"], requirePhrasalFirst: true },
    { word: "look", expectedAny: ["look after", "look for", "look up", "look at"], requirePhrasalFirst: true },
    { word: "take", expectedAny: ["take off", "take out", "take care of", "take part in"], requirePhrasalFirst: true },
    { word: "get", expectedAny: ["get off", "get on", "get up", "get out"], requirePhrasalFirst: true },
    { word: "turn", expectedAny: ["turn off", "turn into", "turn around"], requirePhrasalFirst: true },
    { word: "keep", expectedAny: ["keep on", "keep away", "keep in touch"], requirePhrasalFirst: true },
    { word: "time", expectedAny: ["free time", "take time", "spend time", "waste time"] },
  ];

  for (const c of cases) {
    const entry = await lookupLocalUniversalEntry(c.word);
    assert.ok(entry, `Entry missing for ${c.word}`);
    await enrichEntryWithLocalIndex(entry);
    const related = entry.relatedPhrases ?? [];
    assert.ok(related.length >= 2 && related.length <= 8, `${c.word} relatedPhrases count=${related.length}`);

    const phrases = related.map((r) => r.phrase.toLowerCase());
    assert.ok(
      c.expectedAny.some((exp) => phrases.includes(exp)),
      `${c.word} expected one of [${c.expectedAny.join(", ")}], got [${phrases.join(", ")}]`,
    );
    if (c.requirePhrasalFirst) {
      assert.equal(related[0]!.kind, "phrasal", `${c.word} first item should be phrasal, got ${related[0]!.phrase}`);
    }

    const collocSet = new Set(entry.collocations.map((col) => col.phrase.toLowerCase()));
    const seen = new Set<string>();
    for (const item of related) {
      assert.ok(item.meaningFa.trim().length > 1, `Empty meaningFa for ${item.phrase}`);
      assert.ok(!collocSet.has(item.phrase.toLowerCase()), `Duplicate with collocations: ${item.phrase}`);
      assert.ok(!seen.has(item.phrase.toLowerCase()), `Duplicate phrase: ${item.phrase}`);
      seen.add(item.phrase.toLowerCase());
    }
  }
});

test("Gen 5 Phase 2 — واژه‌های توقف و مدخل‌های چندکلمه‌ای دچار نویز relatedPhrases نمی‌شوند", async () => {
  for (const word of ["the", "and", "put out", "take care of"]) {
    const entry = await lookupLocalUniversalEntry(word);
    if (!entry) continue;
    await enrichEntryWithLocalIndex(entry);
    assert.equal(entry.relatedPhrases?.length ?? 0, 0, `${word} should not have relatedPhrases`);
  }
});

test("Gen 5 Phase 2 — گارد UI و معماری (سقف <= ۲۰۰ خط، Zero-Pill و فونت >= 11px)", () => {
  const files = [
    "src/lib/dictionary/related-phrases.ts",
    "src/lib/dictionary/types.ts",
    "src/lib/dictionary/local-aggregator-enrich.ts",
    "src/lib/dictionary/entry-merge.ts",
    "src/components/book/dictionary/word-relations-panel.tsx",
  ];
  for (const rel of files) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
    if (rel.endsWith(".tsx")) {
      assert.ok(!src.includes("rounded-full"), `${rel} must follow Zero-Pill (no rounded-full)`);
      assert.ok(!/text-\[(?:[0-9]|10)px\]/.test(src), `${rel} must keep typography >= 11px`);
      assert.ok(src.includes("relatedPhrases"), `${rel} must render relatedPhrases`);
      assert.ok(src.includes("onSelectWord(item.phrase)"), `${rel} must jump to selected phrase`);
    }
  }
});
