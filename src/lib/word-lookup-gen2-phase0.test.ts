import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test, { describe } from "node:test";
import {
  computeLookupPosition,
  computeMobileAnchorScrollDelta,
  DESKTOP_POPOVER_WIDTH,
  DESKTOP_PREFERRED_MAX_HEIGHT,
  SAFE_HEADER_TOP,
} from "./lookup-position";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function lineCount(relPath: string): number {
  return readSrc(relPath).split("\n").length;
}

describe("Word Inspector Gen-2 Phase 0 (Visual & Layout Rescue)", () => {
  test("0.1 Positioning engine uses 384px desktop width and 540px preferred maxHeight within safe bounds", () => {
    assert.equal(DESKTOP_POPOVER_WIDTH, 384);
    assert.equal(DESKTOP_PREFERRED_MAX_HEIGHT, 540);

    const desktopPos = computeLookupPosition({
      x: 500,
      y: 260,
      anchorTop: 234,
      viewportWidth: 1440,
      viewportHeight: 900,
    });
    assert.equal(desktopPos.placement, "bottom");
    assert.equal(desktopPos.width, 384);
    assert.equal(desktopPos.maxHeight, 540);
    assert.ok((desktopPos.top ?? 0) >= SAFE_HEADER_TOP);

    // Mid-screen anchor on wide desktop switches to side placement to preserve full 540px scroll room
    const midScreenPos = computeLookupPosition({
      x: 870,
      y: 475,
      anchorTop: 447,
      viewportWidth: 1440,
      viewportHeight: 900,
    });
    assert.equal(midScreenPos.placement, "side");
    assert.equal(midScreenPos.width, 384);
    assert.equal(midScreenPos.maxHeight, 540);
    assert.ok((midScreenPos.left ?? 0) + midScreenPos.width < 870 - 40, "Side popover must not cover the anchor word");
  });

  test("0.2 computeMobileAnchorScrollDelta keeps tapped mobile words visible above the bottom sheet", () => {
    // Desktop never triggers mobile anchor scroll
    assert.equal(
      computeMobileAnchorScrollDelta({ wordTop: 660, wordBottom: 690, viewportWidth: 1280, viewportHeight: 800 }),
      0,
    );

    // Tall full-safe-area sheet (~704px on 844px) leaves no readable band above it -> never scroll word under progress rail
    assert.equal(
      computeMobileAnchorScrollDelta({ wordTop: 653, wordBottom: 685, viewportWidth: 390, viewportHeight: 844, topOffset: 108 }),
      0,
    );

    // Shorter peek sheet (452px) covered word scrolls up (+) without going under progress rail (topOffset: 108)
    const coveredDelta = computeMobileAnchorScrollDelta({
      wordTop: 653,
      wordBottom: 685,
      viewportWidth: 390,
      viewportHeight: 844,
      sheetHeight: 452,
      topOffset: 108,
    });
    assert.ok(coveredDelta > 300, `Expected positive scroll delta > 300px, got ${coveredDelta}`);
    assert.ok(653 - coveredDelta >= 120, `Word must remain below sticky progress rail (>=120px), landed at ${653 - coveredDelta}`);

    // Shorter peek sheet word hidden behind sticky header / progress rail -> scrolls down (-)
    const topHiddenDelta = computeMobileAnchorScrollDelta({
      wordTop: 40,
      wordBottom: 66,
      viewportWidth: 390,
      viewportHeight: 844,
      sheetHeight: 452,
      topOffset: 108,
    });
    assert.ok(topHiddenDelta < 0, `Expected negative scroll delta, got ${topHiddenDelta}`);

    const tallPos = computeLookupPosition({ x: 195, y: 170, anchorTop: 140, viewportWidth: 390, viewportHeight: 844 });
    assert.ok(tallPos.maxHeight >= 680 && tallPos.maxHeight <= 844 - 64 - 76, `Expected tall mobile sheet 680..704px, got ${tallPos.maxHeight}`);
    assert.equal(
      computeMobileAnchorScrollDelta({ wordTop: 140, wordBottom: 170, viewportWidth: 390, viewportHeight: 844, sheetHeight: 452, topOffset: 108 }),
      0,
    );
  });

  test("0.1 & 0.2 Header 2-row layout, LTR sentence nav, single-line >=40px tabs, aria-modal & Focus Trap", () => {
    const headerSrc = readSrc("src/components/book/lookup/lookup-popover-header.tsx");
    assert.ok(headerSrc.includes("تصویر حافظه"), "Header Row 2 must label the memory image action");
    assert.ok(headerSrc.includes('dir="ltr"'), "Sentence word nav must be LTR to match English reading order & Arrow keys");
    assert.ok(headerSrc.includes("در این متن"), "Sentence word nav must display clearer 'واژه X از Y در این متن' label");
    assert.ok(headerSrc.includes("h-10 w-10"), "Header icon buttons must meet >= 40px touch target");

    const popoverSrc = readSrc("src/components/book/lookup/lookup-popover.tsx");
    assert.ok(popoverSrc.includes('aria-modal={isMobileSheet ? "true" : undefined}'), "Mobile sheet must declare aria-modal");
    assert.ok(popoverSrc.includes("whitespace-nowrap") && popoverSrc.includes("min-h-10"), "Tabs must be single-line >= 40px");
    assert.ok(
      popoverSrc.includes("معنی") && popoverSrc.includes("بافت و تمرین") && popoverSrc.includes("یادداشت و جمله"),
      "Tabs must use concise Gen-2 single-line labels",
    );

    const lifecycleSrc = readSrc("src/components/book/lookup/use-lookup-popover-lifecycle.ts");
    assert.ok(lifecycleSrc.includes("ignoreScrollUntilRef"), "Lifecycle hook must guard against programmatic mobile scroll dismissal");
    assert.ok(lifecycleSrc.includes('e.key === "Tab"'), "Lifecycle hook must implement mobile-sheet Focus Trap");
    assert.ok(lifecycleSrc.includes("prevFocused"), "Lifecycle hook must restore focus on close");

    const wordLookupSrc = readSrc("src/components/book/word-lookup.tsx");
    assert.ok(wordLookupSrc.includes("computeMobileAnchorScrollDelta"), "ClickableEnText must scroll mobile anchors into view");
    assert.ok(wordLookupSrc.includes("anchorScrollToken"), "ClickableEnText must pass anchorScrollToken to LookupPopover");
  });

  test("Architectural hygiene: all Phase 0 touched/created files stay <= 200 lines", () => {
    const files = [
      "src/lib/lookup-position.ts",
      "src/components/book/lookup/use-lookup-popover-lifecycle.ts",
      "src/components/book/lookup/lookup-popover-header.tsx",
      "src/components/book/lookup/lookup-popover.tsx",
      "src/components/book/word-lookup.tsx",
      "src/components/book/speak-button.tsx",
    ];
    for (const rel of files) {
      const count = lineCount(rel);
      assert.ok(count <= 200, `${rel} has ${count} lines (must be <= 200)`);
    }
  });
});
