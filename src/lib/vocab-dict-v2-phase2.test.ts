import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { VocabEntry } from "@/data/types";
import {
  isEditableTarget,
  resolveVocabKeyboardAction,
} from "../components/book/vocab/use-vocab-keyboard-nav";
import {
  queryVocabEntries,
  VOCAB_POS_OPTIONS,
  VOCAB_SORT_OPTIONS,
} from "../components/book/vocab/vocab-query-helpers";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const WORDS: VocabEntry[] = [
  { word: "zebra", meaning: "گورخر", lesson: 1, lessonLabel: "درس ۱", pos: "n." },
  { word: "protect", meaning: "محافظت کردن", lesson: 1, lessonLabel: "درس ۱", pos: "v." },
  { word: "ancient", meaning: "باستانی", lesson: 2, lessonLabel: "درس ۲", pos: "adj." },
  { word: "carefully", meaning: "با دقت", lesson: 2, lessonLabel: "درس ۲", pos: "adv." },
  { word: "create", meaning: "آفریدن", lesson: 2, lessonLabel: "درس ۲", pos: "v." },
];

describe("Vocabulary Explorer & Smart Dictionary v2 — Phase 2 Toolbar, Inspector & Keyboard", () => {
  it("2-2: queryVocabEntries filters by status, POS, bilingual query, and supports all 4 sort modes", () => {
    const learned = new Set(["zebra", "ancient"]);
    const starred = new Set(["carefully", "create"]);
    const base = {
      query: "",
      statusFilter: "all" as const,
      posFilter: "all" as const,
      isLearned: (w: string) => learned.has(w),
      hasStar: (w: string) => starred.has(w),
    };

    assert.equal(VOCAB_SORT_OPTIONS.length, 6);
    assert.equal(VOCAB_POS_OPTIONS.length, 5);

    const verbs = queryVocabEntries(WORDS, { ...base, posFilter: "verb", sortBy: "lesson" });
    assert.deepEqual(verbs.map((w) => w.word), ["protect", "create"]);

    const unlearnedVerbs = queryVocabEntries(WORDS, {
      ...base,
      statusFilter: "unlearned",
      posFilter: "verb",
      query: "آفریدن",
      sortBy: "lesson",
    });
    assert.deepEqual(unlearnedVerbs.map((w) => w.word), ["create"]);

    const alpha = queryVocabEntries(WORDS, { ...base, sortBy: "alpha" });
    assert.deepEqual(alpha.map((w) => w.word), ["ancient", "carefully", "create", "protect", "zebra"]);

    const unlearnedFirst = queryVocabEntries(WORDS, { ...base, sortBy: "unlearned-first" });
    assert.deepEqual(unlearnedFirst.slice(0, 3).map((w) => w.word), ["protect", "carefully", "create"]);
    assert.deepEqual(unlearnedFirst.slice(3).map((w) => w.word), ["zebra", "ancient"]);

    const starredFirst = queryVocabEntries(WORDS, { ...base, sortBy: "starred-first" });
    assert.deepEqual(starredFirst.slice(0, 2).map((w) => w.word), ["carefully", "create"]);
  });

  it("2-4: resolveVocabKeyboardAction maps all shortcuts and guards editable elements & modifier combos", () => {
    assert.equal(resolveVocabKeyboardAction({ key: "ArrowDown" }), "next");
    assert.equal(resolveVocabKeyboardAction({ key: "ArrowUp" }), "prev");
    assert.equal(resolveVocabKeyboardAction({ key: "l" }), "toggle-learned");
    assert.equal(resolveVocabKeyboardAction({ key: "L" }), "toggle-learned");
    assert.equal(resolveVocabKeyboardAction({ key: "s" }), "toggle-star");
    assert.equal(resolveVocabKeyboardAction({ key: "p" }), "pronounce");
    assert.equal(resolveVocabKeyboardAction({ key: "/" }), "focus-search");

    assert.equal(resolveVocabKeyboardAction({ key: "s", ctrlKey: true }), null);
    assert.equal(resolveVocabKeyboardAction({ key: "l", metaKey: true }), null);
    assert.equal(resolveVocabKeyboardAction({ key: "p", altKey: true }), null);

    assert.equal(isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "TEXTAREA" } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "SELECT" } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "BUTTON" } as unknown as EventTarget), false);

    assert.equal(
      resolveVocabKeyboardAction({ key: "l", target: { tagName: "INPUT" } as unknown as EventTarget }),
      null,
    );
    assert.equal(
      resolveVocabKeyboardAction({ key: "/", target: { tagName: "SELECT" } as unknown as EventTarget }),
      null,
    );
  });

  it("2-1 & 2-3 Architecture Audit: unified WordInspectorBody, VoiceSpeedPopover, Zero-Pill, and line ceilings", () => {
    const viewSrc = readSrc("src/components/book/vocabulary-view.tsx");
    const popoverSrc = readSrc("src/components/book/vocab/voice-speed-popover.tsx");
    const bodySrc = readSrc("src/components/book/vocab/word-inspector-body.tsx");
    const desktopSrc = readSrc("src/components/book/vocab/desktop-word-inspector.tsx");
    const mobileSrc = readSrc("src/components/book/vocab/mobile-word-sheet.tsx");

    assert.ok(viewSrc.includes("<VoiceSpeedPopover"), "VocabularyView must render compact VoiceSpeedPopover");
    assert.ok(popoverSrc.includes("PopoverTrigger") && popoverSrc.includes("VOICE_SPEED_OPTIONS"));
    assert.ok(desktopSrc.includes("<WordInspectorBody"), "DesktopWordInspector must delegate to WordInspectorBody");
    assert.ok(mobileSrc.includes("<WordInspectorBody"), "MobileWordSheet must delegate to WordInspectorBody");
    assert.ok(bodySrc.includes("seedReviewFromQuiz") && bodySrc.includes("showSlow"), "WordInspectorBody must provide SRS + slow audio");
    assert.equal(bodySrc.includes("<Badge"), false, "WordInspectorBody must follow Zero-Pill discipline");
    assert.equal(bodySrc.includes("<Sparkles"), false, "WordInspectorBody must not render decorative Sparkles");
    assert.equal(/\btext-\[(?:8|9|10)(?:\.\d+)?px\]/.test(bodySrc), false, "WordInspectorBody must stay >= 11px");

    const phase2VocabFiles = [
      "src/components/book/vocabulary-view.tsx",
      "src/components/book/vocab/voice-speed-popover.tsx",
      "src/components/book/vocab/vocab-query-helpers.ts",
      "src/components/book/vocab/vocab-filter-bar.tsx",
      "src/components/book/vocab/word-inspector-body.tsx",
      "src/components/book/vocab/desktop-word-inspector.tsx",
      "src/components/book/vocab/mobile-word-sheet.tsx",
      "src/components/book/vocab/use-vocab-keyboard-nav.ts",
    ];
    for (const rel of phase2VocabFiles) {
      const lines = readSrc(rel).split("\n").length;
      assert.ok(lines <= 180, `${rel} has ${lines} lines (Phase 2 DoD requires <= 180)`);
    }

    const gridLines = readSrc("src/components/book/vocab-card-grid.tsx").split("\n").length;
    assert.ok(gridLines <= 200, `vocab-card-grid.tsx has ${gridLines} lines (must be <= 200)`);
  });
});
