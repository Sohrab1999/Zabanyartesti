import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

function readRel(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
}

test("Phase 2-1: AppHeader removes Persian tracking-tight/font-black truncation hazards and hides duplicate home button on lg+", () => {
  const src = readRel("src/components/book/app-header.tsx");
  assert.equal(src.includes("tracking-tight"), false, "Persian header title must not use tracking-tight");
  assert.equal(src.includes("font-black"), false, "Header title should use font-bold instead of font-black");
  assert.ok(src.includes("lg:hidden"), "Return-to-home button must be hidden on desktop lg+ where sidebar & brand logo exist");
  assert.ok(src.includes("activeTabLabel"), "Preserve mobile-phase1-audit activeTabLabel contract");
  assert.ok(src.includes("sm:hidden"), "Preserve mobile-phase1-audit compact mobile subtitle");
  assert.ok(src.includes("xl:max-w-[1440px]"), "Preserve desktop-phase1-audit 1440px container");
});

test("Phase 2-2 & 2-3: BookSwitcherDropdown and HeaderActionsBar enforce 3-zone top bar, MoreVertical menu, and conditional standalone PWA", () => {
  const switcherSrc = readRel("src/components/book/shell/book-switcher-dropdown.tsx");
  assert.ok(switcherSrc.includes("BookMarked"), "BookSwitcherDropdown should use Lucide BookMarked icon");
  assert.equal(switcherSrc.includes("meta.emoji"), false, "BookSwitcherDropdown must not render raw meta.emoji");
  assert.equal(switcherSrc.includes("b.emoji"), false, "BookSwitcherDropdown must not render raw b.emoji");

  const actionsSrc = readRel("src/components/book/shell/header-actions-bar.tsx");
  assert.ok(actionsSrc.includes("MoreVertical"), "Secondary utilities must live in MoreVertical overflow menu");
  assert.ok(actionsSrc.includes("detectStandaloneMode"), "PWA install option must respect standalone mode");
  assert.ok(actionsSrc.includes("!isStandalone"), "PWA install option must hide when app is already installed");
  assert.ok(actionsSrc.includes("OPEN_WHATS_NEW_EVENT") && actionsSrc.includes("OPEN_INSTALL_EVENT"));
  assert.ok(actionsSrc.includes('export { BookSwitcherDropdown } from "./book-switcher-dropdown"'));
});

test("Phase 2-4: DS_CLEAN_ZERO audit (0 Sparkles, 0 rounded-full, 0 raw emoji, >= 11px) and strict line budgets across Phase 2 files", () => {
  const phase2Files: Array<{ rel: string; max: number }> = [
    { rel: "src/components/book/app-header.tsx", max: 120 },
    { rel: "src/components/book/shell/book-switcher-dropdown.tsx", max: 130 },
    { rel: "src/components/book/shell/header-actions-bar.tsx", max: 140 },
    { rel: "src/components/book/profile/profile-trigger.tsx", max: 165 },
    { rel: "src/components/book/app-footer.tsx", max: 110 },
    { rel: "src/components/book/pwa-install-guide.tsx", max: 195 },
    { rel: "src/components/book/global-search.tsx", max: 200 },
    { rel: "src/lib/shell-nav-v2-phase2.test.ts", max: 120 },
  ];

  const sub11Re = /text-\[(?:[0-9]|10)(?:\.[0-9]+)?px\]/;
  const rawEmojiRe = /[📒🗂️🌱🎉⚡✅⭐🪙✨⬆️]/u;

  for (const { rel, max } of phase2Files) {
    const src = readRel(rel);
    const lines = src.split("\n").length;
    assert.ok(lines <= max, `Expected ${rel} <= ${max} lines, got ${lines}`);
    if (rel.endsWith(".tsx")) {
      assert.equal(/\bSparkles\b/.test(src), false, `Forbidden Sparkles in ${rel}`);
      assert.equal(/\brounded-full\b/.test(src), false, `Forbidden rounded-full in ${rel}`);
      assert.equal(sub11Re.test(src), false, `Forbidden sub-11px typography in ${rel}`);
      assert.equal(rawEmojiRe.test(src), false, `Forbidden raw emoji in ${rel}`);
    }
  }
});
