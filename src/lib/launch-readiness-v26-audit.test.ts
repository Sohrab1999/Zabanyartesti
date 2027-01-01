import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { CATEGORY_FA, formatCategoryFa } from "./stats-helpers";
import { clearPracticeIntent, setPracticeIntent, usePracticeIntent } from "./practice-intent";

test("Launch Readiness v26 (Phase 97 & 99): FlashcardView and ReviewView scope active sessions to bookId, reactively consume PracticeIntent, and record saveAttempt with flashcards/review categories", () => {
  assert.equal(CATEGORY_FA.flashcard, "فلش‌کارت");
  assert.equal(CATEGORY_FA.flashcards, "فلش‌کارت");
  assert.equal(formatCategoryFa("flashcards"), "فلش‌کارت");
  assert.equal(formatCategoryFa("review"), "مرور اشتباهات");

  clearPracticeIntent();
  setPracticeIntent({ tab: "cards", starredOnly: true, weakOnly: false });
  assert.equal(typeof usePracticeIntent, "function");
  clearPracticeIntent();

  const flashcardSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/flashcard-view.tsx"),
    "utf8",
  );
  assert.ok(flashcardSrc.includes("const { bookId } = useBook();"));
  assert.ok(flashcardSrc.includes('const hasNewIntent = intent.nonce > 0 && filterState.nonce !== intent.nonce && intent.tab === "cards";'));
  assert.ok(flashcardSrc.includes("const sessionScopeId = `${bookId ?? \"\"}:${intent.tab === \"cards\" ? intent.nonce : 0}`;"));
  assert.ok(flashcardSrc.includes("useSrsCardSession({"));
  assert.ok(flashcardSrc.includes('saveAttempt(bookId, "flashcards"'));

  const reviewSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/review-view.tsx"),
    "utf8",
  );
  assert.ok(reviewSrc.includes("const { bookId } = useBook();"));
  assert.ok(reviewSrc.includes("useSrsCardSession({"));
  assert.ok(reviewSrc.includes('saveAttempt(bookId, "review"'));

  const sessionSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/flashcard/use-srs-card-session.ts"),
    "utf8",
  );
  assert.ok(sessionSrc.includes("const isSameBook = state.bookId === bookId;"));
  assert.ok(sessionSrc.includes('const phase: SessionPhase = isSameBook ? state.phase : "setup";'));
  assert.ok(sessionSrc.includes("const queue = isSameBook ? state.queue : EMPTY_QUEUE;"));
});

test("Launch Readiness v26 (Phase 98 & 100): useSayIt, useShadowingSession, and useRoleplaySession scope state to bookId, stop active audio/recording on book switch, and all src/ files obey <= 200 raw lines", () => {
  const sayItSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/speaking/use-say-it.ts"),
    "utf8",
  );
  assert.ok(sayItSrc.includes("const { bookId } = useBook();"));
  assert.ok(sayItSrc.includes("const isSameBook = scoped.bookId === bookId;"));
  assert.ok(sayItSrc.includes("const wordIdx = isSameBook ? scoped.wordIdx : 0;"));
  assert.ok(sayItSrc.includes("const result = isSameBook ? scoped.result : null;"));
  assert.ok(sayItSrc.includes("const scores = isSameBook ? scoped.scores : EMPTY_SCORES;"));
  assert.ok(sayItSrc.includes("return () => { dropActiveRecording(); stopSpeaking(); };"));

  const shadowingSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/speaking/use-shadowing-session.ts"),
    "utf8",
  );
  assert.ok(shadowingSrc.includes("const { bookId } = useBook();"));
  assert.ok(shadowingSrc.includes("const isSameBook = scoped.bookId === bookId;"));
  assert.ok(shadowingSrc.includes('const phase: ShadowingPhase = isSameBook ? scoped.phase : "pick";'));
  assert.ok(shadowingSrc.includes("const reading = isSameBook ? scoped.reading : null;"));
  assert.ok(shadowingSrc.includes("}, [bookId, cancelRecorder, clearAutoTimer]);"));

  const roleplaySrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/speaking/roleplay/use-roleplay-session.ts"),
    "utf8",
  );
  assert.ok(roleplaySrc.includes("const { bookId } = useBook();"));
  assert.ok(roleplaySrc.includes("const isSameBook = scoped.bookId === bookId;"));
  assert.ok(roleplaySrc.includes('const phase: Phase = isSameBook ? scoped.phase : "pick";'));
  assert.ok(roleplaySrc.includes("const conversation = isSameBook ? scoped.conversation : null;"));
  assert.ok(roleplaySrc.includes("}, [bookId, resetActiveMedia]);"));

  const srcRoot = path.join(process.cwd(), "src");
  const overLimit: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(srcRoot, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) continue;
        walk(full);
      } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
        const lines = fs.readFileSync(full, "utf8").split("\n").length;
        if (lines > 200) overLimit.push(`${rel}: ${lines}`);
      }
    }
  }
  walk(srcRoot);
  assert.deepEqual(overLimit, [], `Files exceeding 200 raw lines: ${overLimit.join(", ")}`);

  const roadmap = fs.readFileSync(
    path.join(process.cwd(), "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md"),
    "utf8",
  );
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? roadmap;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all roadmap checkboxes through Phase 100 to be checked [x]");
});
