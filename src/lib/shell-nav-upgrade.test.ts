import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BOOKS } from "@/data/books/registry";
import { NAV } from "@/components/book/shell/nav-config";
import {
  computeNavBadges,
  detectInstallPlatform,
  getRecentSecondaryViews,
  groupBooksForSwitcher,
  isSecondaryStudioView,
  recordRecentView,
} from "@/components/book/shell/shell-nav-helpers";

describe("Unified Navigation Shell, Smart Header, Sidebar, Mobile Drawer & PWA Studio Upgrade", () => {
  it("computes live SRS and Mistake badges accurately and sums secondary badge count", () => {
    const empty = computeNavBadges(0, 0);
    assert.equal(empty.byView.review, undefined);
    assert.equal(empty.byView.notebook, undefined);
    assert.equal(empty.totalSecondaryBadgeCount, 0);

    const active = computeNavBadges(14, 5);
    assert.equal(active.byView.review, 14);
    assert.equal(active.byView.notebook, 5);
    assert.equal(active.totalSecondaryBadgeCount, 19);
  });

  it("separates 11 books into School Textbooks (Grades 7-12) and Supplementary Collections", () => {
    const grouped = groupBooksForSwitcher(BOOKS);
    assert.equal(grouped.schoolBooks.length, 6);
    assert.equal(grouped.supplementaryBooks.length, 5);
    assert.equal(grouped.schoolBooks.some((b) => b.id === "vision-one"), true);
    assert.equal(grouped.supplementaryBooks.some((b) => b.id === "collocations"), true);
  });

  it("records and resolves recent secondary studio views without duplicating or including primary tabs", () => {
    assert.equal(isSecondaryStudioView("home"), false);
    assert.equal(isSecondaryStudioView("vocab"), false);
    assert.equal(isSecondaryStudioView("shelf"), false);
    assert.equal(isSecondaryStudioView("flashcards"), true);
    assert.equal(isSecondaryStudioView("review"), true);

    let history = recordRecentView([], "flashcards", 3);
    history = recordRecentView(history, "review", 3);
    history = recordRecentView(history, "home", 3); // primary tab ignored
    history = recordRecentView(history, "tutor", 3);
    history = recordRecentView(history, "flashcards", 3); // moved to front

    assert.deepEqual(history, ["flashcards", "tutor", "review"]);

    const resolved = getRecentSecondaryViews(history, NAV);
    assert.deepEqual(resolved.map((i) => i.id), ["flashcards", "tutor", "review"]);
  });

  it("detects iOS, Android, Desktop, and In-App WebView browsers for smart PWA install tab selection", () => {
    const iosSafari = detectInstallPlatform(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
    );
    assert.equal(iosSafari.platform, "ios");
    assert.equal(iosSafari.defaultTab, "ios");
    assert.equal(iosSafari.isInAppBrowser, false);

    const iosTelegram = detectInstallPlatform(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Telegram/10.9",
    );
    assert.equal(iosTelegram.platform, "ios");
    assert.equal(iosTelegram.defaultTab, "ios");
    assert.equal(iosTelegram.isInAppBrowser, true);

    const androidChrome = detectInstallPlatform(
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Mobile Safari/537.36",
    );
    assert.equal(androidChrome.platform, "android");
    assert.equal(androidChrome.defaultTab, "android");
  });

  it("enforces the strict 200-line architectural ceiling across all navigation shell files", () => {
    const files = [
      "src/components/book/shell/shell-nav-helpers.ts",
      "src/components/book/shell/header-actions-bar.tsx",
      "src/components/book/app-header.tsx",
      "src/components/book/desktop-sidebar.tsx",
      "src/components/book/mobile-nav.tsx",
      "src/components/book/pwa-install-guide.tsx",
    ];
    for (const rel of files) {
      const content = readFileSync(join(process.cwd(), rel), "utf8");
      const lines = content.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (exceeds 200)`);
    }
  });
});
