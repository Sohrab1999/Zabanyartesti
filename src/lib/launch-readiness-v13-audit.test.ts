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
import { CATEGORY_FA, computeByCategory, formatCategoryFa } from "./stats-helpers";

function jsonReq(url: string, method: string, ip: string, body: unknown): NextRequest {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

function collectSrcFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const rel = path.relative(process.cwd(), full).replace(/\\/g, "/");
    if (rel.startsWith("src/data/") || rel.startsWith("src/components/ui/")) continue;
    if (e.isDirectory()) out.push(...collectSrcFiles(full));
    else if (/\.(ts|tsx)$/.test(e.name)) out.push(rel);
  }
  return out;
}

test("Phase 47-1: formatCategoryFa normalizes case/whitespace and is used in computeByCategory & achievements-history-section", () => {
  assert.equal(formatCategoryFa("  Flappy-Quiz "), "پرواز دانش");
  assert.equal(formatCategoryFa("GRAMMAR"), "گرامر");
  assert.equal(formatCategoryFa("sentence"), "جمله‌سازی");
  assert.equal(formatCategoryFa("   "), CATEGORY_FA.all);
  assert.equal(formatCategoryFa("custom-mode"), "custom-mode");

  const byCat = computeByCategory([
    { id: "1", accuracy: 80, category: "  Speed-Quiz ", createdAt: "2026-01-01", idx: 1 },
    { id: "2", accuracy: 100, category: "speed-quiz", createdAt: "2026-01-02", idx: 2 },
  ]);
  assert.deepEqual(byCat, [{ category: "تست برقی", accuracy: 90 }]);

  const historySrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/stats/achievements-history-section.tsx"),
    "utf8",
  );
  assert.ok(historySrc.includes("formatCategoryFa(m.category)"));
  assert.ok(historySrc.includes("formatCategoryFa(a.category)"));
});

test("Phase 48-1: Version 13 end-to-end audit lock (Phases 45-48 + 200-line ceiling)", async () => {
  assert.ok(buildMemberNameVariants("  sara   moradi ").includes("Sara Moradi"));
  assert.equal(isValidCategory("  ODD-ONE-OUT "), true);

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.48.1.1", {
      name: "  کلاس   کنکور  ",
      teacherName: "  دکتر   علوی  ",
      book: "vision-one",
    }),
    {},
  );
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()) as { code: string; teacherKey: string; name: string };
  assert.equal(created.name, "کلاس کنکور");

  const studentKey = "student_key_v13_audit";
  const ctx = { params: Promise.resolve({ code: created.code }) };
  let attemptId = "";

  try {
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.48.1.2", {
        code: created.code,
        studentKey,
        displayName: "sara old",
      }),
      {},
    );
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.48.1.3", {
        code: created.code,
        studentKey,
        displayName: "  Sara   Moradi ",
      }),
      {},
    );

    const classroom = await db.classroom.findUnique({ where: { code: created.code } });
    assert.ok(classroom);
    const memberRows = await db.classMember.findMany({ where: { classroomId: classroom.id } });
    assert.equal(memberRows[0]?.displayName, "Sara Moradi");

    const att = await db.attempt.create({
      data: { book: "vision-one", category: "vocabulary", lesson: 1, total: 10, correct: 9, duration: 15, name: "SARA MORADI" },
    });
    attemptId = att.id;

    const analytics = await buildTeacherAnalytics({
      classroomId: classroom.id,
      book: "vision-one",
      memberRows,
      assignmentRows: [],
      weekAgo: new Date(Date.now() - 86_400_000),
    });
    assert.equal(analytics.members[0]?.attempts7d, 1);
    assert.equal(analytics.members[0]?.avgScore7d, 90);

    const assignRes = await postAssignment(
      jsonReq(`http://localhost:3000/api/class/${created.code}/assignments`, "POST", "10.48.1.4", {
        teacherKey: created.teacherKey,
        title: "تکلیف جامع",
        kind: "quiz",
        lesson: 1,
        questionCount: 10,
      }),
      ctx,
    );
    const { assignment } = (await assignRes.json()) as { assignment: { id: string } };

    await putAssignment(
      jsonReq(`http://localhost:3000/api/class/${created.code}/assignments`, "PUT", "10.48.1.5", {
        studentKey,
        assignmentId: assignment.id,
        score: 88,
      }),
      ctx,
    );
    const retryRes = await putAssignment(
      jsonReq(`http://localhost:3000/api/class/${created.code}/assignments`, "PUT", "10.48.1.6", {
        studentKey,
        assignmentId: assignment.id,
        score: 50,
      }),
      ctx,
    );
    assert.equal(((await retryRes.json()) as { score: number }).score, 88);

    const board = await buildChallengeLeaderboard({
      classroomId: classroom.id,
      book: "vision-one",
      category: "  Vocabulary ",
      createdAt: new Date(Date.now() - 60_000),
      minScore: 1,
    });
    assert.ok(board.some((r) => r.bestScore >= 115));
  } finally {
    if (attemptId) await db.attempt.delete({ where: { id: attemptId } }).catch(() => null);
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }

  for (const rel of collectSrcFiles(path.resolve(process.cwd(), "src"))) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 raw lines, got ${lines}`);
  }
});
