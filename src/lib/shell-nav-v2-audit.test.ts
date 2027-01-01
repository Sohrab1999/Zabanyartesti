import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { buildShellUrl, parseShellUrlState } from "../components/book/shell/shell-url-sync";
import { resolveSidebarItemMeta } from "../components/book/shell/sidebar-nav-list";
import { isVirtualKeyboardVisible } from "../components/book/mobile-nav";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function rawLines(relPath: string): number {
  return readSrc(relPath).split("\n").length;
}

const SHELL_UI_FILES = [
  "src/components/book/app-header.tsx",
  "src/components/book/shell/book-switcher-dropdown.tsx",
  "src/components/book/shell/header-actions-bar.tsx",
  "src/components/book/global-search.tsx",
  "src/components/book/profile/profile-trigger.tsx",
  "src/components/book/app-footer.tsx",
  "src/components/book/pwa-install-guide.tsx",
  "src/components/book/desktop-sidebar.tsx",
  "src/components/book/shell/sidebar-nav-list.tsx",
  "src/components/book/mobile-nav.tsx",
  "src/components/book/shell/mobile-more-drawer.tsx",
];

const SHELL_ALL_FILES = [
  ...SHELL_UI_FILES,
  "src/components/book/shell/nav-config.ts",
  "src/components/book/shell/shell-url-sync.ts",
  "src/components/book/shell/shell-nav-helpers.ts",
  "src/components/book/shell/use-book-shell-state.ts",
  "src/components/book/shell/use-sidebar-pin.ts",
  "src/components/book/deep-link-gate.tsx",
  "src/lib/nav-store.ts",
];

const FORBIDDEN_EMOJIS = ["🎉", "🌱", "✅", "⚡", "⭐", "🪙", "✨", "🗂️", "⬆️", "⋮"];

describe("Navigation Shell v2 — Phase 5 Comprehensive Quality & Regression Audit", () => {
  it("Audit 5-1: DS_CLEAN_ZERO across all 11 Navigation Shell UI modules", () => {
    for (const rel of SHELL_UI_FILES) {
      const code = readSrc(rel);
      assert.ok(!code.includes("Sparkles"), `${rel} must not contain banned Sparkles icon`);
      assert.ok(!code.includes("<Badge"), `${rel} must not contain <Badge`);
      assert.ok(!code.includes("rounded-full"), `${rel} must not contain rounded-full pills`);
      assert.ok(
        !/text-\[(?:9|9\.5|10|10\.5)px\]/.test(code),
        `${rel} must enforce >= 11px typography`,
      );
      for (const emoji of FORBIDDEN_EMOJIS) {
        assert.ok(!code.includes(emoji), `${rel} must not contain raw UI emoji ${emoji}`);
      }
    }
  });

  it("Audit 5-2: Strict <= 200 raw lines ceiling across all 18 Navigation Shell files", () => {
    for (const rel of SHELL_ALL_FILES) {
      const lines = rawLines(rel);
      assert.ok(lines <= 200, `${rel} has ${lines} lines (exceeds 200)`);
    }
  });

  it("Audit 5-3: Core contracts — ViewId/NavView unification, URL/popstate sync, re-exports, Desktop & Mobile ergonomics", () => {
    const navStore = readSrc("src/lib/nav-store.ts");
    assert.ok(navStore.includes("export type NavView = ViewId"), "NavView must alias ViewId");

    const parsed = parseShellUrlState("?book=grade-11&view=tutor&duel=ABC123");
    assert.equal(parsed.book, "grade-11");
    assert.equal(parsed.view, "tutor");
    assert.equal(parsed.hasExternalDeepLink, true);

    const nextUrl = buildShellUrl("grade-11", "grammar", "?duel=ABC123&view=tutor");
    assert.ok(nextUrl.includes("book=grade-11") && nextUrl.includes("view=grammar") && nextUrl.includes("duel=ABC123"));

    const shellState = readSrc("src/components/book/shell/use-book-shell-state.ts");
    const urlSync = readSrc("src/components/book/shell/shell-url-sync.ts");
    assert.ok(shellState.includes("popstate") && shellState.includes("commitShellHistory"));
    assert.ok(urlSync.includes("pushState") && urlSync.includes("replaceState"));

    const deepLinkGate = readSrc("src/components/book/deep-link-gate.tsx");
    assert.ok(deepLinkGate.includes("isShellManagedHistoryState"));

    const appHeader = readSrc("src/components/book/app-header.tsx");
    assert.ok(appHeader.includes("NAV_GROUPS") && appHeader.includes("getGroupedBookNav") && appHeader.includes("activeTabLabel"));
    assert.ok(appHeader.includes("xl:max-w-[1440px]") && appHeader.includes("lg:hidden"));

    const actionsBar = readSrc("src/components/book/shell/header-actions-bar.tsx");
    assert.ok(actionsBar.includes('export { BookSwitcherDropdown } from "./book-switcher-dropdown"'));

    const meta = resolveSidebarItemMeta(true, 13, 4);
    assert.equal(meta.showBadge, true);
    assert.equal(meta.shortcutLabel, "⌥5");

    assert.equal(isVirtualKeyboardVisible(844, 510, true), true);
    assert.equal(isVirtualKeyboardVisible(1024, 1024, true), false);
  });
});
