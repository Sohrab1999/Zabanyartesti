import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  buildVocabPracticeIntent,
  isRowMeaningHidden,
  resolveFlashcardPracticeCtaLabel,
  toggleRevealedKey,
} from "../components/book/vocab/blind-recall-helpers";
import { setActiveBookId } from "./book-storage";
import { setManyLearned } from "./learned-store";
import {
  clearPracticeIntent,
  getPracticeIntent,
  setPracticeIntent,
} from "./practice-intent";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const rawLineCount = (rel: string) => read(rel).split("\n").length;

function collectTsFiles(relDir: string): string[] {
  const abs = path.join(ROOT, relDir);
  return fs
    .readdirSync(abs, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.(ts|tsx)$/.test(d.name))
    .map((d) => path.posix.join(relDir, d.name));
}

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
      clear: () => { store.clear(); },
    },
  });
}

describe("Vocab Explorer & Smart Dictionary v2 — Phase 4 & Phase 5 Audit", () => {
  it("4-1: PracticeIntent supports unlearnedOnly and Vocab bridge builds exact intents", () => {
    clearPracticeIntent();
    const intent = buildVocabPracticeIntent({ unlearnedOnly: true }, 2);
    assert.deepEqual(intent, {
      tab: "cards",
      starredOnly: false,
      weakOnly: false,
      unlearnedOnly: true,
      lesson: 2,
    });
    setPracticeIntent(intent);
    const snap = getPracticeIntent();
    assert.equal(snap.unlearnedOnly, true);
    assert.equal(snap.lesson, 2);
    assert.ok(snap.nonce > 0);
    clearPracticeIntent();
    assert.equal(getPracticeIntent().unlearnedOnly, false);

    assert.equal(resolveFlashcardPracticeCtaLabel("unlearned"), "تمرین یادگرفته‌نشده‌ها");
    assert.equal(resolveFlashcardPracticeCtaLabel("starred"), "تمرین نشان‌شده‌ها");
    assert.equal(resolveFlashcardPracticeCtaLabel("all"), "تمرین در فلش‌کارت");

    const flashSrc = read("src/components/book/flashcard-view.tsx");
    assert.ok(flashSrc.includes("intent.unlearnedOnly") && flashSrc.includes("!unlearnedOnly || !learned.has(w.word)"));
  });

  it("4-2: Blind Recall helpers hide/reveal table meanings accurately and flipAllNonce is wired", () => {
    let revealed = new Set<string>();
    assert.equal(isRowMeaningHidden(false, revealed, "k1"), false);
    assert.equal(isRowMeaningHidden(true, revealed, "k1"), true);

    revealed = toggleRevealedKey(revealed, "k1");
    assert.equal(isRowMeaningHidden(true, revealed, "k1"), false);
    assert.equal(isRowMeaningHidden(true, revealed, "k2"), true);

    revealed = toggleRevealedKey(revealed, "k1");
    assert.equal(isRowMeaningHidden(true, revealed, "k1"), true);

    const gridSrc = read("src/components/book/vocab-card-grid.tsx");
    const cardSrc = read("src/components/book/vocab/vocab-card-item.tsx");
    const tableSrc = read("src/components/book/vocab/vocab-table-view.tsx");
    assert.ok(gridSrc.includes("blindRecall") && gridSrc.includes("flipAllNonce"));
    assert.ok(cardSrc.includes("flipAllNonce") && cardSrc.includes("syncedFlipNonce"));
    assert.ok(tableSrc.includes("blindRecall") && tableSrc.includes("isRowMeaningHidden"));
  });

  it("4-3 & 4-4: Bidirectional Dictionary bridge, Leitner CTA, and AlertDialog batch lesson actions", () => {
    const routerSrc = read("src/components/book/shell/book-tab-router.tsx");
    const dictViewSrc = read("src/components/book/dictionary-view.tsx");
    const entryCardSrc = read("src/components/book/dictionary/universal-entry-card.tsx");
    const batchSrc = read("src/components/book/vocab/lesson-batch-dialog.tsx");

    assert.ok(routerSrc.includes("<DictionaryView onNavigate={navigate} />"));
    assert.ok(dictViewSrc.includes("بازگشت به واژگان") && dictViewSrc.includes("onOpenReview"));
    assert.ok(entryCardSrc.includes("شروع مرور در لایتنر"));
    assert.ok(batchSrc.includes("AlertDialog") && batchSrc.includes("setManyLearned"));

    installMemoryLocalStorage();
    setActiveBookId("vision-one");
    assert.equal(setManyLearned(["alpha", "beta", "gamma"], true), 3);
    assert.equal(setManyLearned(["alpha", "beta"], true), 0);
    assert.equal(setManyLearned(["alpha", "gamma"], false), 2);
    assert.equal(setManyLearned(["beta"], false), 1);
  });

  it("5-1..5-4: Full Design System Audit — 0 static Badge, 0 Sparkles, 0 <11px fonts, 100% <=200 lines", () => {
    const ecosystemFiles = [
      "src/components/book/vocabulary-view.tsx",
      "src/components/book/vocab-card-grid.tsx",
      "src/components/book/dictionary-view.tsx",
      ...collectTsFiles("src/components/book/vocab"),
      ...collectTsFiles("src/components/book/dictionary"),
    ];

    const violations: string[] = [];
    for (const rel of ecosystemFiles) {
      const src = read(rel);
      const count = rawLineCount(rel);
      if (count > 200) violations.push(`${rel}: ${count} lines (>200)`);
      if (/@\/components\/ui\/badge|<Badge\b/.test(src)) violations.push(`${rel}: static Badge found`);
      if (/<Sparkles\b/.test(src)) violations.push(`${rel}: decorative Sparkles found`);
      if (/text-\[(8|9|10(\.5)?)px\]/.test(src)) violations.push(`${rel}: sub-11px font found`);
    }

    assert.deepEqual(violations, [], `Phase 5 Design System violations:\n${violations.join("\n")}`);

    const phase4ExtraFiles = [
      "src/lib/practice-intent.ts",
      "src/lib/learned-store.ts",
      "src/components/book/flashcard-view.tsx",
      "src/components/book/flashcard/flashcard-setup.tsx",
      "src/components/book/shell/book-tab-router.tsx",
      "src/lib/vocab-dict-v2-phase4-5.test.ts",
    ];
    for (const rel of phase4ExtraFiles) {
      const count = rawLineCount(rel);
      assert.ok(count <= 200, `${rel} has ${count} lines (strict ceiling is 200)`);
    }
  });
});
