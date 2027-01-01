import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanHeadword,
  cleanSpeechText,
  expandHeadwordVariants,
  extractInlinePos,
} from "./word-clean";
import { buildMaps, lookup } from "./word-tokenizer";
import { VISION_ONE_BOOK } from "@/data/vision-one";
import type { VocabEntry } from "@/data/types";

test("1-1: cleanHeadword strips inline POS tags, past forms, and non-Latin noise", () => {
  assert.equal(cleanHeadword("order (n)"), "order");
  assert.equal(cleanHeadword("dress (n, v)"), "dress");
  assert.equal(cleanHeadword("light (n, adj, v)"), "light");
  assert.equal(cleanHeadword("medium (n,adj)"), "medium");
  assert.equal(cleanHeadword("find (found)"), "find");
  assert.equal(cleanHeadword("tiger ((ببر))"), "tiger");
  assert.equal(cleanHeadword("passport «پَسپُرت»"), "passport");
  assert.equal(cleanHeadword("fall = autumn"), "fall");
});

test("1-1: extractInlinePos extracts normalized POS from inline parenthetical markers", () => {
  assert.equal(extractInlinePos("order (n)"), "n.");
  assert.equal(extractInlinePos("dress (n, v)"), "n., v.");
  assert.equal(extractInlinePos("light (n, adj, v)"), "n., adj., v.");
  assert.equal(extractInlinePos("medium (n,adj)"), "n., adj.");
  assert.equal(extractInlinePos("find (found)"), undefined);
  assert.equal(extractInlinePos("depend (on)", "v."), "v.");
});

test("1-1: expandHeadwordVariants expands equals-separated synonyms and optional prepositions", () => {
  assert.deepEqual(expandHeadwordVariants("fall = autumn"), ["fall", "autumn"]);
  assert.deepEqual(expandHeadwordVariants("nobody = no one"), ["nobody", "no one"]);
  assert.deepEqual(expandHeadwordVariants("depend (on)"), ["depend", "depend on"]);
  assert.deepEqual(expandHeadwordVariants("(the) Caspian Sea"), ["caspian sea", "the caspian sea"]);
});

test("1-4: cleanSpeechText prepares clean English strings for TTS without reading POS letters", () => {
  assert.equal(cleanSpeechText("light (n, adj, v)"), "light");
  assert.equal(cleanSpeechText("passport «پَسپُرت»"), "passport");
  assert.equal(cleanSpeechText("fall = autumn"), "fall, autumn");
  assert.equal(cleanSpeechText("depend (on)"), "depend on");
  assert.equal(cleanSpeechText("find (found)"), "find");
});

test("1-2 & 1-3: buildMaps resolves inline POS words, prioritizes main lessons over lesson 0, and verifies Vision One fixes", () => {
  const sample: VocabEntry[] = [
    { word: "about", meaning: "درباره (مرور)", lesson: 0, grade: 7, lessonLabel: "پایه ۷ تا ۹" },
    { word: "about", meaning: "درباره، پیرامون (درس ۱)", lesson: 1, lessonLabel: "درس ۱" },
    { word: "close (v)", meaning: "بستن", lesson: 2, lessonLabel: "درس ۲" },
    { word: "close (n, adj)", meaning: "نزدیک، صمیمی", lesson: 2, lessonLabel: "درس ۲" },
    { word: "fall = autumn", meaning: "فصل پاییز", lesson: 0, lessonLabel: "پایه ۷ تا ۹" },
  ];

  const maps = buildMaps([], sample);

  // Main lesson (lesson 1) overrides review lesson (lesson 0)
  assert.equal(lookup(maps, "about").vocab?.meaning, "درباره، پیرامون (درس ۱)");

  // Same-lesson homographs are merged cleanly and reachable by clean headword
  const closeHit = lookup(maps, "close");
  assert.ok(closeHit.vocab?.meaning.includes("بستن"));
  assert.ok(closeHit.vocab?.meaning.includes("نزدیک"));
  assert.equal(closeHit.vocab?.pos, "v. | n., adj.");

  // Both sides of '=' are searchable
  assert.equal(lookup(maps, "autumn").vocab?.meaning, "فصل پاییز");

  // Real Vision One book lookup verification
  const v1Maps = buildMaps(VISION_ONE_BOOK.dictionary, VISION_ONE_BOOK.vocab.all);
  assert.equal(lookup(v1Maps, "tiger").vocab?.meaning, "ببر");
  assert.equal(lookup(v1Maps, "passport").vocab?.meaning, "گذرنامه، پاسپورت");
  assert.ok(lookup(v1Maps, "exercise").vocab?.meaning.includes("ورزش"));
  assert.equal(lookup(v1Maps, "exercise").vocab?.pos, "n., v.");
});
