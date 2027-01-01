import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  computeLookupPosition,
  MOBILE_SHEET_BREAKPOINT,
  SAFE_DESKTOP_BOTTOM,
  SAFE_HEADER_TOP,
  SAFE_MOBILE_NAV_BOTTOM,
} from "./lookup-position";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Phase 1-1: computeLookupPosition returns mobile-sheet on < 640px and respects header/nav safe bounds", () => {
  const mobilePos = computeLookupPosition({
    x: 180,
    y: 90,
    anchorTop: 68,
    viewportWidth: 375,
    viewportHeight: 667,
  });
  assert.equal(mobilePos.placement, "mobile-sheet");
  assert.ok(
    mobilePos.maxHeight <= 667 - SAFE_HEADER_TOP - SAFE_MOBILE_NAV_BOTTOM,
    "Mobile sheet maxHeight must never overlap AppHeader (64px) or MobileNav (76px)",
  );

  // Desktop word near top -> opens below and never goes above SAFE_HEADER_TOP (64px)
  const desktopTopWord = computeLookupPosition({
    x: 500,
    y: 48,
    anchorTop: 28,
    viewportWidth: 1280,
    viewportHeight: 800,
  });
  assert.equal(desktopTopWord.placement, "bottom");
  assert.ok(
    (desktopTopWord.top ?? 0) >= SAFE_HEADER_TOP,
    `Desktop popover top (${desktopTopWord.top}) must be >= SAFE_HEADER_TOP (${SAFE_HEADER_TOP})`,
  );

  // Desktop word near bottom -> opens above word (`placement: "top"`)
  const desktopBottomWord = computeLookupPosition({
    x: 500,
    y: 740,
    anchorTop: 716,
    viewportWidth: 1280,
    viewportHeight: 800,
  });
  assert.equal(desktopBottomWord.placement, "top");
  assert.ok((desktopBottomWord.bottom ?? 0) >= SAFE_DESKTOP_BOTTOM);
  assert.ok(MOBILE_SHEET_BREAKPOINT === 640);
});

test("Phase 1-2: LookupPopover uses createPortal, sticky LookupPopoverHeader, and ClickableEnText highlights active word", () => {
  const popoverSrc = readSrc("src/components/book/lookup/lookup-popover.tsx");
  assert.ok(popoverSrc.includes("createPortal("), "LookupPopover must render via createPortal into document.body");
  assert.ok(popoverSrc.includes("<LookupPopoverHeader"), "LookupPopover must use sticky LookupPopoverHeader");
  assert.ok(
    popoverSrc.includes("bottom-[calc(4.5rem+env(safe-area-inset-bottom))]"),
    "LookupPopover must dock above MobileNav on mobile sheet mode",
  );

  const headerSrc = readSrc("src/components/book/lookup/lookup-popover-header.tsx");
  assert.ok(headerSrc.includes("sticky top-0 z-20"), "LookupPopoverHeader must be sticky at the top of the popover");

  const lookupSrc = readSrc("src/components/book/word-lookup.tsx");
  assert.ok(lookupSrc.includes("data-active-lookup"), "ClickableEnText must mark and highlight the active looked-up word");
  assert.ok(lookupSrc.includes("anchorTop: rect.top"), "ClickableEnText must pass anchorTop to LookupPopover");
});
