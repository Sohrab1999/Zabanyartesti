import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { VocabEntry } from "@/data/types";
import {
  buildVocabMeaningMap,
  resolveDictEntryMeaningFa,
} from "../../components/book/dictionary/dictionary-helpers";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const lineCount = (rel: string) => read(rel).trimEnd().split("\n").length;

const SAMPLE_VOCAB: VocabEntry[] = [
  { lesson: 1, lessonLabel: "درس ۱", word: "endangered (adj.)", meaning: "در معرض خطر انقراض", pos: "adj." },
  { lesson: 1, lessonLabel: "درس ۱", word: "alive", meaning: "زنده", pos: "adj." },
];

test("Phase 3.3 pure helpers: buildVocabMeaningMap & resolveDictEntryMeaningFa supply Persian meanings with fallback", () => {
  const map = buildVocabMeaningMap(SAMPLE_VOCAB);
  assert.equal(map.get("alive"), "زنده");
  assert.equal(map.get("endangered"), "در معرض خطر انقراض");

  assert.equal(
    resolveDictEntryMeaningFa({ word: "endangered", definition: "in danger of extinction" }, map, false),
    "در معرض خطر انقراض",
  );
  assert.equal(
    resolveDictEntryMeaningFa({ word: "unlisted", definition: "English definition fallback" }, map, false),
    "English definition fallback",
  );
  assert.equal(
    resolveDictEntryMeaningFa({ word: "alive", definition: "زنده و پویا" }, map, true),
    "زنده و پویا",
  );
});

test("Phase 3.1 & 3.2: FlashcardIllustrationToggle obeys DS_CLEAN_ZERO (>=40px, zero-pill) and back face prevents mobile clipping", () => {
  const toggle = read("src/components/book/flashcard/flashcard-illustration-toggle.tsx");
  assert.equal(toggle.includes("rounded-full"), false, "FlashcardIllustrationToggle must not use rounded-full");
  assert.equal(/\bh-7\b/.test(toggle), false, "FlashcardIllustrationToggle must not use 28px h-7");
  assert.ok(toggle.includes("min-h-10"), "FlashcardIllustrationToggle must enforce >= 40px mobile touch target");
  assert.ok(toggle.includes("rounded-lg"), "FlashcardIllustrationToggle must use rounded-lg");

  const toolbar = read("src/components/book/flashcard/flashcard-toolbar.tsx");
  assert.ok(toolbar.includes("<FlashcardIllustrationToggle"), "FlashcardToolbar must integrate FlashcardIllustrationToggle");
  assert.ok(toolbar.includes("min-h-10"), "FlashcardToolbar controls must enforce mobile >= 40px height");

  const faces = read("src/components/book/flashcard/unified-srs-card-faces.tsx");
  assert.ok(faces.includes("h-16 w-16"), "back face must use compact 64px illustration on mobile");
  assert.ok(faces.includes("sm:h-24 sm:w-24"), "back face must keep 96px illustration on sm+ screens");
  assert.ok(faces.includes("my-auto"), "back face must use safe my-auto inside justify-start overflow-y-auto to prevent top clipping");
});

test("Phase 3.3: BookDictGrid passes meaningFa to VocabIllustration and exposes global images toggle", () => {
  const grid = read("src/components/book/dictionary/book-dict-grid.tsx");
  assert.ok(grid.includes("resolveDictEntryMeaningFa"), "BookDictGrid must resolve Persian meaningFa");
  assert.ok(grid.includes("meaningFa={resolveDictEntryMeaningFa("), "BookDictGrid must pass meaningFa to VocabIllustration");
  assert.ok(grid.includes("useShowImages") && grid.includes("setShowImages"), "BookDictGrid must wire global visual-prefs toggle");
  assert.equal(grid.includes("rounded-full"), false, "BookDictGrid must stay Zero-Pill compliant");
});

test("Phase 3.4 & 3.5: VocabIllustration zoom affordance + VocabLightbox v2 progressive load, UK/US, keyword cue & gallery nav", () => {
  const ill = read("src/components/book/atlas/vocab-illustration.tsx");
  assert.ok(ill.includes("opacity-80 sm:opacity-0 sm:group-hover:opacity-100"), "zoom icon must stay subtly visible on mobile");
  assert.ok(ill.includes("thumbUrl={match.thumbUrl}"), "VocabIllustration must pass thumbUrl to VocabLightbox");
  assert.ok(ill.includes("phoneticUs="), "VocabIllustration must pass phoneticUs to VocabLightbox");
  assert.ok(ill.includes('match.matchKind === "keyword" ? match.matchedToken : undefined'), "VocabIllustration must forward keyword matchedToken");

  const lb = read("src/components/book/atlas/vocab-lightbox.tsx");
  assert.ok(lb.includes("thumbUrl"), "VocabLightbox must render progressive thumbUrl layer");
  assert.ok(lb.includes("data-progressive-stage"), "VocabLightbox must expose progressive stage attribute");
  assert.ok(lb.includes("onError") && lb.includes("fullFailed"), "VocabLightbox must fall back cleanly to thumbUrl on full error");
  assert.ok(lb.includes("onPrev") && lb.includes("onNext"), "VocabLightbox must support optional gallery prev/next");
  assert.equal(lb.includes("rounded-full"), false, "VocabLightbox must remain Zero-Pill");

  const footer = read("src/components/book/atlas/vocab-lightbox-footer.tsx");
  assert.ok(footer.includes("<DialectPhoneticButtons"), "VocabLightboxFooter must mount DialectPhoneticButtons (UK/US)");
  assert.ok(footer.includes("تصویر مرتبط:"), "VocabLightboxFooter must show keyword cue when matchedToken exists");
  assert.equal(footer.includes("rounded-full"), false, "VocabLightboxFooter must remain Zero-Pill");

  const dialogHook = read("src/components/book/atlas/use-lightbox-dialog.ts");
  assert.ok(dialogHook.includes('"ArrowLeft"') && dialogHook.includes('"ArrowRight"'), "useLightboxDialog must bind ArrowLeft/ArrowRight");

  const inspector = read("src/components/book/vocab/word-inspector-body.tsx");
  assert.ok(inspector.includes("onPrev={index > 0 ? onPrev : undefined}"), "WordInspectorBody must wire Lightbox onPrev");
  assert.ok(inspector.includes("onNext={index + 1 < total ? onNext : undefined}"), "WordInspectorBody must wire Lightbox onNext");
});

test("Phase 3 architecture: all touched files obey strict line-count ceilings and O4 compliance", () => {
  const ceilings: [string, number][] = [
    ["src/components/book/flashcard/flashcard-illustration-toggle.tsx", 110],
    ["src/components/book/flashcard/flashcard-toolbar.tsx", 140],
    ["src/components/book/flashcard/unified-srs-card-faces.tsx", 185],
    ["src/components/book/dictionary/dictionary-helpers.ts", 170],
    ["src/components/book/dictionary/book-dict-grid.tsx", 200],
    ["src/components/book/atlas/use-lightbox-dialog.ts", 80],
    ["src/components/book/atlas/vocab-lightbox.tsx", 160],
    ["src/components/book/atlas/vocab-lightbox-footer.tsx", 110],
    ["src/components/book/atlas/vocab-illustration.tsx", 135],
    ["src/components/book/vocab/word-inspector-body.tsx", 170],
    ["src/lib/__tests__/visual-vocab-v2-phase3.test.ts", 160],
  ];
  for (const [rel, max] of ceilings) {
    const n = lineCount(rel);
    assert.ok(n <= max, `${rel} has ${n} lines (max ${max})`);
  }
});
