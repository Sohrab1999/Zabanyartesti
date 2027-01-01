import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function lineCount(relPath: string): number {
  return readFile(relPath).split("\n").length;
}

describe("Mobile Optimization Phase 1 Audit (Header Context, Categorized MobileNav & Scroll Trap Removal)", () => {
  it("1-1 (a): AppHeader displays book title, grade, and active tab label on mobile without hiding context", () => {
    const headerSrc = readFile("src/components/book/app-header.tsx");
    assert.ok(headerSrc.includes("activeTabLabel"), "AppHeader must compute and display activeTabLabel");
    assert.ok(headerSrc.includes("sm:hidden"), "AppHeader must render compact grade and active tab subtitle on mobile");
    assert.ok(lineCount("src/components/book/app-header.tsx") <= 200, "app-header.tsx must be <= 200 lines");
  });

  it("1-1 (b): MobileNav groups secondary items by NAV_GROUPS and highlights active secondary view", () => {
    const mobileNavSrc = readFile("src/components/book/mobile-nav.tsx");
    assert.ok(mobileNavSrc.includes("getGroupedBookNav"), "MobileNav must use getGroupedBookNav for categorized sheet");
    assert.ok(mobileNavSrc.includes("activeSecondaryItem"), "MobileNav must display active secondary tab label on More button");
    assert.ok(mobileNavSrc.includes("max-h-[75dvh]"), "MobileNav drawer must use dynamic viewport height max-h-[75dvh]");
    assert.ok(lineCount("src/components/book/mobile-nav.tsx") <= 200, "mobile-nav.tsx must be <= 200 lines");
  });

  it("1-2 (a): VocabularyView uses single-line horizontal snap-x strip for lessons and collapsible mobile voice settings", () => {
    const vocabViewSrc = readFile("src/components/book/vocabulary-view.tsx");
    assert.ok(vocabViewSrc.includes("overflow-x-auto") && vocabViewSrc.includes("snap-x"), "Lesson chips must scroll horizontally on mobile");
    assert.ok(vocabViewSrc.includes("mobileOpen") && vocabViewSrc.includes("SlidersHorizontal"), "VoiceSpeedControl must be collapsible on mobile");
    assert.ok(lineCount("src/components/book/vocabulary-view.tsx") <= 200, "vocabulary-view.tsx must be <= 200 lines");
  });

  it("1-2 (b): NotebookView removes nested mobile scroll trap (max-h-96) and scopes independent scroll to lg+", () => {
    const notebookSrc = readFile("src/components/book/notebook-view.tsx");
    assert.ok(!notebookSrc.includes("max-h-96"), "NotebookView must not trap mobile touch scrolling with max-h-96");
    assert.ok(notebookSrc.includes("lg:max-h-[68vh] lg:overflow-y-auto"), "NotebookView list scroll must only activate on lg+");
    assert.ok(lineCount("src/components/book/notebook-view.tsx") <= 200, "notebook-view.tsx must be <= 200 lines");
  });
});
