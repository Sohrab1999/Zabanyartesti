import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test, { describe } from "node:test";
import type { VocabEntry } from "@/data/types";
import {
  computeLookupPosition,
  SAFE_DESKTOP_BOTTOM,
  SAFE_HEADER_TOP,
  SAFE_MOBILE_NAV_BOTTOM,
} from "./lookup-position";
import { buildMaps, lookup, normalize } from "./word-tokenizer";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

const sampleVocab: VocabEntry[] = [
  { word: "big", meaning: "بزرگ", lesson: 1, lessonLabel: "درس ۱", pos: "adj." },
  { word: "happy", meaning: "خوشحال، شاد", lesson: 1, lessonLabel: "درس ۱", pos: "adj." },
  { word: "easy", meaning: "آسان، راحت", lesson: 2, lessonLabel: "درس ۲", pos: "adj." },
];

describe("Comprehensive Popup Dictionary Audit (Phases 1 to 4)", () => {
  test("Phase 1: computeLookupPosition safe bounds, createPortal, sticky header & active word highlight", () => {
    const mobilePos = computeLookupPosition({ x: 180, y: 70, anchorTop: 48, viewportWidth: 375, viewportHeight: 667 });
    assert.equal(mobilePos.placement, "mobile-sheet");
    assert.ok(mobilePos.maxHeight <= 667 - SAFE_HEADER_TOP - SAFE_MOBILE_NAV_BOTTOM);

    const desktopTopWord = computeLookupPosition({ x: 400, y: 40, anchorTop: 20, viewportWidth: 1280, viewportHeight: 800 });
    assert.equal(desktopTopWord.placement, "bottom");
    assert.ok((desktopTopWord.top ?? 0) >= SAFE_HEADER_TOP, "Popover must never go behind AppHeader (top >= 64px)");

    const desktopBottomWord = computeLookupPosition({ x: 400, y: 760, anchorTop: 735, viewportWidth: 1280, viewportHeight: 800 });
    assert.equal(desktopBottomWord.placement, "top");
    assert.ok((desktopBottomWord.bottom ?? 0) >= SAFE_DESKTOP_BOTTOM);

    const popoverSrc = readSrc("src/components/book/lookup/lookup-popover.tsx");
    assert.ok(popoverSrc.includes("createPortal("), "LookupPopover must render via createPortal");
    const headerSrc = readSrc("src/components/book/lookup/lookup-popover-header.tsx");
    assert.ok(headerSrc.includes("sticky top-0 z-20"), "LookupPopoverHeader must be sticky at the top");
  });

  test("Phase 2: No giant h-[86px]/h-[88px] skeletons, Cross-Book meaning promotion, and 3-tab segmented layout", () => {
    const contextSrc = readSrc("src/components/book/word-context-section.tsx");
    const crossSrc = readSrc("src/components/book/cross-book-section.tsx");
    assert.ok(!contextSrc.includes("h-[86px]") && !crossSrc.includes("h-[88px]"), "Giant skeleton boxes must be removed");

    const meaningTabSrc = readSrc("src/components/book/lookup/lookup-meaning-tab.tsx");
    assert.ok(meaningTabSrc.includes("promotedCrossHit"), "LookupMeaningTab must promote cross-book meanings to the top");

    const popoverSrc = readSrc("src/components/book/lookup/lookup-popover.tsx");
    assert.ok(popoverSrc.includes("معنی") && popoverSrc.includes("بافت و تمرین") && popoverSrc.includes("یادداشت و جمله"));
  });

  test("Phase 3: Lemmatizer resolves irregular verbs, contractions/titles, and comparative/adverbial suffixes", () => {
    const maps = buildMaps([], sampleVocab);

    assert.equal(lookup(maps, "went").word, "go");
    assert.equal(lookup(maps, "saw").word, "see");
    assert.equal(lookup(maps, "written").word, "write");
    assert.equal(lookup(maps, "bought").word, "buy");
    assert.equal(lookup(maps, "taught").word, "teach");

    assert.ok(lookup(maps, normalize("I'd")).grammarNote?.includes("I would"));
    assert.ok(lookup(maps, normalize("won't")).grammarNote?.includes("will not"));
    assert.equal(lookup(maps, normalize("Mr.")).vocab?.meaning, "آقا (پیش از نام خانوادگی مردان)");

    assert.equal(lookup(maps, "bigger").word, "big");
    assert.equal(lookup(maps, "happiest").word, "happy");
    assert.equal(lookup(maps, "easily").word, "easy");
  });

  test("Phase 4: Word-to-word sentence navigation (Prev/Next word buttons & ArrowLeft/ArrowRight shortcuts)", () => {
    const headerSrc = readSrc("src/components/book/lookup/lookup-popover-header.tsx");
    assert.ok(headerSrc.includes("واژه قبلی") && headerSrc.includes("واژه بعدی"), "LookupPopoverHeader must render Prev/Next word buttons");

    const popoverSrc = readSrc("src/components/book/lookup/lookup-popover.tsx");
    const lifecycleSrc = readSrc("src/components/book/lookup/use-lookup-popover-lifecycle.ts");
    const combinedKeyboardSrc = `${popoverSrc}\n${lifecycleSrc}`;
    assert.ok(
      combinedKeyboardSrc.includes("ArrowLeft") && combinedKeyboardSrc.includes("ArrowRight"),
      "LookupPopover lifecycle must support ArrowLeft/ArrowRight navigation",
    );

    const lookupSrc = readSrc("src/components/book/word-lookup.tsx");
    assert.ok(lookupSrc.includes("selectWordBySegIndex"), "ClickableEnText must step between word segments in the sentence");
    assert.ok(lookupSrc.includes("onPrevWord") && lookupSrc.includes("onNextWord"), "ClickableEnText must wire onPrevWord and onNextWord");
  });
});
