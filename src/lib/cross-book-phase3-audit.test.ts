import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
  clearCrossBookJumpForTest,
  consumeCrossBookJump,
  CROSS_BOOK_JUMP_TTL_MS,
  dismissReturnOrigin,
  getCrossBookReturnOrigin,
  peekCrossBookJump,
  requestCrossBookJump,
  returnToJumpOrigin,
} from "./cross-book-jump";
import {
  parseLessonNumberFromLabel,
  resolveGrammarJumpTarget,
  resolveTextJumpTarget,
  resolveVocabJumpTarget,
  stripRefFragment,
} from "./cross-book-jump-resolvers";
import { registerNavHandler, setCurrentNavView, type NavView } from "./nav-store";

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

test("Step 3.1: requestCrossBookJump persists intent across async book switch until target view consumes it", () => {
  clearCrossBookJumpForTest();
  const switchedBooks: string[] = [];
  const requestedViews: NavView[] = [];
  const unregister = registerNavHandler((v) => requestedViews.push(v));

  try {
    setCurrentNavView("texts");
    const intent = requestCrossBookJump(
      {
        targetBookId: "grade-8",
        view: "vocab",
        word: "protect",
        lessonLabel: "درس ۲",
        originBookId: "grade-12",
      },
      (b) => switchedBooks.push(b),
    );

    assert.equal(intent.originBookId, "grade-12");
    assert.equal(intent.originView, "texts");
    assert.deepEqual(switchedBooks, ["grade-8"]);
    assert.deepEqual(requestedViews, ["vocab"]);

    // While old book is still mounted, consuming with wrong bookId must NOT drop the intent
    assert.equal(consumeCrossBookJump("grade-12", "vocab"), null);
    assert.equal(consumeCrossBookJump("grade-8", "texts"), null);
    assert.ok(peekCrossBookJump("grade-8", "vocab"));

    // Once target book mounts, target view consumes intent atomically
    const consumed = consumeCrossBookJump("grade-8", "vocab");
    assert.equal(consumed?.word, "protect");
    assert.equal(consumed?.lessonLabel, "درس ۲");
    assert.equal(consumeCrossBookJump("grade-8", "vocab"), null);

    // Return origin stays available for ReturnOriginBanner and returns in one click
    const origin = getCrossBookReturnOrigin();
    assert.equal(origin?.originBookId, "grade-12");
    assert.equal(origin?.originView, "texts");

    const returned = returnToJumpOrigin((b) => switchedBooks.push(b));
    assert.equal(returned, true);
    assert.equal(switchedBooks.at(-1), "grade-12");
    assert.equal(requestedViews.at(-1), "texts");
    assert.equal(getCrossBookReturnOrigin(), null);
  } finally {
    unregister();
    clearCrossBookJumpForTest();
  }
});

test("Step 3.1: pending intent expires after TTL and dismissReturnOrigin clears return state", () => {
  clearCrossBookJumpForTest();
  const intent = requestCrossBookJump(
    { targetBookId: "grade-11", view: "verbs", word: "begin", originBookId: "vision-one", originView: "vocab" },
    () => {},
  );
  assert.ok(peekCrossBookJump("grade-11", "verbs", intent.createdAt + 1000));
  assert.equal(peekCrossBookJump("grade-11", "verbs", intent.createdAt + CROSS_BOOK_JUMP_TTL_MS + 1), null);

  assert.ok(getCrossBookReturnOrigin());
  dismissReturnOrigin();
  assert.equal(getCrossBookReturnOrigin(), null);
});

test("Step 3.2: pure resolvers accurately map vocab, texts (#fragment stripped), and grammar targets", () => {
  assert.equal(parseLessonNumberFromLabel("درس ۲"), 2);
  assert.equal(parseLessonNumberFromLabel("درس ۱۲"), 12);
  assert.equal(parseLessonNumberFromLabel("Lesson 4"), 4);
  assert.equal(stripRefFragment("v1-r2#p3"), "v1-r2");
  assert.equal(stripRefFragment("v2-c1#intro"), "v2-c1");

  const vocabTarget = resolveVocabJumpTarget(
    [
      { word: "Protect", lesson: 1, lessonLabel: "درس ۱" },
      { word: "protect", lesson: 3, lessonLabel: "درس ۳" },
    ],
    [{ lesson: 1, label: "درس ۱" }, { lesson: 3, label: "درس ۳" }],
    { word: "protect", lessonLabel: "درس ۳" },
  );
  assert.deepEqual(vocabTarget, { lesson: 3, matchedWord: "protect" });

  const convTarget = resolveTextJumpTarget(
    [{ id: "r1", lesson: 1 }],
    [{ id: "c2", lesson: 2 }],
    { refKind: "conversation", refId: "c2#intro" },
  );
  assert.deepEqual(convTarget, { tab: "conversations", lesson: 2, targetId: "c2" });

  const readTarget = resolveTextJumpTarget(
    [{ id: "r2", lesson: 2 }],
    [{ id: "c1", lesson: 1 }],
    { refKind: "reading", refId: "r2#p4" },
  );
  assert.deepEqual(readTarget, { tab: "readings", lesson: 2, targetId: "r2" });

  const gramTarget = resolveGrammarJumpTarget(
    [{ id: "g-past", lesson: 2, title: "Simple Past" }],
    { refKind: "grammar", refId: "g-past" },
  );
  assert.deepEqual(gramTarget, { lessonId: "g-past" });
});

test("Step 3.1 & 3.2 architectural contracts: all callers, destination views, ReturnOriginBanner, and <=200 line ceiling", () => {
  const callers = [
    "src/components/book/cross-book-section.tsx",
    "src/components/book/word-context-section.tsx",
    "src/components/book/lookup/lookup-popover.tsx",
    "src/components/book/dictionary/word-book-badges.tsx",
  ];
  for (const rel of callers) {
    assert.ok(read(rel).includes("requestCrossBookJump"), `${rel} must use requestCrossBookJump`);
  }

  const consumers = [
    "src/components/book/vocabulary-view.tsx",
    "src/components/book/texts-view.tsx",
    "src/components/book/grammar-library.tsx",
    "src/components/book/verbs-view.tsx",
    "src/components/book/dictionary-view.tsx",
  ];
  for (const rel of consumers) {
    assert.ok(read(rel).includes("useCrossBookJumpEffect"), `${rel} must consume cross-book jump intents`);
  }

  const pageSrc = read("src/app/page.tsx");
  assert.ok(pageSrc.includes("ReturnOriginBanner"), "page.tsx must mount ReturnOriginBanner");

  const bannerSrc = read("src/components/book/shell/return-origin-banner.tsx");
  assert.equal(/\brounded-full\b/.test(bannerSrc), false, "ReturnOriginBanner must follow Zero-Pill discipline");

  const phase3Files = [
    "src/lib/cross-book-jump.ts",
    "src/lib/cross-book-jump-resolvers.ts",
    "src/lib/nav-store.ts",
    "src/components/book/shell/return-origin-banner.tsx",
    "src/components/book/shell/use-book-shell-state.ts",
    "src/app/page.tsx",
    "src/components/book/vocab-card-grid.tsx",
    "src/components/book/vocab/vocab-card-item.tsx",
    "src/lib/cross-book-phase3-audit.test.ts",
    ...callers,
    ...consumers,
  ];
  for (const rel of phase3Files) {
    const lines = read(rel).split(/\r?\n/).length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (must be <= 200)`);
  }
});
