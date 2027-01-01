import assert from "node:assert/strict";
import test from "node:test";
import type { VocabEntry } from "@/data/types";
import { buildMaps, lookup, normalize } from "./word-tokenizer";

const sampleVocab: VocabEntry[] = [
  { word: "big", meaning: "بزرگ", lesson: 1, lessonLabel: "درس ۱", pos: "adj." },
  { word: "happy", meaning: "خوشحال، شاد", lesson: 1, lessonLabel: "درس ۱", pos: "adj." },
  { word: "easy", meaning: "آسان، راحت", lesson: 2, lessonLabel: "درس ۲", pos: "adj." },
  { word: "quick", meaning: "سریع", lesson: 2, lessonLabel: "درس ۲", pos: "adj." },
  { word: "stop", meaning: "متوقف کردن، ایستادن", lesson: 3, lessonLabel: "درس ۳", pos: "v." },
];

test("Phase 3-1 (a): lookup resolves irregular verb past and participle forms (went, saw, written, bought, taught) to base verb with grammarNote", () => {
  const maps = buildMaps([], sampleVocab, [
    { base: "go", past: "went", participle: "gone", meaning: "رفتن" },
    { base: "write", past: "wrote", participle: "written", meaning: "نوشتن" },
  ]);

  const wentHit = lookup(maps, "went");
  assert.equal(wentHit.word, "go");
  assert.equal(wentHit.queriedForm, "went");
  assert.equal(wentHit.vocab?.meaning, "رفتن");
  assert.ok(wentHit.grammarNote?.includes("go"), "went must include grammarNote referencing base verb go");

  const writtenHit = lookup(maps, "written");
  assert.equal(writtenHit.word, "write");
  assert.equal(writtenHit.vocab?.meaning, "نوشتن");
  assert.ok(writtenHit.grammarNote?.includes("write"));

  // Built-in CORE_IRREGULAR_VERBS fallback even if not in bookVerbs array
  const boughtHit = lookup(maps, "bought");
  assert.equal(boughtHit.word, "buy");
  assert.equal(boughtHit.vocab?.meaning, "خریدن");

  const taughtHit = lookup(maps, "taught");
  assert.equal(taughtHit.word, "teach");
  assert.ok(taughtHit.vocab?.meaning.includes("درس دادن"));

  const sawHit = lookup(maps, "saw");
  assert.equal(sawHit.word, "see");
  assert.equal(sawHit.vocab?.meaning, "دیدن");
});

test("Phase 3-1 (b): lookup resolves conversation contractions and titles (I'd, you're, won't, can't, didn't, let's, Mr., Mrs., Ms., Dr.)", () => {
  const maps = buildMaps([], sampleVocab);

  const idHit = lookup(maps, normalize("I'd"));
  assert.ok(idHit.vocab?.meaning.includes("مایل"), "I'd must resolve with Persian meaning");
  assert.ok(idHit.grammarNote?.includes("I would"));

  const wontHit = lookup(maps, normalize("won't"));
  assert.ok(wontHit.grammarNote?.includes("will not"));
  assert.ok(wontHit.vocab?.meaning.includes("نخواهد"));

  const letsHit = lookup(maps, normalize("let's"));
  assert.ok(letsHit.grammarNote?.includes("let us"));

  const mrHit = lookup(maps, normalize("Mr."));
  assert.equal(mrHit.vocab?.meaning, "آقا (پیش از نام خانوادگی مردان)");

  const drHit = lookup(maps, normalize("Dr."));
  assert.equal(drHit.vocab?.meaning, "دکتر");
});

test("Phase 3-1 (c): lookup resolves comparative/superlative adjectives (-er/-est/-ier/-iest), doubled consonants, and -ily/-ly adverbs", () => {
  const maps = buildMaps([], sampleVocab);

  const biggerHit = lookup(maps, "bigger");
  assert.equal(biggerHit.word, "big");
  assert.equal(biggerHit.vocab?.meaning, "بزرگ");
  assert.ok(biggerHit.grammarNote?.includes("صفت تفضیلی"));

  const happiestHit = lookup(maps, "happiest");
  assert.equal(happiestHit.word, "happy");
  assert.equal(happiestHit.vocab?.meaning, "خوشحال، شاد");
  assert.ok(happiestHit.grammarNote?.includes("صفت عالی"));

  const easilyHit = lookup(maps, "easily");
  assert.equal(easilyHit.word, "easy");
  assert.equal(easilyHit.vocab?.meaning, "آسان، راحت");
  assert.ok(easilyHit.grammarNote?.includes("قید"));

  const quicklyHit = lookup(maps, "quickly");
  assert.equal(quicklyHit.word, "quick");
  assert.equal(quicklyHit.vocab?.meaning, "سریع");

  const stoppedHit = lookup(maps, "stopped");
  assert.equal(stoppedHit.word, "stop");
  assert.equal(stoppedHit.vocab?.meaning, "متوقف کردن، ایستادن");
});
