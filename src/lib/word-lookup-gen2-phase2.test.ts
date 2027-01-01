import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  LOCAL_WORD_NOTES_KEY,
  clearLocalBookNotes,
  deleteLocalWordNote,
  formatSavedSentenceNote,
  loadLocalWordNotes,
  mergeLocalNotesWithRemote,
  saveLocalWordNote,
} from "./local-word-notes";
import { isSentenceDuplicateOfContext, orderContextSentences } from "./context-sentence-order";
import { isSentencePinnedInNote } from "../hooks/use-pin-sentence-note";
import { ensureNotes, getCachedNotesState, persistWordNote } from "../hooks/use-word-notes";
import type { ContextSentence } from "./word-in-context";

function installMockStorage() {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = {
    localStorage: mockLocalStorage,
    dispatchEvent: () => true,
  };
  return {
    store,
    restore: () => {
      if (prevWindow === undefined) delete (globalThis as Record<string, unknown>).window;
      else (globalThis as Record<string, unknown>).window = prevWindow;
    },
  };
}

function makeSentence(en: string, sentIdx: number): ContextSentence {
  const idx = Math.max(0, en.toLowerCase().indexOf("endangered"));
  return {
    bookId: "vision-one",
    refKind: "reading",
    refId: `r-${sentIdx}`,
    sentIdx,
    en,
    fa: "ترجمه نمونه",
    level: "sentence",
    spanStart: idx,
    spanEnd: idx + "endangered".length,
    source: { contentType: "reading", lessonLabel: "درس ۱", printedSource: "درس ۱ — ریدینگ" },
  };
}

test("Phase 2.1: local-word-notes saves, loads, deletes, clears, and merges without overwriting remote notes", () => {
  const env = installMockStorage();
  try {
    const saved = saveLocalWordNote("vision-one", "endangered", "نکته مهمان برای حفظ");
    assert.equal(saved.word, "endangered");
    assert.ok(env.store.has(LOCAL_WORD_NOTES_KEY));

    const loaded = loadLocalWordNotes("vision-one");
    assert.equal(loaded.get("endangered")?.note, "نکته مهمان برای حفظ");

    const remote = new Map([
      ["endangered", { id: "r1", book: "vision-one", word: "endangered", note: "نکته ابری", updatedAt: "2026-01-01" }],
      ["habitat", { id: "r2", book: "vision-one", word: "habitat", note: "زیستگاه", updatedAt: "2026-01-01" }],
    ]);
    saveLocalWordNote("vision-one", "protect", "محافظت کردن");
    const { merged, toUpload } = mergeLocalNotesWithRemote(loadLocalWordNotes("vision-one"), remote, 500);
    assert.equal(merged.size, 3);
    assert.ok(merged.get("endangered")?.note.includes("نکته ابری"));
    assert.ok(merged.get("endangered")?.note.includes("نکته مهمان برای حفظ"));
    assert.equal(merged.get("protect")?.note, "محافظت کردن");
    assert.equal(toUpload.length, 2);

    deleteLocalWordNote("vision-one", "protect");
    assert.equal(loadLocalWordNotes("vision-one").has("protect"), false);

    clearLocalBookNotes("vision-one");
    assert.equal(loadLocalWordNotes("vision-one").size, 0);
  } finally {
    env.restore();
  }
});

test("Phase 2.1: guest persistWordNote & ensureNotes hydrate from localStorage while keeping status='guest'", async () => {
  const env = installMockStorage();
  try {
    const ok = await persistWordNote("vision-one", "wildlife", "حیات‌وحش روی دستگاه", undefined, { guest: true });
    assert.equal(ok, true);
    ensureNotes("vision-one", false);
    const st = getCachedNotesState("vision-one");
    assert.equal(st?.status, "guest");
    assert.equal(st?.rows.get("wildlife")?.note, "حیات‌وحش روی دستگاه");
  } finally {
    env.restore();
  }
});

test("Phase 2.1: isSentencePinnedInNote and formatSavedSentenceNote detect duplicates persistently", () => {
  const sent = makeSentence("We must protect endangered animals.", 0);
  assert.equal(isSentencePinnedInNote("", sent), false);
  assert.equal(isSentencePinnedInNote("«We must protect endangered animals.» (درس ۱)", sent), true);

  const first = formatSavedSentenceNote("", "We will protect endangered animals.", 500);
  assert.equal(first.alreadySaved, false);
  assert.equal(first.nextNote, "جملهٔ من: «We will protect endangered animals.»");

  const dup = formatSavedSentenceNote(first.nextNote, "we will protect endangered animals.", 500);
  assert.equal(dup.alreadySaved, true);
});

test("Phase 2.2: orderContextSentences pushes active-reading duplicate sentence behind fresh sentences", () => {
  const activeParagraph =
    "Today, there are some endangered animals on Earth. It means that we can find only a few of them around us.";
  const dupSent = makeSentence("Today, there are some endangered animals on Earth.", 0);
  const fresh1 = makeSentence("Many endangered animals need safe habitats.", 1);
  const fresh2 = makeSentence("People should care about endangered wildlife.", 2);

  assert.equal(isSentenceDuplicateOfContext(dupSent.en, activeParagraph), true);
  assert.equal(isSentenceDuplicateOfContext(fresh1.en, activeParagraph), false);

  const ordered = orderContextSentences([dupSent, fresh1, fresh2], activeParagraph);
  assert.equal(ordered[0]?.en, fresh1.en);
  assert.equal(ordered[1]?.en, fresh2.en);
  assert.equal(ordered[2]?.en, dupSent.en);
});

test("Phase 2 architectural contracts: no guest login wall, Cloze connected, sentence bridge present, strict <= 200 lines", () => {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8");

  const noteSec = read("src/components/book/lookup/word-note-section.tsx");
  assert.equal(/if\s*\(\s*guest\s*\)\s*\{/.test(noteSec), false, "word-note-section must not block guests behind a login wall");
  assert.match(noteSec, /data-guest-sync-notice="true"/);

  const popover = read("src/components/book/lookup/lookup-popover.tsx");
  assert.match(popover, /<ContextualClozePanel/);
  assert.match(popover, /sentencesOverride=\{orderedContext\}/);
  assert.match(popover, /data-has-note=\{hasSavedNote/);

  const widget = read("src/components/book/lookup/sentence-check-widget.tsx");
  assert.equal(/if\s*\(\s*scopedKey\s*!==\s*scopeKey\s*\)/.test(widget), false, "no render-body setState in SentenceCheckWidget");
  assert.match(widget, /ذخیرهٔ جمله در یادداشت/);
  assert.match(widget, /formatSavedSentenceNote/);

  const localLibLines = read("src/lib/local-word-notes.ts").split("\n").length;
  assert.ok(localLibLines <= 125, `local-word-notes.ts has ${localLibLines} lines`);

  const checkedFiles = [
    "src/lib/local-word-notes.ts",
    "src/lib/context-sentence-order.ts",
    "src/hooks/use-word-notes.ts",
    "src/hooks/use-pin-sentence-note.ts",
    "src/components/book/lookup/word-note-section.tsx",
    "src/components/book/lookup/sentence-check-widget.tsx",
    "src/components/book/word-context-section.tsx",
    "src/components/book/lookup/lookup-popover.tsx",
    "src/components/book/word-lookup.tsx",
  ];
  for (const rel of checkedFiles) {
    const lines = read(rel).split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (exceeds 200)`);
  }
});
