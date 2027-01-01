import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mergeEnrichmentIntoEntry } from "./entry-merge";
import { lookupLocalUniversalEntry } from "./local-aggregator";
import {
  PEDAGOGICAL_LEXICON,
  applyPedagogicalNote,
  formatCountabilityLabelFa,
  formatCountabilityShortFa,
  getPedagogicalNote,
  getPedagogicalNoteCount,
} from "./pedagogical-notes";
import type { UniversalDictEntry } from "./types";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("نسل ۴ · فاز ۱ · گام ۱.۱ — بانک الگوهای گرامری، حروف اضافه و شمارش‌پذیری (C/U)", () => {
  it("۱. بانک آموزشی حداقل ۱۵۰ واژهٔ پرتکرار و خطاساز فارسی‌زبانان را با دادهٔ معتبر پوشش می‌دهد", () => {
    const count = getPedagogicalNoteCount();
    assert.ok(count >= 150, `Expected >= 150 curated pedagogical entries, got ${count}`);

    let withPattern = 0;
    let withCountability = 0;
    let withMistake = 0;
    for (const [word, note] of Object.entries(PEDAGOGICAL_LEXICON)) {
      assert.equal(word, word.trim().toLowerCase(), `key must be lowercase trimmed: ${word}`);
      assert.ok(
        note.pattern || note.countability || note.register || note.usageNoteFa || note.commonMistakeFa,
        `entry ${word} has no pedagogical payload`,
      );
      if (note.pattern) withPattern += 1;
      if (note.countability) withCountability += 1;
      if (note.commonMistakeFa) withMistake += 1;
    }
    assert.ok(withPattern >= 70, `expected >= 70 grammar/preposition patterns, got ${withPattern}`);
    assert.ok(withCountability >= 45, `expected >= 45 countability entries, got ${withCountability}`);
    assert.ok(withMistake >= 65, `expected >= 65 common-mistake warnings, got ${withMistake}`);

    assert.equal(formatCountabilityLabelFa("U"), "غیرقابل‌شمارش (U)");
    assert.equal(formatCountabilityLabelFa("C"), "قابل‌شمارش (C)");
    assert.equal(formatCountabilityLabelFa("C/U"), "قابل‌شمارش و غیرقابل‌شمارش (C/U)");
    assert.equal(formatCountabilityShortFa("U"), "غیرقابل‌شمارش");
  });

  it("۲. applyPedagogicalNote به حس هم‌نقش (POS matching) متصل می‌شود و فیلدهای غنی‌تر را بازنویسی نمی‌کند", () => {
    const workEntry: UniversalDictEntry = {
      headword: "work",
      senses: [
        { pos: "v.", meaningFa: "کار کردن", definitionEn: "to do a job", examples: [] },
        { pos: "n.", meaningFa: "کار", definitionEn: "activity involving effort", examples: [] },
      ],
      synonyms: [], antonyms: [], collocations: [], wordFamily: [], bookOccurrences: [], source: "local",
    };

    applyPedagogicalNote(workEntry);
    assert.equal(workEntry.senses[0]!.countability, undefined, "countability must NOT attach to verb sense");
    assert.equal(workEntry.senses[1]!.countability, "C/U", "countability must attach to noun sense");
    assert.ok(workEntry.senses[1]!.commonMistakeFa?.includes("job"));

    // Do not overwrite richer existing fields
    const adviceEntry: UniversalDictEntry = {
      headword: "advice",
      senses: [
        { pos: "n.", meaningFa: "نصیحت", definitionEn: "", examples: [], countability: "U", commonMistakeFa: "custom tip" },
      ],
      synonyms: [], antonyms: [], collocations: [], wordFamily: [], bookOccurrences: [], source: "local",
    };
    applyPedagogicalNote(adviceEntry);
    assert.equal(adviceEntry.senses[0]!.commonMistakeFa, "custom tip", "must preserve existing richer tip");

    // Preserve countability through mergeEnrichmentIntoEntry
    const merged = mergeEnrichmentIntoEntry(workEntry, {
      senses: [{ pos: "n.", meaningFa: "کار", definitionEn: "", examples: [], usageNoteFa: "AI extra note" }],
    });
    assert.equal(merged.senses[1]!.countability, "C/U", "mergeEnrichmentIntoEntry must preserve countability");
    assert.equal(merged.senses[1]!.usageNoteFa, "AI extra note");
  });

  it("۳. مدخل‌های واقعی بانک ۱۱ کتاب (advice, information, depend, interested, furniture) نکات را دریافت می‌کنند", async () => {
    const advice = await lookupLocalUniversalEntry("advice");
    assert.ok(advice, "advice must exist");
    assert.ok(advice.senses.some((s) => s.countability === "U"), "advice must be tagged U");
    assert.ok(advice.senses.some((s) => Boolean(s.commonMistakeFa)), "advice must have commonMistakeFa");

    const info = await lookupLocalUniversalEntry("information");
    assert.ok(info?.senses.some((s) => s.countability === "U"), "information must be tagged U");

    const depend = await lookupLocalUniversalEntry("depend");
    assert.ok(depend?.senses.some((s) => s.pattern?.includes("depend on")), "depend must have depend on pattern");

    const interested = await lookupLocalUniversalEntry("interested");
    assert.ok(interested?.senses.some((s) => s.pattern?.includes("interested in")), "interested must have interested in pattern");

    const furniture = getPedagogicalNote("furniture");
    assert.equal(furniture?.countability, "U");
  });

  it("۴. تمام فایل‌های ایجاد و ویرایش‌شده در گام ۱.۱ زیر سقف <= ۲۰۰ خط هستند", () => {
    const files = [
      "src/lib/dictionary/types.ts",
      "src/lib/dictionary/entry-merge.ts",
      "src/lib/dictionary/pedagogical-lexicon.ts",
      "src/lib/dictionary/pedagogical-notes.ts",
      "src/lib/dictionary/local-aggregator-enrich.ts",
      "src/lib/dictionary/gen4-phase1-step1.test.ts",
    ];
    for (const rel of files) {
      const lines = read(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
    }
  });
});
