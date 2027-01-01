import test from "node:test";
import assert from "node:assert/strict";
import { normalize, buildMaps, lookup, segmentText } from "./word-tokenizer";
import type { DictEntry, VocabEntry } from "@/data/types";

const sampleDict: DictEntry[] = [
  {
    word: "study",
    phonetic: "/ˈstʌdi/",
    pos: "verb",
    definition: "devote time to learning",
    examples: ["She studies every day."],
    lesson: 1,
  },
];

const sampleVocab: VocabEntry[] = [
  { word: "study", meaning: "مطالعه کردن", lesson: 1, lessonLabel: "Lesson 1" },
  { word: "based on", meaning: "بر اساسِ", lesson: 2, lessonLabel: "Lesson 2" },
  { word: "make a decision", meaning: "تصمیم گرفتن", lesson: 3, lessonLabel: "Lesson 3" },
];

test("normalize strips punctuation and normalizes smart apostrophes", () => {
  assert.equal(normalize("  Don’t! "), "don't");
  assert.equal(normalize("Based On..."), "based on");
});

test("lookup resolves morphological variants and collocation fallback", () => {
  const maps = buildMaps(sampleDict, sampleVocab);

  const pluralHit = lookup(maps, "studies");
  assert.equal(pluralHit.word, "study");
  assert.equal(pluralHit.vocab?.meaning, "مطالعه کردن");

  const collocationHit = lookup(maps, "decision");
  assert.equal(collocationHit.word, "decision");
  assert.equal(collocationHit.related?.length, 1);
  assert.equal(collocationHit.related?.[0]?.word, "make a decision");
});

test("segmentText merges known two-word phrases separated by whitespace", () => {
  const maps = buildMaps(sampleDict, sampleVocab);
  const segs = segmentText("It is based on hard study.", maps);
  const wordSegs = segs.filter((s) => s.kind === "word");
  assert.deepEqual(
    wordSegs.map((w) => w.norm),
    ["it", "is", "based on", "hard", "study"],
  );
});
