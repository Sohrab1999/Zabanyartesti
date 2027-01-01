import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  DESKTOP_DOCK_MAX_WIDTH,
  DESKTOP_DOCK_MIN_WIDTH_PX,
  MOBILE_SHEET_MIN_PEEK_PX,
  computeDesktopDockBox,
  computeMobileSheetGeometry,
  resolveSheetSwipeOutcome,
} from "./lookup-sheet-state";
import { getLookupDocked, setLookupDocked, toggleLookupDocked } from "./lookup-dock-store";
import { LATEST_WHATS_NEW_ID, WHATS_NEW } from "@/data/whats-new";
import { resolveWhatsNewTarget } from "@/components/book/feedback/feedback-helpers";
import { resolveWhatsNewAction } from "@/components/book/community-feedback-helpers";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("Lookup Phase 6: Mobile Two-Stage Swipeable Sheet, Desktop Pinned Sidebar, Reduced-Motion & What's New", () => {
  it("computeMobileSheetGeometry calculates Peek (~52%), Full (~86%/90%), and virtual-keyboard compact heights", () => {
    const peek = computeMobileSheetGeometry({ viewportHeight: 800, maxHeight: 680, snap: "peek" });
    assert.equal(peek.height, Math.round(800 * 0.52));
    assert.equal(peek.bottomOffsetPx, undefined);

    const full = computeMobileSheetGeometry({ viewportHeight: 800, maxHeight: 720, snap: "full" });
    assert.equal(full.height, Math.round(800 * 0.86));

    const fullScreen = computeMobileSheetGeometry({
      viewportHeight: 800, maxHeight: 760, snap: "full", isFullscreen: true,
    });
    assert.equal(fullScreen.height, Math.round(800 * 0.90));

    const shortDevice = computeMobileSheetGeometry({ viewportHeight: 420, maxHeight: 340, snap: "peek" });
    assert.equal(shortDevice.height, MOBILE_SHEET_MIN_PEEK_PX);

    const kb = computeMobileSheetGeometry({
      viewportHeight: 460, maxHeight: 380, snap: "full", keyboardOpen: true,
    });
    assert.equal(kb.bottomOffsetPx, 8);
    assert.ok(kb.height <= kb.maxHeight && kb.height >= 220);
  });

  it("resolveSheetSwipeOutcome handles Peek <-> Full transitions and swipe-down dismissal cleanly", () => {
    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "peek", deltaY: -60, velocityY: -0.2 }), "full");
    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "peek", deltaY: -18, velocityY: -0.6 }), "full");
    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "peek", deltaY: 100, velocityY: 0.2 }), "close");
    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "peek", deltaY: 20, velocityY: 0.7 }), "close");
    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "peek", deltaY: 25, velocityY: 0.1 }), "peek");

    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "full", deltaY: 60, velocityY: 0.2 }), "peek");
    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "full", deltaY: 180, velocityY: 0.3 }), "close");
    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "full", deltaY: 30, velocityY: 0.95 }), "close");
    assert.equal(resolveSheetSwipeOutcome({ currentSnap: "full", deltaY: 18, velocityY: 0.1 }), "full");
  });

  it("computeDesktopDockBox bounds width (340..400) and respects safe header top", () => {
    const standard = computeDesktopDockBox({ viewportWidth: 1280, viewportHeight: 800 });
    assert.equal(standard.left, 16);
    assert.ok(standard.width >= DESKTOP_DOCK_MIN_WIDTH_PX && standard.width <= DESKTOP_DOCK_MAX_WIDTH);
    assert.equal(standard.width, 400);
    assert.ok(standard.top >= 60);
    assert.ok(standard.height >= 360);

    const compact = computeDesktopDockBox({ viewportWidth: 960, viewportHeight: 700, isFullscreen: true });
    assert.equal(compact.top, 16);
    assert.equal(compact.width, DESKTOP_DOCK_MIN_WIDTH_PX);
  });

  it("lookup-dock-store toggles and persists dock preference cleanly in memory/SSR", () => {
    setLookupDocked(false);
    assert.equal(getLookupDocked(), false);
    toggleLookupDocked();
    assert.equal(getLookupDocked(), true);
    toggleLookupDocked();
    assert.equal(getLookupDocked(), false);
  });

  it("Phase 6 UI components & CSS wire swipe handle, desktop Pin/Dock, single-owner handoff & prefers-reduced-motion", () => {
    const header = read("src/components/book/lookup/lookup-popover-header.tsx");
    assert.ok(header.includes("aria-expanded={sheetSnap === \"full\"}"));
    assert.ok(header.includes("sheetHandleProps"));
    assert.ok(header.includes("پین کردن کنار متن"));
    assert.ok(header.includes("aria-pressed={isDocked}"));

    const pop = read("src/components/book/lookup/lookup-popover.tsx");
    assert.ok(pop.includes("useLookupDocked"));
    assert.ok(pop.includes("useLookupSheetGesture"));
    assert.ok(pop.includes('data-placement={isDocked ? "docked" : posLayout.placement}'));
    assert.ok(pop.includes("data-sheet-snap={isMobileSheet ? gesture.snap : undefined}"));
    assert.ok(pop.includes("motion-reduce:animate-none"));
    assert.ok(pop.includes("translate3d(0, ${gesture.dragOffsetY}px, 0)"));

    const lifecycle = read("src/components/book/lookup/use-lookup-popover-lifecycle.ts");
    assert.ok(lifecycle.includes("isDocked"));
    assert.ok(lifecycle.includes("if (isDocked && !isMobileSheet) return;"));

    const wordLookup = read("src/components/book/word-lookup.tsx");
    assert.ok(wordLookup.includes("visionone:lookup-opened"));
    assert.ok(wordLookup.includes("prefers-reduced-motion: reduce"));

    const css = read("src/app/globals.css");
    assert.ok(css.includes("@keyframes lookup-dock-in"));
    assert.ok(css.includes(".lookup-dock-in"));
    assert.ok(css.includes(".lookup-pop,\n  .lookup-dock-in"));
  });

  it("What's New includes the 2026-12-24 Gen-3 Dictionary release with safe routing to dict view", () => {
    assert.equal(LATEST_WHATS_NEW_ID, "2026-12-24");
    const latest = WHATS_NEW[0];
    assert.ok(latest && latest.id === "2026-12-24");
    assert.ok(latest.items.length >= 4);
    assert.deepEqual(resolveWhatsNewTarget("2026-12-24", null), {
      label: "باز کردن دیکشنری جامع",
      view: "dict",
      targetBookId: "vision-one",
    });
    assert.deepEqual(resolveWhatsNewAction("2026-12-24"), {
      label: "باز کردن دیکشنری جامع",
      view: "dict",
    });
  });

  it("All Phase 6 and What's New source files strictly respect the <= 200 line ceiling", () => {
    const files = [
      "src/lib/lookup-sheet-state.ts",
      "src/lib/lookup-dock-store.ts",
      "src/components/book/lookup/use-lookup-sheet-gesture.ts",
      "src/components/book/lookup/use-lookup-popover-lifecycle.ts",
      "src/components/book/lookup/lookup-popover-header.tsx",
      "src/components/book/lookup/lookup-popover.tsx",
      "src/components/book/word-lookup.tsx",
      "src/components/book/feedback/feedback-helpers.ts",
      "src/components/book/community-feedback-helpers.ts",
      "src/lib/lookup-phase6-audit.test.ts",
    ];
    for (const rel of files) {
      const lines = read(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200)`);
    }
  });
});
