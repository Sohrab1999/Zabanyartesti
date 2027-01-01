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
import type { ClassAssignment } from "@/lib/class-types";

const SAMPLE_ASSIGNMENTS: ClassAssignment[] = [
  { id: "a1", title: "مرور درس ۱", kind: "review", lesson: 1, createdAt: "2026-11-20T10:00:00Z", doneCount: 4, done: true, myScore: 90 },
  { id: "a2", title: "آزمون ۱۰ سؤالی", kind: "quiz", questionCount: 10, createdAt: "2026-11-21T10:00:00Z", doneCount: 1, done: false },
  { id: "a3", title: "مرور درس ۲", kind: "review", lesson: 2, createdAt: "2026-11-22T10:00:00Z", doneCount: 0, done: false },
];

describe("Virtual Classroom v2 Phase 1: Pure Helpers, Smart Polling & Decoupling", () => {
  it("builds deterministic quick due ISO dates and classifies due statuses", () => {
    const base = new Date(2026, 10, 22, 10, 0, 0).getTime();
    assert.equal(buildQuickDueIso("none", base), null);
    const tomorrowIso = buildQuickDueIso("tomorrow", base);
    assert.ok(tomorrowIso !== null);
    const tomorrowDate = new Date(tomorrowIso);
    assert.equal(tomorrowDate.getDate(), 23);
    assert.equal(tomorrowDate.getHours(), 23);
    assert.equal(tomorrowDate.getMinutes(), 59);

    assert.equal(describeDueStatus(null, base).state, "none");
    assert.equal(describeDueStatus(new Date(base - 60_000).toISOString(), base).state, "overdue");
    assert.equal(describeDueStatus(new Date(base + 5 * 3600_000).toISOString(), base).state, "soon");
    assert.equal(describeDueStatus(new Date(base + 4 * 86400_000).toISOString(), base).state, "upcoming");
  });

  it("summarizes student live answers accurately including accuracy and avgSeconds", () => {
    const empty = summarizeLiveAnswers({}, 5);
    assert.deepEqual(empty, { answered: 0, correct: 0, totalQuestions: 5, accuracy: 0, avgSeconds: null });

    const summary = summarizeLiveAnswers(
      {
        0: { choice: 1, correct: true, ms: 2000 },
        1: { choice: 2, correct: false, ms: 4000 },
        2: { choice: 0, correct: true, ms: 3000 },
      },
      4,
    );
    assert.equal(summary.answered, 3);
    assert.equal(summary.correct, 2);
    assert.equal(summary.totalQuestions, 4);
    assert.equal(summary.accuracy, 50);
    assert.equal(summary.avgSeconds, 3);
  });

  it("resolves book labels/ids from BOOKS registry and filters/summarizes assignments", () => {
    assert.equal(resolveClassBookId("vision-one"), "vision-one");
    assert.equal(resolveClassBookId("grade-11"), "grade-11");
    assert.equal(resolveClassBookId("unknown-book"), null);
    assert.ok(resolveClassBookLabel("vision-one").includes("ویژن وان"));
    assert.ok(resolveClassBookLabel("grade-7").includes("هفتم"));

    assert.equal(filterStudentAssignments(SAMPLE_ASSIGNMENTS, "all").length, 3);
    assert.deepEqual(filterStudentAssignments(SAMPLE_ASSIGNMENTS, "open").map((a) => a.id), ["a2", "a3"]);
    assert.deepEqual(filterStudentAssignments(SAMPLE_ASSIGNMENTS, "done").map((a) => a.id), ["a1"]);
    assert.deepEqual(summarizeStudentAssignments(SAMPLE_ASSIGNMENTS), { total: 3, open: 2, done: 1, percent: 33 });

    const msg = buildProblemReviewMessage([
      { content: "protect", count: 5 },
      { content: "wildlife", count: 3 },
    ]);
    assert.ok(msg.includes("protect") && msg.includes("wildlife"));
    assert.equal(buildProblemReviewMessage([]), "");
  });

  it("enforces zero games/shared coupling and hidden-tab polling guards in Phase 1 hooks", () => {
    const pollSrc = fs.readFileSync(path.join(process.cwd(), "src/lib/class-poll.ts"), "utf8");
    const chalSrc = fs.readFileSync(path.join(process.cwd(), "src/components/book/class/use-class-challenge.ts"), "utf8");
    assert.ok(pollSrc.includes("document.hidden") && pollSrc.includes("visibilitychange"), "class-poll must pause on hidden tabs");
    assert.ok(pollSrc.includes("connStatus"), "class-poll must expose connStatus");
    assert.ok(chalSrc.includes("document.hidden") && chalSrc.includes("visibilitychange"), "use-class-challenge must pause on hidden tabs");
    assert.ok(!chalSrc.includes("games/shared"), "use-class-challenge must not couple to games/shared");
  });
});
