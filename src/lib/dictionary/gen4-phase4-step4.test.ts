import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DICT_SEARCH_INPUT_ID,
  DICT_SHORTCUT_ITEMS,
  isEditableShortcutTarget,
  resolveDictShortcut,
} from "./dict-shortcuts";

const ROOT = process.cwd();
const readSource = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const countLines = (rel: string) => readSource(rel).split(/\r?\n/).length;

test("resolveDictShortcut maps all 7 dictionary shortcuts when entry and panel are active", () => {
  const active = { hasEntry: true, hasClosablePanel: true };
  assert.equal(resolveDictShortcut({ key: "/" }, active), "focus-search");
  assert.equal(resolveDictShortcut({ key: "1" }, active), "speak-uk");
  assert.equal(resolveDictShortcut({ key: "2" }, active), "speak-us");
  assert.equal(resolveDictShortcut({ key: "s" }, active), "add-srs");
  assert.equal(resolveDictShortcut({ key: "S", shiftKey: true }, active), "add-srs");
  assert.equal(resolveDictShortcut({ key: "b" }, active), "toggle-star");
  assert.equal(resolveDictShortcut({ key: "B", shiftKey: true }, active), "toggle-star");
  assert.equal(resolveDictShortcut({ key: "f" }, active), "toggle-fullwidth");
  assert.equal(resolveDictShortcut({ key: "F", shiftKey: true }, active), "toggle-fullwidth");
  assert.equal(resolveDictShortcut({ key: "Escape" }, active), "escape");
});

test("resolveDictShortcut supports physical key codes for Persian keyboard layout", () => {
  const active = { hasEntry: true, hasClosablePanel: true };
  assert.equal(resolveDictShortcut({ key: "س", code: "KeyS" }, active), "add-srs");
  assert.equal(resolveDictShortcut({ key: "ذ", code: "KeyB" }, active), "toggle-star");
  assert.equal(resolveDictShortcut({ key: "ب", code: "KeyF" }, active), "toggle-fullwidth");
  assert.equal(resolveDictShortcut({ key: "۱", code: "Digit1" }, active), "speak-uk");
  assert.equal(resolveDictShortcut({ key: "۲", code: "Digit2" }, active), "speak-us");
  assert.equal(resolveDictShortcut({ key: "؟", code: "Slash", shiftKey: true }, active), null);
  assert.equal(resolveDictShortcut({ key: "!", code: "Digit1", shiftKey: true }, active), null);
});

test("resolveDictShortcut gates entry-only and panel-only actions safely", () => {
  const empty = { hasEntry: false, hasClosablePanel: false };
  assert.equal(resolveDictShortcut({ key: "/" }, empty), "focus-search");
  assert.equal(resolveDictShortcut({ key: "1" }, empty), null);
  assert.equal(resolveDictShortcut({ key: "2" }, empty), null);
  assert.equal(resolveDictShortcut({ key: "s" }, empty), null);
  assert.equal(resolveDictShortcut({ key: "b" }, empty), null);
  assert.equal(resolveDictShortcut({ key: "f" }, empty), null);
  assert.equal(resolveDictShortcut({ key: "Escape" }, empty), null);
});

test("isEditableShortcutTarget and resolveDictShortcut never interfere with typing or modifiers", () => {
  const active = { hasEntry: true, hasClosablePanel: true };
  const editableTargets = [
    { tagName: "INPUT" },
    { tagName: "textarea" },
    { tagName: "SELECT" },
    { tagName: "DIV", isContentEditable: true },
    { tagName: "DIV", getAttribute: (n: string) => (n === "contenteditable" ? "true" : null) },
    { tagName: "DIV", getAttribute: (n: string) => (n === "role" ? "combobox" : null) },
    { tagName: "SPAN", closest: () => ({ tagName: "INPUT" }) },
  ];

  for (const target of editableTargets) {
    assert.equal(isEditableShortcutTarget(target), true);
    for (const key of ["/", "1", "2", "s", "b", "f", "Escape"]) {
      assert.equal(resolveDictShortcut({ key, target }, active), null);
    }
  }

  assert.equal(isEditableShortcutTarget({ tagName: "BUTTON" }), false);
  assert.equal(isEditableShortcutTarget(null), false);

  assert.equal(resolveDictShortcut({ key: "s", ctrlKey: true }, active), null);
  assert.equal(resolveDictShortcut({ key: "f", metaKey: true }, active), null);
  assert.equal(resolveDictShortcut({ key: "b", altKey: true }, active), null);
  assert.equal(resolveDictShortcut({ key: "1", isComposing: true }, active), null);
  assert.equal(resolveDictShortcut({ key: "/", defaultPrevented: true }, active), null);
});

test("Step 4.4 UI wiring, Zero-Pill discipline, >=11px typography, and file line ceilings", () => {
  assert.equal(DICT_SHORTCUT_ITEMS.length, 7);

  const searchBarSrc = readSource("src/components/book/dictionary/smart-dict-search-bar.tsx");
  const dictViewSrc = readSource("src/components/book/dictionary-view.tsx");
  const shortcutsBarSrc = readSource("src/components/book/dictionary/dict-shortcuts-bar.tsx");

  assert.ok(searchBarSrc.includes(`id="${DICT_SEARCH_INPUT_ID}"`));
  assert.ok(dictViewSrc.includes("<DictShortcutsBar"));
  assert.ok(shortcutsBarSrc.includes("lg:flex"));
  assert.ok(shortcutsBarSrc.includes('accent: "uk"'));
  assert.ok(shortcutsBarSrc.includes('accent: "us"'));
  assert.ok(shortcutsBarSrc.includes("seedReviewFromQuiz"));
  assert.ok(shortcutsBarSrc.includes("useStarredWords"));

  assert.equal(shortcutsBarSrc.includes("rounded-full"), false, "Zero-Pill violated in dict-shortcuts-bar.tsx");
  assert.equal(/text-\[(?:[0-9]|10)px\]/.test(shortcutsBarSrc), false, "Font < 11px in dict-shortcuts-bar.tsx");

  assert.ok(countLines("src/components/book/dictionary-view.tsx") <= 155, "dictionary-view.tsx exceeded 155 lines");
  assert.ok(countLines("src/components/book/dictionary/smart-dict-search-bar.tsx") <= 200, "smart-dict-search-bar.tsx exceeded 200 lines");
  assert.ok(countLines("src/lib/dictionary/dict-shortcuts.ts") <= 200, "dict-shortcuts.ts exceeded 200 lines");
  assert.ok(countLines("src/components/book/dictionary/dict-shortcuts-bar.tsx") <= 200, "dict-shortcuts-bar.tsx exceeded 200 lines");
  assert.ok(countLines("src/lib/dictionary/gen4-phase4-step4.test.ts") <= 200, "test file exceeded 200 lines");
});
