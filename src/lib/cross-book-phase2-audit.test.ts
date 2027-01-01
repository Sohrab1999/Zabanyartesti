import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { resolveSentenceSourceView } from "@/components/book/lookup/interactive-sentence-card";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const MICRO_FONT_RE = /text-\[(?:8|8\.5|9|9\.5|10|10\.5)px\]/;

test("Phase 2.1: InteractiveSentenceCard unifies SpeakButton, <mark>, paragraph toggle, and source jump across WordContextSection & WordBookBadges", () => {
  assert.equal(resolveSentenceSourceView("conversation"), "texts");
  assert.equal(resolveSentenceSourceView("reading"), "texts");
  assert.equal(resolveSentenceSourceView("grammar"), "grammar");
  assert.equal(resolveSentenceSourceView("quote"), "contents");

  const cardSrc = readSrc("src/components/book/lookup/interactive-sentence-card.tsx");
  assert.ok(cardSrc.includes("<SpeakButton"), "InteractiveSentenceCard must include SpeakButton audio playback");
  assert.ok(cardSrc.includes("<mark"), "InteractiveSentenceCard must highlight matched span with <mark>");
  assert.ok(cardSrc.includes("نمایش پاراگراف کامل"), "InteractiveSentenceCard must support full paragraph expansion");
  assert.ok(cardSrc.includes("باز کردن متن"), "InteractiveSentenceCard must expose source jump button");

  const ctxSection = readSrc("src/components/book/word-context-section.tsx");
  const badgesSrc = readSrc("src/components/book/dictionary/word-book-badges.tsx");
  const panelSrc = readSrc("src/components/book/dictionary/word-book-context-panel.tsx");
  assert.ok(ctxSection.includes("<InteractiveSentenceCard"), "WordContextSection must render InteractiveSentenceCard");
  assert.ok(badgesSrc.includes("<WordBookContextPanel"), "WordBookBadges must delegate sentence list to WordBookContextPanel");
  assert.ok(panelSrc.includes("<InteractiveSentenceCard"), "WordBookContextPanel must render InteractiveSentenceCard");
  assert.ok(!badgesSrc.includes("<SpeakButton"), "WordBookBadges must delegate sentence audio rendering to InteractiveSentenceCard");
});

test("Phase 2.2: >=11px Persian legibility floor, Zero-Pill discipline, compact metadata, and combined Tab 2 counter in LookupPopover", () => {
  const checkedFiles = [
    "src/components/book/lookup/interactive-sentence-card.tsx",
    "src/components/book/lookup/cross-book-hit-item.tsx",
    "src/components/book/cross-book-section.tsx",
    "src/components/book/word-context-section.tsx",
  ];

  for (const rel of checkedFiles) {
    const src = readSrc(rel);
    assert.ok(!MICRO_FONT_RE.test(src), `${rel} must not use sub-11px Persian micro-fonts`);
    assert.ok(!src.includes("rounded-full"), `${rel} must avoid rounded-full pill clutter`);
  }

  const ctxSection = readSrc("src/components/book/word-context-section.tsx");
  assert.ok(!ctxSection.includes("فقط‌خواندنی"), "WordContextSection must remove redundant read-only boilerplate line");

  const popoverSrc = readSrc("src/components/book/lookup/lookup-popover.tsx");
  assert.ok(popoverSrc.includes("useWordContextLookup"), "LookupPopover must read active-book sentence count via useWordContextLookup");
  assert.ok(popoverSrc.includes("examplesTabCount"), "LookupPopover must display combined sentences + cross-book count on Tab 2");
  assert.ok(popoverSrc.includes("onClose={onClose}"), "LookupPopover must pass onClose to WordContextSection");
});

test("Phase 2 architecture ceiling: all Phase 2 created/modified files stay strictly <= 200 lines", () => {
  const phase2Files = [
    "src/components/book/lookup/interactive-sentence-card.tsx",
    "src/components/book/lookup/context-sentence-item.tsx",
    "src/components/book/dictionary/word-book-badges.tsx",
    "src/components/book/lookup/cross-book-hit-item.tsx",
    "src/components/book/cross-book-section.tsx",
    "src/components/book/word-context-section.tsx",
    "src/components/book/lookup/lookup-popover.tsx",
    "src/lib/cross-book-phase2-audit.test.ts",
  ];
  for (const rel of phase2Files) {
    const lines = readSrc(rel).trimEnd().split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
  }
});
