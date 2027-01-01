import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { resolveSidebarItemMeta } from "../components/book/shell/sidebar-nav-list";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function rawLines(relPath: string): number {
  return readSrc(relPath).split("\n").length;
}

describe("Navigation Shell v2 — Phase 3: DesktopSidebar Redesign & Scroll Overflow", () => {
  it("Phase 3-1: DesktopSidebar fixes Persian header truncation, preserves lg:flex/Ctrl+B/no-hover contracts, and adds Scroll Overflow Fade", () => {
    const src = readSrc("src/components/book/desktop-sidebar.tsx");
    assert.ok(src.includes("بخش‌های کتاب"), "Header must use concise 'بخش‌های کتاب' title");
    assert.ok(!src.includes("منوی بخش‌های کتاب"), "Truncating long title must be removed");
    assert.ok(!src.includes("font-black"), "Heavy Persian font-black must be replaced with font-bold");
    assert.ok(src.includes("lg:flex"), "DesktopSidebar must stay visible from lg+");
    assert.ok(src.includes("useSidebarPin(true)"), "DesktopSidebar must use useSidebarPin(true)");
    assert.ok(src.includes("Ctrl+B"), "Ctrl+B hint must remain present");
    assert.ok(src.includes("[scrollbar-width:none]"), "Native sidebar scrollbar must remain hidden");
    assert.ok(!src.includes("onMouseEnter") && !src.includes("onMouseLeave"), "No hover-expand jump allowed");
    assert.ok(src.includes("ResizeObserver") && src.includes("hasMoreBelow") && src.includes("bg-gradient-to-t"), "Scroll overflow fade must be wired");
    assert.ok(src.includes("کلاس و کارنامه"), "Overflow indicator must surface Group 5 discovery");
  });

  it("Phase 3-2: resolveSidebarItemMeta preserves ⌥5/⌥6 shortcuts alongside live SRS/Mistake badges", () => {
    const reviewWithDue = resolveSidebarItemMeta(true, 13, 4);
    assert.equal(reviewWithDue.showBadge, true);
    assert.equal(reviewWithDue.shortcutLabel, "⌥5");
    assert.equal(reviewWithDue.showUnsupportedTag, false);

    const notebookWithMistakes = resolveSidebarItemMeta(true, 4, 5);
    assert.equal(notebookWithMistakes.showBadge, true);
    assert.equal(notebookWithMistakes.shortcutLabel, "⌥6");

    const plainShortcut = resolveSidebarItemMeta(true, 0, 0);
    assert.equal(plainShortcut.showBadge, false);
    assert.equal(plainShortcut.shortcutLabel, "⌥1");

    const unsupported = resolveSidebarItemMeta(false, 5, 6);
    assert.equal(unsupported.showUnsupportedTag, true);
    assert.equal(unsupported.showBadge, false);
    assert.equal(unsupported.shortcutLabel, null);
  });

  it("Phase 3-3 & 3-4: DS_CLEAN_ZERO compliance (0 rounded-full, 0 Sparkles, >=11px, tabular-nums) and strict line budgets", () => {
    const files: Array<[string, number]> = [
      ["src/components/book/desktop-sidebar.tsx", 130],
      ["src/components/book/shell/sidebar-nav-list.tsx", 140],
      ["src/lib/shell-nav-v2-phase3.test.ts", 120],
    ];

    for (const [rel, maxLines] of files) {
      const lines = rawLines(rel);
      assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
    }

    const uiFiles = [
      "src/components/book/desktop-sidebar.tsx",
      "src/components/book/shell/sidebar-nav-list.tsx",
    ];
    for (const rel of uiFiles) {
      const code = readSrc(rel);
      assert.ok(!code.includes("Sparkles"), `${rel} must not use Sparkles`);
      assert.ok(!code.includes("<Badge"), `${rel} must not use <Badge`);
      assert.ok(!code.includes("rounded-full"), `${rel} must not use rounded-full`);
      assert.ok(
        !/text-\[(?:9|9\.5|10|10\.5)px\]/.test(code),
        `${rel} must not use sub-11px typography`,
      );
    }

    const listCode = readSrc("src/components/book/shell/sidebar-nav-list.tsx");
    assert.ok(listCode.includes("tabular-nums"), "Badges and shortcuts must use tabular-nums");
    assert.ok(listCode.includes("bg-primary/12") && listCode.includes("border-primary/25"), "Active nav item must use balanced border/tint style");
  });
});
