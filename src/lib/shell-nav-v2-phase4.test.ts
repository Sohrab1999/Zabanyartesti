import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { isVirtualKeyboardVisible } from "../components/book/mobile-nav";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function rawLines(relPath: string): number {
  return readSrc(relPath).split("\n").length;
}

describe("Navigation Shell v2 — Phase 4: MobileNav & MobileMoreDrawer", () => {
  it("Phase 4-1: isVirtualKeyboardVisible detects real soft-keyboard viewport shrink (>140px) without jumping on hardware keyboards", () => {
    assert.equal(isVirtualKeyboardVisible(844, 520, true), true, "Phone soft keyboard shrink (>140px) hides bottom bar");
    assert.equal(isVirtualKeyboardVisible(1024, 1024, true), false, "Tablet with physical keyboard must not hide bottom bar");
    assert.equal(isVirtualKeyboardVisible(844, 720, true), false, "Small chrome bar resize (<=140px) must not hide bottom bar");
    assert.equal(isVirtualKeyboardVisible(844, 520, false), false, "Non-editable focus must not hide bottom bar");
    assert.equal(isVirtualKeyboardVisible(0, 0, true), false, "Invalid dimensions safely return false");
  });

  it("Phase 4-2: MobileNav and MobileMoreDrawer restore max-h-[75dvh], wire visualViewport, keep recentItems, and hide install when standalone", () => {
    const navSrc = readSrc("src/components/book/mobile-nav.tsx");
    const drawerSrc = readSrc("src/components/book/shell/mobile-more-drawer.tsx");

    assert.ok(navSrc.includes("max-h-[75dvh]"), "MobileNav must restore max-h-[75dvh] on DrawerContent");
    assert.ok(navSrc.includes("getGroupedBookNav"), "MobileNav must preserve getGroupedBookNav");
    assert.ok(navSrc.includes("activeSecondaryItem"), "MobileNav must display activeSecondaryItem");
    assert.ok(navSrc.includes("visualViewport"), "MobileNav must use visualViewport for soft-keyboard detection");
    assert.ok(navSrc.includes("h-0.5 w-5 rounded-sm"), "Active tab indicator must be a crisp underline bar");

    assert.ok(drawerSrc.includes("max-h-[75dvh]"), "MobileMoreDrawer must cap height at max-h-[75dvh]");
    assert.ok(drawerSrc.includes("recentItems"), "MobileMoreDrawer must preserve recent secondary views");
    assert.ok(drawerSrc.includes("detectStandaloneMode") && drawerSrc.includes("!isStandalone"), "Install CTA must hide in standalone PWA mode");
    assert.ok(drawerSrc.includes("tabular-nums"), "Drawer badges must use tabular-nums");
  });

  it("Phase 4-3: DS_CLEAN_ZERO compliance and strict line budgets across Phase 4 files", () => {
    const budgets: Array<[string, number]> = [
      ["src/components/book/mobile-nav.tsx", 125],
      ["src/components/book/shell/mobile-more-drawer.tsx", 140],
      ["src/lib/shell-nav-v2-phase4.test.ts", 110],
    ];
    for (const [rel, maxLines] of budgets) {
      const lines = rawLines(rel);
      assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
    }

    for (const rel of [
      "src/components/book/mobile-nav.tsx",
      "src/components/book/shell/mobile-more-drawer.tsx",
    ]) {
      const code = readSrc(rel);
      assert.ok(!code.includes("Sparkles"), `${rel} must not use Sparkles`);
      assert.ok(!code.includes("<Badge"), `${rel} must not use <Badge`);
      assert.ok(!code.includes("rounded-full"), `${rel} must not use rounded-full`);
      assert.ok(!/text-\[(?:9|9\.5|10|10\.5)px\]/.test(code), `${rel} must not use sub-11px typography`);
    }
  });
});
