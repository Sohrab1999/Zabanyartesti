import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Phase 3-1: MobileWordSheet bottom sheet exists and is wired into VocabCardGrid and VocabCardItem", () => {
  const sheetSrc = readSrc("src/components/book/vocab/mobile-word-sheet.tsx");
  assert.ok(sheetSrc.includes("DrawerContent"), "MobileWordSheet must use DrawerContent");
  assert.ok(sheetSrc.includes("max-h-[80dvh]"), "MobileWordSheet must cap height at 80dvh for mobile ergonomics");
  assert.ok(sheetSrc.includes("openWordInUniversalDictionary"), "MobileWordSheet must allow opening word in universal dictionary");

  const cardSrc = readSrc("src/components/book/vocab/vocab-card-item.tsx");
  assert.ok(cardSrc.includes("onOpenMobileSheet"), "VocabCardItem must accept onOpenMobileSheet callback");
  assert.ok(cardSrc.includes("window.innerWidth < 1024"), "VocabCardItem must route mobile taps (<1024px) to MobileWordSheet");

  const gridSrc = readSrc("src/components/book/vocab-card-grid.tsx");
  assert.ok(gridSrc.includes("<MobileWordSheet"), "VocabCardGrid must render MobileWordSheet");
  assert.ok(gridSrc.includes("setMobileSheetOpen(true)"), "VocabCardGrid must open MobileWordSheet when mobile trigger is tapped");
});

test("Phase 3-2: NotebookView floating action bar and search clear buttons in GlobalSearch & VocabCardGrid", () => {
  const notebookSrc = readSrc("src/components/book/notebook-view.tsx");
  assert.ok(
    notebookSrc.includes("fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))]"),
    "NotebookView must render a thumb-zone floating action bar on mobile when mistakes are selected",
  );
  assert.ok(
    notebookSrc.includes("lg:static"),
    "NotebookView floating action bar must revert to static toolbar on desktop (lg+)",
  );

  const searchSrc = readSrc("src/components/book/global-search.tsx");
  assert.ok(searchSrc.includes("max-h-[55dvh]"), "GlobalSearch CommandList must use max-h-[55dvh] to avoid virtual keyboard overflow");
  assert.ok(searchSrc.includes("پاک کردن عبارت جستجو"), "GlobalSearch must include a quick clear (X) button");

  const gridSrc = readSrc("src/components/book/vocab-card-grid.tsx");
  assert.ok(gridSrc.includes("پاک کردن جستجو"), "VocabCardGrid search input must include a quick clear (X) button");
  assert.ok(gridSrc.includes('enterKeyHint="search"'), "VocabCardGrid search input must configure mobile keyboard attributes");
});
