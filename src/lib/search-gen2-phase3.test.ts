import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const PHASE3_UI_FILES = [
  "src/components/book/global-search.tsx",
  "src/components/book/shell/global-search-panels.tsx",
  "src/components/book/shell/global-search-filter-bar.tsx",
  "src/components/book/shell/global-search-results.tsx",
  "src/components/book/shell/global-search-command-group.tsx",
  "src/components/book/dictionary/global-search-dict-card.tsx",
];

function readRel(rel: string): string {
  return fs.readFileSync(path.join(process.cwd(), rel), "utf8");
}

describe("Global Search Gen2 — Phase 3 (Visual Cleanup, RTL Flex Input, Zero-Pill, Highlight, A11y)", () => {
  it("contains zero sub-11px font sizes across all GlobalSearch UI modules", () => {
    const sub11Pattern = /text-\[(?:[0-9]|10)(?:\.[0-9]+)?px\]/;
    for (const rel of PHASE3_UI_FILES) {
      const src = readRel(rel);
      assert.equal(sub11Pattern.test(src), false, `${rel} contains a sub-11px font class`);
    }
  });

  it("removes RTL overlap via showCloseButton={false} + unified Flex input header in global-search.tsx", () => {
    const src = readRel("src/components/book/global-search.tsx");
    assert.ok(src.includes("showCloseButton={false}"));
    assert.equal(src.includes("absolute left-"), false, "Input clear button must use Flex layout, not absolute positioning");
    assert.ok(src.includes("compactFallback"), "AI fallback must move below local matches in compact mode");
    assert.ok(src.includes("tabular-nums"), "Footer must use tabular-nums for live result counts");
  });

  it("SearchFilterBar implements aria-pressed, role='group', min-h-9, tabular-nums, and horizontal mobile scroll with fades", () => {
    const src = readRel("src/components/book/shell/global-search-filter-bar.tsx");
    assert.ok(src.includes('role="group"'));
    assert.ok(src.includes("aria-pressed={"));
    assert.ok(src.includes("min-h-9"));
    assert.ok(src.includes("tabular-nums"));
    assert.ok(src.includes("overflow-x-auto"));
    assert.ok(src.includes("bg-gradient-to-r"));
    assert.ok(src.includes("bg-gradient-to-l"));
  });

  it("BookSearchResultsList enforces Zero-Pill and safe <mark> highlighting via splitHighlightSegments", () => {
    const src = readRel("src/components/book/shell/global-search-results.tsx");
    assert.equal(src.includes("rounded-full"), false, "Result rows must not render rounded-full pills");
    assert.equal(src.includes("Badge"), false, "Active book heading must use plain text, not colored Badge");
    assert.equal(src.includes("dangerouslySetInnerHTML"), false, "Highlighting must never use raw HTML");
    assert.ok(src.includes("splitHighlightSegments"));
    assert.ok(src.includes("<mark"));
  });

  it("enforces responsive RTL layout contracts across 360px mobile, 768px tablet, and 1440px desktop", () => {
    const mainSrc = readRel("src/components/book/global-search.tsx");
    const filterSrc = readRel("src/components/book/shell/global-search-filter-bar.tsx");

    // 360px mobile: compact trigger, safe flex input truncation, dvh list, horizontal scroll filter with edge fade
    assert.ok(mainSrc.includes("h-10 w-10 shrink-0"));
    assert.ok(mainSrc.includes("min-w-0 flex-1"));
    assert.ok(mainSrc.includes("max-h-[55dvh]"));
    assert.ok(filterSrc.includes("flex-nowrap"));
    assert.ok(filterSrc.includes("overflow-x-auto"));

    // 768px tablet & 1440px desktop: expanded header pill button, desktop list height, footer keyboard hints
    assert.ok(mainSrc.includes("md:w-auto"));
    assert.ok(mainSrc.includes("sm:max-h-[360px]"));
    assert.ok(mainSrc.includes("sm:flex"));
    assert.ok(filterSrc.includes("sm:hidden"));
  });

  it("All Phase 3 files obey strict line ceilings (<= 160 for filter/results, <= 150 for global-search.tsx, <= 185 all)", () => {
    for (const rel of [...PHASE3_UI_FILES, "src/lib/search-gen2-phase3.test.ts"]) {
      const lines = readRel(rel).split("\n").length;
      assert.ok(lines <= 185, `${rel} has ${lines} lines (> 185)`);
    }
    assert.ok(readRel("src/components/book/global-search.tsx").split("\n").length <= 150);
    assert.ok(readRel("src/components/book/shell/global-search-filter-bar.tsx").split("\n").length <= 160);
    assert.ok(readRel("src/components/book/shell/global-search-results.tsx").split("\n").length <= 160);
  });
});
