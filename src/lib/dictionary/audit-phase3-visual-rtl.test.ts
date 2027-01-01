import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return readFileSync(resolve(ROOT, relPath), "utf8");
}

function countLines(relPath: string): number {
  return readSrc(relPath).split(/\r?\n/).length;
}

const PHASE3_FILES = [
  "src/components/book/dictionary/book-dict-grid.tsx",
  "src/components/book/dictionary/book-dict-filter-bar.tsx",
  "src/components/book/dictionary/interactive-example-row.tsx",
  "src/components/book/dictionary/word-relations-panel.tsx",
  "src/components/book/dictionary/dict-sense-list.tsx",
  "src/components/book/dictionary/smart-dict-search-bar.tsx",
  "src/components/book/dictionary/word-book-badges.tsx",
  "src/components/book/dictionary/universal-entry-card.tsx",
  "src/components/book/dictionary/dict-shared-widgets.tsx",
  "src/components/book/audio/dialect-phonetic-buttons.tsx",
] as const;

test("Phase 3 guard: BookDictGrid search input uses dynamic RTL/LTR, pr-9, concise placeholder, and clear button", () => {
  const src = readSrc("src/components/book/dictionary/book-dict-grid.tsx");
  assert.ok(!src.includes('dir="auto"'), "BookDictGrid search input must not rely on dir='auto'");
  assert.ok(src.includes('dir={isLatinQuery ? "ltr" : "rtl"}'), "BookDictGrid search input must default to RTL when empty/Persian");
  assert.ok(src.includes("pr-9"), "BookDictGrid search input must leave pr-9 clearance for the search icon");
  assert.ok(src.includes("فیلتر در این کتاب (انگلیسی یا فارسی)…"), "BookDictGrid placeholder must be concise to avoid clipping");
  assert.ok(src.includes('aria-label="پاک کردن فیلتر"'), "BookDictGrid search input must include a clear X button");
});

test("Phase 3 guard: InteractiveExampleRow removes px-0.5 on clickable words and constrains wide-screen measure", () => {
  const src = readSrc("src/components/book/dictionary/interactive-example-row.tsx");
  const buttonIdx = src.indexOf("onClick={() => setActiveMiniWord");
  assert.ok(buttonIdx > 0, "InteractiveExampleRow must render clickable lookup word buttons");
  const buttonBlock = src.slice(buttonIdx, buttonIdx + 420);
  assert.ok(!buttonBlock.includes("px-0.5"), "Clickable example words must not have px-0.5 (causes gaps before punctuation)");
  assert.ok(buttonBlock.includes("underline-offset-4"), "Clickable example words should use underline-offset-4 hover affordance");
  assert.ok(src.includes("max-w-[68ch]"), "InteractiveExampleRow must cap wide-screen reading measure to 68ch");
});

test("Phase 3 guard: WordRelationsPanel adapts to single-panel full width without 50% empty void", () => {
  const src = readSrc("src/components/book/dictionary/word-relations-panel.tsx");
  assert.ok(src.includes('cardCount > 1 ? "sm:grid-cols-2" : "grid-cols-1"'), "Single relation panel must span full width");
  assert.ok(src.includes('cardCount === 3 && "sm:col-span-2"'), "Collocations card should span 2 cols when 3 relation boxes exist");
});

test("Phase 3 guard: DictSenseList constrains definition/examples reading width and uses rounded-md controls", () => {
  const src = readSrc("src/components/book/dictionary/dict-sense-list.tsx");
  assert.ok(src.includes("max-w-[68ch]"), "DictSenseList must constrain wide-screen reading measure");
  assert.ok(!src.includes("min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg"), "Study toggles must use rounded-md");
});

test("Phase 3 guard: Anti-pill rounded-md discipline, zero rounded-full, and strict <= 200 line ceiling", () => {
  for (const rel of PHASE3_FILES) {
    const src = readSrc(rel);
    const lines = countLines(rel);
    assert.ok(!src.includes("rounded-full"), `${rel} must not contain rounded-full`);
    assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling (${lines} lines)`);
    if (rel.endsWith("universal-entry-card.tsx")) {
      assert.ok(lines <= 180, `${rel} exceeded 180-line ceiling (${lines} lines)`);
    }
  }

  const chipFiles = [
    "src/components/book/dictionary/book-dict-filter-bar.tsx",
    "src/components/book/dictionary/word-relations-panel.tsx",
    "src/components/book/dictionary/word-book-badges.tsx",
    "src/components/book/dictionary/universal-entry-card.tsx",
    "src/components/book/dictionary/dict-shared-widgets.tsx",
    "src/components/book/audio/dialect-phonetic-buttons.tsx",
  ];
  for (const rel of chipFiles) {
    const src = readSrc(rel);
    assert.ok(!src.includes("rounded-lg"), `${rel} small buttons/chips must use rounded-md instead of rounded-lg`);
  }

  const searchBar = readSrc("src/components/book/dictionary/smart-dict-search-bar.tsx");
  assert.ok(searchBar.includes('!inputVal.trim() || PERSIAN_RE.test(inputVal) ? "rtl" : "ltr"'), "SmartDictSearchBar must default to RTL when empty");
  assert.ok(!searchBar.includes("min-h-8 rounded-lg"), "SmartDictSearchBar quick-word chips must use rounded-md");
});
