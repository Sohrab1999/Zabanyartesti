import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const FILTER_BAR_PATH = path.join(process.cwd(), "src/components/book/dictionary/book-dict-filter-bar.tsx");

test("Gen 5 Phase 3 — نوار فشرده و کشوی تاشوی فیلترها در موبایل با حفظ دسترسی فوری دسکتاپ", () => {
  const src = fs.readFileSync(FILTER_BAR_PATH, "utf8");
  const lines = src.split("\n").length;

  assert.ok(lines <= 200, `book-dict-filter-bar.tsx exceeded 200 lines (${lines})`);
  assert.ok(!src.includes("rounded-full"), "Must follow Zero-Pill (no rounded-full)");
  assert.ok(!/text-\[(?:[0-9]|10)px\]/.test(src), "Typography must stay >= 11px");

  // Mobile compact toggle bar + collapsible drawer contract
  assert.match(src, /sm:hidden/, "Mobile compact bar should only render below sm");
  assert.match(src, /aria-expanded=\{mobileOpen\}/, "Mobile filter toggle must expose aria-expanded");
  assert.match(src, /aria-controls="book-dict-filter-drawer"/, "Mobile toggle must point to drawer id");
  assert.match(src, /id="book-dict-filter-drawer"/, "Drawer container must have matching id");
  assert.match(src, /sm:block/, "Desktop (sm+) must keep all filter controls open without extra clicks");
  assert.match(src, /activeFilterCount/, "Active filter counter must be computed for mobile summary");
  assert.match(src, /فیلترها و نمایش/, "Mobile drawer trigger label must be clear");

  // Backward-compatible contracts
  assert.match(src, /فیلترها:/);
  assert.match(src, /نمایش:/);
  assert.match(src, /تمرین محو/);
  assert.match(src, /پرتکرار امتحانی/);
  assert.match(src, /export function FuzzySuggestionBanner/);
});
