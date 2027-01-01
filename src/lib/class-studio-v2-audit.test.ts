import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  buildProblemReviewMessage,
  buildQuickDueIso,
  describeDueStatus,
  filterStudentAssignments,
  resolveClassBookId,
  resolveClassBookLabel,
  summarizeLiveAnswers,
  summarizeStudentAssignments,
} from "@/components/book/class/class-v2-helpers";

const ROOT = process.cwd();
const CLASS_DIR = path.join(ROOT, "src/components/book/class");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function listClassFiles(ext: RegExp): string[] {
  return fs
    .readdirSync(CLASS_DIR)
    .filter((f) => ext.test(f))
    .map((f) => `src/components/book/class/${f}`);
}

const RAW_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe("Virtual Classroom, Assignments & Live Quiz v2 Audit (Phase 5)", () => {
  it("DS_CLEAN_ZERO: zero Sparkles, Badge, rounded-full, animate-ping, font-black, sub-11px, or raw emojis", () => {
    const uiFiles = ["src/components/book/class-view.tsx", ...listClassFiles(/\.tsx$/)];
    assert.ok(uiFiles.length >= 16);
    for (const rel of uiFiles) {
      const src = read(rel);
      assert.ok(!/\bSparkles\b/.test(src), `${rel} uses Sparkles`);
      assert.ok(!/<Badge\b|from "@\/components\/ui\/badge"/.test(src), `${rel} uses <Badge>`);
      assert.ok(!/\brounded-full\b/.test(src), `${rel} uses rounded-full`);
      assert.ok(!/\banimate-ping\b/.test(src), `${rel} uses animate-ping`);
      assert.ok(!/\bfont-black\b/.test(src), `${rel} uses font-black`);
      assert.ok(!/text-\[(?:[0-9]|10(?:\.\d+)?)px\]/.test(src), `${rel} uses sub-11px font`);
      assert.ok(!RAW_EMOJI_RE.test(src), `${rel} contains raw UI emoji`);
    }
    const helpersSrc = read("src/components/book/class/class-studio-helpers.ts");
    assert.ok(!RAW_EMOJI_RE.test(helpersSrc), "class-studio-helpers.ts contains raw emoji");
  });

  it("Security, UX & Polling invariants: masked PIN, 2-click leave, book sync, pinned live, keyboard & document.hidden", () => {
    const topBar = read("src/components/book/class/teacher-top-bar.tsx");
    assert.ok(topBar.includes("pinVisible") && topBar.includes("••••••••"));

    const studentView = read("src/components/book/class/student-view.tsx");
    assert.ok(studentView.includes("confirmLeave") && studentView.includes("تأیید خروج"));
    assert.ok(studentView.includes("{liveActive && liveBanner}"));

    const studentPanels = read("src/components/book/class/student-panels.tsx");
    assert.ok(studentPanels.includes("setBook(classroomBook)"));
    assert.ok(studentPanels.includes('role="group"') && studentPanels.includes("aria-pressed"));

    const livePlayer = read("src/components/book/class/live-player.tsx");
    assert.ok(livePlayer.includes('["1", "2", "3", "4"]') && livePlayer.includes('aria-live="polite"'));

    const finished = read("src/components/book/class/live-player-finished.tsx");
    assert.ok(finished.includes("summarizeLiveAnswers"));

    const problemCard = read("src/components/book/class/teacher-problem-card.tsx");
    assert.ok(problemCard.includes("buildProblemReviewMessage"));

    for (const rel of [
      "src/lib/class-poll.ts",
      "src/components/book/class/use-class-challenge.ts",
      "src/components/book/class/use-live-player.ts",
    ]) {
      const src = read(rel);
      assert.ok(src.includes("document.hidden"), `${rel} missing document.hidden guard`);
      assert.ok(src.includes("visibilitychange"), `${rel} missing visibilitychange refresh`);
    }
  });

  it("Architecture: zero games/shared coupling and strict <= 200 line ceiling across all classroom files", () => {
    const allFiles = [
      "src/components/book/class-view.tsx",
      ...listClassFiles(/\.tsx?$/),
      "src/lib/class-poll.ts",
      "src/lib/class-store.ts",
      "src/lib/class-types.ts",
    ];
    for (const rel of allFiles) {
      const src = read(rel);
      assert.ok(!src.includes("games/shared"), `${rel} couples to games/shared`);
      const lines = src.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200)`);
    }
  });

  it("Pure helpers: due dates, live summary, book resolution, filters & problem review message", () => {
    const now = Date.parse("2026-11-20T10:00:00Z");
    assert.equal(buildQuickDueIso("none", now), null);
    assert.ok(buildQuickDueIso("3d", now) !== null);
    assert.equal(describeDueStatus("2026-11-19T10:00:00Z", now).state, "overdue");
    assert.equal(describeDueStatus("2026-11-20T15:00:00Z", now).state, "soon");

    const liveSum = summarizeLiveAnswers(
      { 0: { choice: 1, correct: true, ms: 2000 }, 1: { choice: 0, correct: false, ms: 4000 } },
      2,
    );
    assert.deepEqual(liveSum, { answered: 2, correct: 1, totalQuestions: 2, accuracy: 50, avgSeconds: 3 });

    assert.equal(resolveClassBookId("vision-one"), "vision-one");
    assert.equal(resolveClassBookId("nonexistent"), null);
    assert.ok(resolveClassBookLabel("vision-one").includes("ویژن وان"));

    const items = [
      { id: "1", title: "A", kind: "review" as const, lesson: 1, questionCount: null, dueAt: null, createdAt: "", done: true, doneCount: 1 },
      { id: "2", title: "B", kind: "quiz" as const, lesson: null, questionCount: 5, dueAt: null, createdAt: "", done: false, doneCount: 0 },
    ];
    assert.equal(filterStudentAssignments(items, "open").length, 1);
    assert.equal(summarizeStudentAssignments(items).percent, 50);
    assert.ok(buildProblemReviewMessage([{ content: "apple", count: 3 }]).includes("apple"));
  });
});
