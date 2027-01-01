import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import { POST as postClassCreate } from "../app/api/class/route";
import { POST as postClassJoin } from "../app/api/class/join/route";
import { POST as postAssignment, PUT as putAssignment } from "../app/api/class/[code]/assignments/route";
import { buildMemberNameVariants, buildTeacherAnalytics } from "../app/api/class/_lib/teacher-analytics";
import { buildChallengeLeaderboard, isValidCategory } from "../app/api/class/_lib/challenge-service";

function jsonReq(url: string, method: string, ip: string, body: unknown): NextRequest {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

test("Phase 45-1 & 45-2: POST /api/class and POST /api/class/join normalize whitespace & update displayName on rejoin, and buildTeacherAnalytics resolves case variants in SQLite", async () => {
  assert.deepEqual(buildMemberNameVariants("  ali   ahmadi "), [
    "  ali   ahmadi ",
    "ali   ahmadi",
    "ali ahmadi",
    "ALI AHMADI",
    "Ali Ahmadi",
  ]);

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.45.1.1", {
      name: "  کلاس   دهم   الف  ",
      teacherName: "  استاد   رضایی  ",
      book: "vision-one",
    }),
    {},
  );
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()) as { code: string; teacherKey: string; name: string };
  assert.equal(created.name, "کلاس دهم الف");

  const studentKey = "student_key_v13_phase45";
  let attemptId1 = "";
  let attemptId2 = "";

  try {
    const join1 = await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.45.1.2", {
        code: created.code,
        studentKey,
        displayName: "  ali   old  ",
      }),
      {},
    );
    assert.equal(join1.status, 200);

    const join2 = await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.45.1.3", {
        code: created.code,
        studentKey,
        displayName: "  Ali   Ahmadi  ",
      }),
      {},
    );
    assert.equal(join2.status, 200);

    const classroom = await db.classroom.findUnique({ where: { code: created.code } });
    assert.ok(classroom);
    assert.equal(classroom.teacherName, "استاد رضایی");

    const memberRows = await db.classMember.findMany({ where: { classroomId: classroom.id } });
    assert.equal(memberRows.length, 1);
    assert.equal(memberRows[0]?.displayName, "Ali Ahmadi");

    const a1 = await db.attempt.create({
      data: { book: "vision-one", category: "vocabulary", lesson: 1, total: 10, correct: 8, duration: 20, name: "ali ahmadi" },
    });
    attemptId1 = a1.id;

    const a2 = await db.attempt.create({
      data: { book: "vision-one", category: "grammar", lesson: 1, total: 10, correct: 10, duration: 25, name: "ALI AHMADI" },
    });
    attemptId2 = a2.id;

    const analytics = await buildTeacherAnalytics({
      classroomId: classroom.id,
      book: "vision-one",
      memberRows,
      assignmentRows: [],
      weekAgo: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    });
    assert.equal(analytics.members.length, 1);
    assert.equal(analytics.members[0]?.attempts7d, 2);
    assert.equal(analytics.members[0]?.avgScore7d, 90);
    assert.equal(analytics.problem.weekSummary.activeMembers, 1);
  } finally {
    if (attemptId1) await db.attempt.delete({ where: { id: attemptId1 } }).catch(() => null);
    if (attemptId2) await db.attempt.delete({ where: { id: attemptId2 } }).catch(() => null);
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }
});

test("Phase 46-1: PUT /api/class/[code]/assignments upgrades student score monotonically and challenge-service normalizes uppercase categories", async () => {
  assert.equal(isValidCategory("  Flappy-Quiz "), true);
  assert.equal(isValidCategory("WORD-SEARCH"), true);

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.46.1.1", {
      name: "کلاس یازدهم",
      teacherName: "استاد کریمی",
      book: "vision-one",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };
  const studentKey = "student_key_v13_phase46";
  const ctx = { params: Promise.resolve({ code: created.code }) };

  try {
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.46.1.2", { code: created.code, studentKey, displayName: "Sara" }),
      {},
    );
    const assignRes = await postAssignment(
      jsonReq(`http://localhost:3000/api/class/${created.code}/assignments`, "POST", "10.46.1.3", {
        teacherKey: created.teacherKey,
        title: "آزمون درس ۱",
        kind: "quiz",
        lesson: 1,
        questionCount: 10,
      }),
      ctx,
    );
    assert.equal(assignRes.status, 201);
    const { assignment } = (await assignRes.json()) as { assignment: { id: string } };

    for (const [ip, score, expected] of [["10.46.1.4", 70, 70], ["10.46.1.5", 95, 95], ["10.46.1.6", 60, 95]] as const) {
      const res = await putAssignment(
        jsonReq(`http://localhost:3000/api/class/${created.code}/assignments`, "PUT", ip, { studentKey, assignmentId: assignment.id, score }),
        ctx,
      );
      assert.equal(((await res.json()) as { score: number }).score, expected);
    }

    const cls = await db.classroom.findUnique({ where: { code: created.code }, select: { id: true } });
    assert.ok(cls);
    const board = await buildChallengeLeaderboard({ classroomId: cls.id, book: "vision-one", category: "  Flappy-Quiz ", createdAt: new Date(Date.now() - 60_000), minScore: 50 });
    assert.ok(Array.isArray(board));
  } finally {
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }

  for (const rel of [
    "src/app/api/class/join/route.ts",
    "src/app/api/class/route.ts",
    "src/app/api/class/_lib/teacher-analytics.ts",
    "src/app/api/class/_lib/challenge-service.ts",
    "src/app/api/class/[code]/assignments/route.ts",
    "src/lib/phase45-46-class-analytics-and-assignments.test.ts",
  ]) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 raw lines, got ${lines}`);
  }
});
