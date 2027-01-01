import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  computeLookupPosition,
  computeMobileAnchorScrollDelta,
  DESKTOP_POPOVER_WIDTH,
  DESKTOP_PREFERRED_MAX_HEIGHT,
  SAFE_HEADER_TOP,
} from "@/lib/lookup-position";
import { containsTargetWord, evaluateSentenceLocally } from "@/lib/sentence-checker";
import { buildSentenceStarters } from "@/components/book/lookup/inline-study-helpers";
import {
  clearLocalBookNotes,
  deleteLocalWordNote,
  formatSavedSentenceNote,
  loadLocalWordNotes,
  mergeLocalNotesWithRemote,
  saveLocalWordNote,
} from "@/lib/local-word-notes";
import { isSentencePinnedInNote } from "@/hooks/use-pin-sentence-note";
import { createSpeakSessionController } from "@/lib/speak-session";
import { clampPanOffset, formatZoomLabelFa } from "@/lib/lightbox-pan";
import type { ContextSentence } from "@/lib/word-in-context";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const lineCount = (rel: string) => readSrc(rel).trimEnd().split("\n").length;

const MICRO_FONT_RE = /text-\[(?:8|8\.5|9|9\.5|10|10\.5)px\]/;
const RAW_EMOJI_RE = /[📝🔑✏️💡⚠️🔗🌱📘📗📙📕📒📓]/u;

function withMockStorage(fn: () => void) {
  const store = new Map<string, string>();
  const prev = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
      clear: () => { store.clear(); },
    },
    dispatchEvent: () => true,
  };
  try { fn(); } finally {
    if (prev === undefined) delete (globalThis as Record<string, unknown>).window;
    else (globalThis as Record<string, unknown>).window = prev;
  }
}

test("Gen-2 Positioning: 384px desktop popover, safe bounds, and mobile bottom sheet anchor scroll", () => {
  assert.equal(DESKTOP_POPOVER_WIDTH, 384);
  assert.equal(DESKTOP_PREFERRED_MAX_HEIGHT, 540);

  const desktop = computeLookupPosition({ x: 520, y: 240, anchorTop: 214, viewportWidth: 1440, viewportHeight: 900 });
  assert.equal(desktop.placement, "bottom");
  assert.equal(desktop.width, 384);
  assert.equal(desktop.maxHeight, 540);
  assert.ok((desktop.top ?? 0) >= SAFE_HEADER_TOP);

  const mobile = computeLookupPosition({ x: 195, y: 650, anchorTop: 624, viewportWidth: 390, viewportHeight: 844 });
  assert.equal(mobile.placement, "mobile-sheet");
  assert.ok(mobile.maxHeight <= 844);

  const scrollDelta = computeMobileAnchorScrollDelta({ wordTop: 650, wordBottom: 682, viewportWidth: 390, viewportHeight: 844 });
  assert.ok(scrollDelta > 250, `Expected mobile anchor scroll > 250px, got ${scrollDelta}`);
  assert.equal(computeMobileAnchorScrollDelta({ wordTop: 650, wordBottom: 682, viewportWidth: 1280, viewportHeight: 800 }), 0);
});

test("Gen-2 Sentence Checker: preserves valid modal+verb forms, blocks save/savage false match, natural starters", async () => {
  const validModals = [
    ["We will pass the final test.", "pass"],
    ["She can bring her notebook tomorrow.", "bring"],
    ["They will need clean water soon.", "need"],
    ["You should feed the injured bird.", "feed"],
  ] as const;
  for (const [sent, target] of validModals) {
    const res = await evaluateSentenceLocally({ sentence: sent, word: target, book: { id: "vision-one" } });
    assert.equal(res.score, 100, `Expected 100 for "${sent}", got ${res.score} (${res.correctedSentence})`);
    assert.equal(res.correctedSentence, sent);
  }

  assert.equal(containsTargetWord("That was a savage storm.", "save"), false);
  assert.equal(containsTargetWord("We saved the endangered animals.", "save"), true);

  const starters = buildSentenceStarters("endangered", "adj.");
  assert.equal(starters.length, 3);
  for (const s of starters) {
    assert.equal(/learned how to use|means something important/i.test(s), false, `Meta-sentence detected: ${s}`);
  }
});

test("Gen-2 Local Notes & Pinning: guest persistence, safe cloud merge, and duplicate/pin detection", () => {
  withMockStorage(() => {
    saveLocalWordNote("vision-one", "endangered", "یادداشت مهمان");
    assert.equal(loadLocalWordNotes("vision-one").get("endangered")?.note, "یادداشت مهمان");

    const remote = new Map([
      ["endangered", { id: "r1", book: "vision-one", word: "endangered", note: "یادداشت ابری", updatedAt: "2026-01-01" }],
    ]);
    const { merged, toUpload } = mergeLocalNotesWithRemote(loadLocalWordNotes("vision-one"), remote, 500);
    assert.ok(merged.get("endangered")?.note.includes("یادداشت ابری"));
    assert.ok(merged.get("endangered")?.note.includes("یادداشت مهمان"));
    assert.equal(toUpload.length, 1);

    deleteLocalWordNote("vision-one", "endangered");
    assert.equal(loadLocalWordNotes("vision-one").has("endangered"), false);
    clearLocalBookNotes("vision-one");
  });

  const sample: ContextSentence = {
    bookId: "vision-one", refKind: "reading", refId: "r1", sentIdx: 0,
    en: "We must protect endangered animals.", fa: "باید از حیوانات در معرض خطر محافظت کنیم.",
    level: "sentence", spanStart: 16, spanEnd: 26,
    source: { contentType: "reading", lessonLabel: "درس ۱", printedSource: "درس ۱ — ریدینگ" },
  };
  assert.equal(isSentencePinnedInNote("", sample), false);
  assert.equal(isSentencePinnedInNote("«We must protect endangered animals.» (درس ۱)", sample), true);

  const saved = formatSavedSentenceNote("", "We will protect endangered animals.", 500);
  assert.equal(saved.alreadySaved, false);
  assert.equal(formatSavedSentenceNote(saved.nextNote, "we will protect endangered animals.", 500).alreadySaved, true);
});

test("Gen-2 SpeakSession & Lightbox Pan: stopSpeaking invokes prior onEnd once, pan clamps cleanly", () => {
  let ducked = false;
  let endedFirst = 0;
  let endedSecond = 0;
  const ctrl = createSpeakSessionController((v) => { ducked = v; });

  ctrl.beginSession(() => { endedFirst += 1; });
  assert.equal(endedFirst, 0);
  ctrl.beginSession(() => { endedSecond += 1; });
  assert.equal(endedFirst, 1, "Starting a second utterance must finish the first button's onEnd");
  ctrl.stopAll();
  assert.equal(endedSecond, 1, "stopAll() must invoke active onEnd exactly once");
  ctrl.stopAll();
  assert.equal(endedSecond, 1, "Repeated stopAll() must remain idempotent");
  assert.equal(ducked, false);

  assert.equal(formatZoomLabelFa(false), "۱×");
  assert.equal(formatZoomLabelFa(true), "۱٫۴×");
  assert.deepEqual(clampPanOffset(300, -250, 400, 400, 1.4), { x: 80, y: -80 });
  assert.deepEqual(clampPanOffset(30, -20, 400, 400, 1), { x: 0, y: 0 });
});

test("Gen-2 Architecture & Design-System Lock: <=185 lines, 0 <Badge>, 0 <11px fonts, 0 raw UI emojis", () => {
  const dirs = ["src/components/book/lookup", "src/components/book/atlas"];
  const ecosystemFiles = [
    ...dirs.flatMap((dir) =>
      fs.readdirSync(path.join(ROOT, dir)).filter((f) => /\.(ts|tsx)$/.test(f)).map((f) => `${dir}/${f}`),
    ),
    "src/components/book/word-lookup.tsx",
    "src/components/book/word-context-section.tsx",
    "src/lib/speak.ts",
    "src/hooks/use-word-notes.ts",
    "src/hooks/word-notes-store.ts",
    "src/lib/speak-browser-voice.ts",
  ];

  for (const rel of ecosystemFiles) {
    const src = readSrc(rel);
    const lines = lineCount(rel);
    assert.ok(lines <= 185, `${rel} has ${lines} lines (must be <= 185)`);
    assert.equal(/<Badge\b/.test(src), false, `${rel} must not use <Badge>`);
    assert.equal(MICRO_FONT_RE.test(src), false, `${rel} must not use sub-11px fonts`);
    assert.equal(RAW_EMOJI_RE.test(src), false, `${rel} must not contain raw UI emojis`);
  }

  assert.ok(lineCount("src/components/book/word-context-section.tsx") <= 160);
  assert.ok(lineCount("src/components/book/lookup/lookup-popover.tsx") <= 165);
  assert.ok(lineCount("src/components/book/word-lookup.tsx") <= 155);
  assert.ok(lineCount("src/lib/speak.ts") <= 165);
  assert.ok(lineCount("src/components/book/atlas/vocab-lightbox.tsx") <= 165);
});
