import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { resolveWordCefr } from "./cefr-topic-resolver";
import { enrichEntryCollocations, resolveCollocationMeaningFa } from "./collocation-glosses";
import { enrichEntryWithLocalIndex, listLocalUniversalEntries, lookupLocalUniversalEntry } from "./local-aggregator";
import type { UniversalDictEntry } from "./types";

const ROOT = process.cwd();
const PHASE4_FILES = [
  "src/lib/dictionary/relation-gloss-lexicon.ts",
  "src/lib/dictionary/collocation-glosses.ts",
  "src/lib/dictionary/cefr-topic-resolver.ts",
  "src/lib/dictionary/bilingual-corpus.ts",
  "src/lib/dictionary/phrase-matcher.ts",
  "src/lib/dictionary/local-aggregator-enrich.ts",
  "src/lib/dictionary/local-aggregator.ts",
  "src/app/api/dictionary-lookup/route.ts",
  "src/components/book/dictionary/book-dict-grid.tsx",
  "src/components/book/dictionary/word-relations-panel.tsx",
];

describe("فاز ۴ ممیزی دیکشنری — دوزبانه‌سازی هم‌آیندها، تکمیل Gloss روابط، پوشش مثال و CEFR", () => {
  it("۱۰۰٪ مترادف‌ها و متضادهای ایندکس جامع دارای معادل فارسی کوتاه (Gloss) هستند", async () => {
    const entries = await listLocalUniversalEntries();
    let missingSyn = 0;
    let missingAnt = 0;
    for (const e of entries) {
      for (const s of e.synonyms) if (!e.synonymGlosses?.[s]?.trim()) missingSyn++;
      for (const a of e.antonyms) if (!e.antonymGlosses?.[a]?.trim()) missingAnt++;
    }
    assert.equal(missingSyn, 0, "Expected 0 synonyms missing Persian gloss");
    assert.equal(missingAnt, 0, "Expected 0 antonyms missing Persian gloss");
  });

  it("۱۰۰٪ مدخل‌های ایندکس جامع دارای سطح CEFR و موضوع فارسی هستند و BookDictGrid نیز fallback دارد", async () => {
    const entries = await listLocalUniversalEntries();
    let missingCefr = 0;
    let missingTopic = 0;
    for (const e of entries) {
      if (!e.cefr) missingCefr++;
      if (!e.topic?.trim()) missingTopic++;
    }
    assert.equal(missingCefr, 0, "Expected 100% CEFR coverage across aggregated index");
    assert.equal(missingTopic, 0, "Expected 100% topic coverage across aggregated index");
    assert.equal(resolveWordCefr("unseen-xyz-word", "hill-intro"), "A1");
    assert.equal(resolveWordCefr("unseen-xyz-word", "hill-elem"), "A2");
    assert.equal(resolveWordCefr("unseen-xyz-word", "hill-inter"), "B1");
    assert.equal(resolveWordCefr("unseen-xyz-word", "hill-adv"), "B2");
  });

  it("هم‌آیندهای WordAtlas (از جمله comb، enough، brave و clock) با معادل فارسی روان غنی‌سازی می‌شوند", async () => {
    const combLocal = await lookupLocalUniversalEntry("comb");
    assert.ok(combLocal, "comb must exist");
    const simulated: UniversalDictEntry = {
      ...combLocal,
      synonyms: ["courageous", "courageous"],
      antonyms: ["cowardly"],
      collocations: [
        { phrase: "comb your hair" },
        { phrase: "a fine-toothed comb" },
        { phrase: "comb through" },
      ],
    };
    await enrichEntryWithLocalIndex(simulated);
    assert.deepEqual(simulated.synonyms, ["courageous"], "Duplicate synonyms must be deduplicated");
    assert.equal(simulated.synonymGlosses?.courageous, "شجاع");
    assert.equal(simulated.antonymGlosses?.cowardly, "بزدل");
    for (const col of simulated.collocations) {
      assert.ok(col.meaningFa && col.meaningFa.trim().length >= 3, `Missing Persian meaning for collocation: ${col.phrase}`);
    }
    assert.ok(resolveCollocationMeaningFa("enough time").includes("کافی"));
    assert.ok(resolveCollocationMeaningFa("alarm clock").includes("ساعت"));
    enrichEntryCollocations(simulated);
    assert.equal(simulated.collocations.length, 3);
  });

  it("مدخل‌های بدون مثال در کتاب‌های کالوکیشن و Steps به‌شکل چشمگیری کاهش یافته‌اند", async () => {
    const entries = await listLocalUniversalEntries();
    let colNoEx = 0;
    let hillNoEx = 0;
    for (const e of entries) {
      const hasEx = e.senses.some((s) => s.examples.length > 0);
      if (hasEx) continue;
      if (e.bookOccurrences.some((o) => o.bookId === "collocations")) colNoEx++;
      if (e.bookOccurrences.some((o) => o.bookId.startsWith("hill-"))) hillNoEx++;
    }
    assert.ok(colNoEx < 180, `Expected collocations without examples < 180 (was 361), got ${colNoEx}`);
    assert.ok(hillNoEx <= 36, `Expected Steps without examples <= 36 (was 52), got ${hillNoEx}`);
  });

  it("همهٔ فایل‌های جدید و ویرایش‌شدهٔ فاز ۴ سقف <= ۲۰۰ خط را رعایت می‌کنند", () => {
    for (const rel of PHASE4_FILES) {
      const lines = readFileSync(resolve(ROOT, rel), "utf8").split(/\r?\n/).length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling (${lines} lines)`);
    }
  });
});
