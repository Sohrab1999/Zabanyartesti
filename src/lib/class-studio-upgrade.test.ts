import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  deriveRosterInsights,
  filterRosterMembers,
  resolveAssignmentAction,
  TEACHER_ASSIGNMENT_PRESETS,
  TEACHER_NOTIFICATION_PRESETS,
} from "@/components/book/class/class-studio-helpers";
import type { ClassMember } from "@/lib/class-store";

const SAMPLE_MEMBERS: ClassMember[] = [
  {
    studentKey: "s1",
    displayName: "آرش پیشتاز",
    joinedAt: "2026-11-10T10:00:00Z",
    lastActiveAt: "2026-11-18T10:00:00Z",
    attempts7d: 4,
    avgScore7d: 92,
    assignmentsDone: 3,
  },
  {
    studentKey: "s2",
    displayName: "سارا کم‌کار",
    joinedAt: "2026-11-10T10:00:00Z",
    lastActiveAt: "2026-11-10T10:00:00Z",
    attempts7d: 0,
    avgScore7d: null,
    assignmentsDone: 0,
  },
  {
    studentKey: "s3",
    displayName: "نیما ضعیف",
    joinedAt: "2026-11-10T10:00:00Z",
    lastActiveAt: "2026-11-17T10:00:00Z",
    attempts7d: 2,
    avgScore7d: 45,
    assignmentsDone: 1,
  },
];

describe("Virtual Classroom, Assignments & Live Quiz Studio Upgrade (Phases 1 to 4)", () => {
  it("Phase 1: deriveRosterInsights and filterRosterMembers accurately segment class members", () => {
    const insights = deriveRosterInsights(SAMPLE_MEMBERS);
    assert.equal(insights.totalCount, 3);
    assert.equal(insights.activeCount, 2);
    assert.equal(insights.needsAttentionCount, 2);
    assert.equal(insights.topCount, 1);

    const needsAttention = filterRosterMembers(SAMPLE_MEMBERS, "needs-attention");
    assert.deepEqual(needsAttention.map((m) => m.studentKey), ["s2", "s3"]);

    const topMembers = filterRosterMembers(SAMPLE_MEMBERS, "top");
    assert.deepEqual(topMembers.map((m) => m.studentKey), ["s1"]);
  });

  it("Phase 1: resolveAssignmentAction maps review and quiz assignments to direct navigation targets", () => {
    const reviewTarget = resolveAssignmentAction({
      kind: "review",
      lesson: 3,
      questionCount: null,
    });
    assert.equal(reviewTarget.section, "review");
    assert.equal(reviewTarget.chapter, 3);
    assert.ok(reviewTarget.label.includes("مرور درس 3"));

    const quizTarget = resolveAssignmentAction({
      kind: "quiz",
      lesson: null,
      questionCount: 15,
    });
    assert.equal(quizTarget.section, "quiz");
    assert.equal(quizTarget.chapter, null);
    assert.equal(quizTarget.label, "شروع آزمون");

    assert.ok(TEACHER_ASSIGNMENT_PRESETS.length >= 4);
    assert.ok(TEACHER_NOTIFICATION_PRESETS.length >= 3);
  });

  it("Phase 2 & 3: Student and teacher components wire direct assignment actions, games CTA, roster filters, and presets", () => {
    const studentPanelsSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/class/student-panels.tsx"),
      "utf8",
    );
    assert.ok(studentPanelsSrc.includes("resolveAssignmentAction"));
    assert.ok(studentPanelsSrc.includes("openAssignmentTarget"));
    assert.ok(studentPanelsSrc.includes("a.myScore"));
    assert.ok(studentPanelsSrc.includes("activeCodeRef.current === reqCode"));

    const challengeSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/class/challenge.tsx"),
      "utf8",
    );
    assert.ok(challengeSrc.includes('requestView("games")'));
    assert.ok(challengeSrc.includes("ورود به آزمایشگاه بازی‌ها"));

    const rosterSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/class/teacher-roster-panel.tsx"),
      "utf8",
    );
    assert.ok(rosterSrc.includes("deriveRosterInsights"));
    assert.ok(rosterSrc.includes("filterRosterMembers"));
    assert.ok(rosterSrc.includes("نیازمند توجه"));

    const teacherAssignSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/class/teacher-assignments-panel.tsx"),
      "utf8",
    );
    assert.ok(teacherAssignSrc.includes("TEACHER_ASSIGNMENT_PRESETS"));
    assert.ok(teacherAssignSrc.includes("TEACHER_NOTIFICATION_PRESETS"));
    assert.ok(teacherAssignSrc.includes("a.avgScore"));
  });

  it("Phase 4: All virtual classroom studio files strictly obey the <= 200 line ceiling", () => {
    const files = [
      "src/components/book/class/class-studio-helpers.ts",
      "src/components/book/class/student-panels.tsx",
      "src/components/book/class/challenge.tsx",
      "src/components/book/class/teacher-roster-panel.tsx",
      "src/components/book/class/teacher-assignments-panel.tsx",
      "src/components/book/class-view.tsx",
    ];
    for (const rel of files) {
      const lines = fs
        .readFileSync(path.join(process.cwd(), rel), "utf8")
        .split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200)`);
    }
  });
});
