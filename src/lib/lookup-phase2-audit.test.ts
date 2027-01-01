import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Phase 2-1: Giant h-[86px]/h-[88px] skeletons are removed and Cross-Book meanings are promoted to the top", () => {
  const contextSrc = readSrc("src/components/book/word-context-section.tsx");
  assert.ok(!contextSrc.includes("h-[86px]"), "WordContextSection must not render giant 86px skeleton boxes");
  assert.ok(contextSrc.includes("h-9"), "WordContextSection must use a compact h-9 loading bar");

  const crossSrc = readSrc("src/components/book/cross-book-section.tsx");
  assert.ok(!crossSrc.includes("h-[88px]"), "CrossBookSection must not render giant 88px skeleton boxes");
  assert.ok(crossSrc.includes("export function useCrossBookLookup"), "CrossBookSection must export useCrossBookLookup hook");

  const meaningTabSrc = readSrc("src/components/book/lookup/lookup-meaning-tab.tsx");
  assert.ok(
    meaningTabSrc.includes("promotedCrossHit"),
    "LookupMeaningTab must promote the best CrossBookHit meaning to the top when current book has no direct vocab entry",
  );
  assert.ok(
    meaningTabSrc.includes("رفتن به منبع"),
    "LookupMeaningTab must allow jumping directly to the promoted cross-book source",
  );
});

test("Phase 2-2: LookupPopover organizes body into 3 compact single-line tabs (معنی | بافت و تمرین | یادداشت و جمله)", () => {
  const popoverSrc = readSrc("src/components/book/lookup/lookup-popover.tsx");
  assert.ok(popoverSrc.includes('role="tablist"'), "LookupPopover must render a segmented tablist");
  assert.ok(popoverSrc.includes("معنی"), "LookupPopover must include the meaning tab");
  assert.ok(popoverSrc.includes("بافت و تمرین"), "LookupPopover must include the context & practice tab");
  assert.ok(popoverSrc.includes("یادداشت و جمله"), "LookupPopover must include the personal note & sentence tab");
  assert.ok(popoverSrc.includes("<LookupMeaningTab"), "LookupPopover must render LookupMeaningTab for the meaning tab");
});
