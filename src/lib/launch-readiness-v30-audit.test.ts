import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildChapterDecadeBuckets,
  resolveContentsBucketId,
} from "../components/book/contents-filter-bar";
import { resolveChapterTab } from "../components/book/chapter-view";
import { resolveValidChapterId } from "../components/book/shell/use-book-shell-state";

const SRC_ROOT = path.resolve(process.cwd(), "src");

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(SRC_ROOT, relPath), "utf8");
}

function collectSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(SRC_ROOT, full).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) {
        continue;
      }
      collectSourceFiles(full, out);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(rel);
    }
  }
  return out;
}

test("Phase 113-1: useErrorAnalysis scopes state to bookId and aborts pending fetches on book switch", () => {
  const hook = readSrc("components/book/ai/use-error-analysis.ts");
  assert.match(hook, /scopedBookId !== bookId/);
  assert.match(hook, /abortRef\.current\?\.abort\(\)/);
  assert.match(hook, /signal:\s*ctrl\.signal/);
  assert.match(hook, /if \(ctrl\.signal\.aborted\) return/);
  assert.match(hook, /\}, \[bookId\]\)/);
});

test("Phase 113-2: SentenceCheckWidget scopes to bookId:word and ClickableEnText closes popover on bookId or text change", () => {
  const widget = readSrc("components/book/lookup/sentence-check-widget.tsx");
  assert.match(widget, /const scopeKey = `\$\{bookId\}:\$\{word\}`/);
  assert.match(widget, /st\.scopeKey === scopeKey/);
  assert.match(widget, /abortRef\.current\?\.abort\(\)/);
  assert.match(widget, /signal:\s*ctrl\.signal/);
  assert.match(widget, /\}, \[scopeKey\]\)/);

  const lookup = readSrc("components/book/word-lookup.tsx");
  assert.match(lookup, /const scopeKey = `\$\{bookId \?\? ""\}\\u0000\$\{text\}`/);
  assert.match(lookup, /sel\.scopeKey === scopeKey/);
  assert.match(lookup, /selSearch\.scopeKey === scopeKey/);
  assert.match(lookup, /setSel\(null\)/);
  assert.match(lookup, /setSelSearch\(null\)/);
});

test("Phase 114-1: useLivePlayer tracks quizIdRef, syncs sessionRef, and resets answers on new live quiz or class switch", () => {
  const livePlayer = readSrc("components/book/class/use-live-player.ts");
  assert.match(livePlayer, /const quizIdRef = useRef<string \| null>\(null\)/);
  assert.match(livePlayer, /sessionRef\.current = session/);
  assert.match(livePlayer, /nextQuizId !== quizIdRef\.current/);
  assert.match(livePlayer, /answersRef\.current = \{\}/);
  assert.match(livePlayer, /setAnswers\(\{\}\)/);
  assert.match(livePlayer, /setSubmittingIdx\(null\)/);
  assert.match(livePlayer, /setPendingChoice\(null\)/);
  assert.match(livePlayer, /\[sessionCode,\s*sessionKey\]/);
});

test("Phase 114-2: useTeacherLiveQuiz scopes liveData and lastHashRef to session.code and polls per session.code/key", () => {
  const teacherDash = readSrc("components/book/class/use-teacher-dashboard.ts");
  assert.match(teacherDash, /scopedCode !== session\.code/);
  assert.match(teacherDash, /setLiveData\(null\)/);
  assert.match(teacherDash, /lastHashRef\.current = ""/);
  assert.match(teacherDash, /\[session\.code,\s*session\.key\]/);
  assert.match(teacherDash, /activeCodeRef\.current !== reqCode/);
});

test("Phase 115-1: ContentsView validates bucketId and scopes filters to bookId; useBookShellState validates chapterId", () => {
  const buckets = buildChapterDecadeBuckets(
    Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      number: `Lesson ${i + 1}`,
      title: `T${i + 1}`,
      titleFa: `فصل ${i + 1}`,
      color: "emerald",
      minutes: 10,
      grammarTopics: [],
      quote: { en: "q", fa: "ق", source: "s" },
    })),
  );
  assert.equal(resolveContentsBucketId("11-20", buckets), "11-20");
  assert.equal(resolveContentsBucketId("all", buckets), "all");
  assert.equal(resolveContentsBucketId("41-50", buckets), "1-10");
  assert.equal(resolveContentsBucketId("11-20", []), "all");

  assert.equal(resolveValidChapterId(45, [{ id: 1 }, { id: 2 }, { id: 3 }]), 1);
  assert.equal(resolveValidChapterId(2, [{ id: 1 }, { id: 2 }, { id: 3 }]), 2);
  assert.equal(resolveValidChapterId(9, [{ id: 0 }, { id: 2 }]), 0);

  const contentsView = readSrc("components/book/contents-view.tsx");
  assert.match(contentsView, /scopedBookId !== bookId/);
  assert.match(contentsView, /resolveContentsBucketId\(/);

  const shellState = readSrc("components/book/shell/use-book-shell-state.ts");
  assert.match(shellState, /scopedBookId !== bookId/);
  assert.match(shellState, /resolveValidChapterId\(/);
});

test("Phase 115-2: ChapterView validates tab and GrammarLibrary, BookDictGrid, and VerbsView scope state to bookId", () => {
  assert.equal(resolveChapterTab("conv", { hasConversations: true, hasGrammar: false }), "conv");
  assert.equal(resolveChapterTab("conv", { hasConversations: false, hasGrammar: true }), "intro");
  assert.equal(resolveChapterTab("grammar", { hasConversations: true, hasGrammar: false }), "intro");
  assert.equal(resolveChapterTab("grammar", { hasConversations: false, hasGrammar: true }), "grammar");
  assert.equal(resolveChapterTab("unknown", { hasConversations: true, hasGrammar: true }), "intro");

  const chapterView = readSrc("components/book/chapter-view.tsx");
  assert.match(chapterView, /scopedKey !== scopeKey/);
  assert.match(chapterView, /resolveChapterTab\(/);

  const grammarLib = readSrc("components/book/grammar-library.tsx");
  assert.match(grammarLib, /scopedKey !== scopeKey/);
  assert.match(grammarLib, /lessons\.some\(\(g\) => g\.id === value\)/);

  const dictGrid = readSrc("components/book/dictionary/book-dict-grid.tsx");
  assert.match(dictGrid, /scopedBookId !== bookId/);
  assert.match(dictGrid, /setFilterQuery\(""\)/);

  const verbsView = readSrc("components/book/verbs-view.tsx");
  assert.match(verbsView, /scopedBookId !== bookId/);
  assert.match(verbsView, /setQuery\(""\)/);
});

test("Phase 116-1: Strict <= 200 raw lines ceiling holds across all non-data src/ files", () => {
  const files = collectSourceFiles(SRC_ROOT);
  const violations: string[] = [];
  for (const rel of files) {
    const rawLines = readSrc(rel).split("\n").length;
    if (rawLines > 200) {
      violations.push(`${rel}: ${rawLines} lines`);
    }
  }
  assert.deepEqual(violations, []);
});
