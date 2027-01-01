import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { db } from "./db";
import {
  MAX_ASSIGNMENT_LESSON,
  parseCreateAssignmentBody,
} from "../app/api/class/_lib/assignments-service";
import {
  buildChallengeLeaderboard,
  isValidCategory,
  normalizeChallengeNameKey,
  VALID_CHALLENGE_CATEGORIES,
} from "../app/api/class/_lib/challenge-service";
import { MAX_CLASS_ASSIGNMENTS, MAX_CLASS_MEMBERS } from "../app/api/class/_lib/state";
import {
  buildTeacherAnalytics,
  normalizeMemberNameKey,
} from "../app/api/class/_lib/teacher-analytics";
import { CHALLENGE_GAMES } from "../components/book/class/use-class-challenge";

function collectCodeFiles(dirRel: string, excludePrefixes: string[] = []): string[] {
  const root = path.resolve(process.cwd(), dirRel);
  const results: string[] = [];
  function walk(curr: string) {
    for (const entry of fs.readdirSync(curr, { withFileTypes: true })) {
      const full = path.join(curr, entry.name);
      const rel = path.relative(process.cwd(), full).replace(/\\/g, "/");
      if (excludePrefixes.some((p) => rel === p || rel.startsWith(`${p}/`))) continue;
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx)$/.test(entry.name)) {
        results.push(rel);
      }
    }
  }
  walk(root);
  return results;
}

test("Launch Readiness v9 (Phase 31.1): buildTeacherAnalytics trims member names, aggregates duplicate/whitespace attempt groups, and state bounds take limits", async () => {
  assert.equal(MAX_CLASS_MEMBERS, 200);
  assert.equal(MAX_CLASS_ASSIGNMENTS, 100);
  assert.equal(normalizeMemberNameKey("  Arash   Karimi "), "arash karimi");

  const now = new Date();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const book = "collocations";

  const a1 = await db.attempt.create({
    data: { book, category: "quiz", lesson: 1, total: 10, correct: 8, duration: 30, name: "سارا v9" },
  });
  const a2 = await db.attempt.create({
    data: { book, category: "quiz", lesson: 2, total: 10, correct: 6, duration: 40, name: "  سارا v9  " },
  });

  try {
    const analytics = await buildTeacherAnalytics({
      classroomId: "non-existent-class-v9",
      book,
      memberRows: [
        {
          studentKey: "stu-sara-v9",
          displayName: "  سارا v9  ",
          joinedAt: now,
          lastActiveAt: now,
        },
      ],
      assignmentRows: [{ dones: [{ studentKey: "stu-sara-v9" }] }],
      weekAgo,
    });

    assert.equal(analytics.members.length, 1);
    const sara = analytics.members[0]!;
    assert.equal(sara.displayName, "سارا v9");
    assert.equal(sara.attempts7d, 2);
    assert.equal(sara.avgScore7d, 70); // (8 + 6) / 20 = 70%
    assert.equal(sara.assignmentsDone, 1);
    assert.equal(analytics.problem.weekSummary.attempts, 2);
    assert.equal(analytics.problem.weekSummary.avgPercent, 70);
    assert.equal(analytics.problem.weekSummary.activeMembers, 1);
  } finally {
    await db.attempt.deleteMany({ where: { id: { in: [a1.id, a2.id] } } });
  }
});

test("Launch Readiness v9 (Phase 31.2): assignments support lessons 0..50 across all 11 books and challenge-service validates catalog & merges case-insensitive names", async () => {
  assert.equal(MAX_ASSIGNMENT_LESSON, 50);

  const validLesson50 = parseCreateAssignmentBody({
    teacherKey: "teacher-valid-key-12345",
    title: "مرور کالوکیشن درس ۴۸",
    kind: "review",
    lesson: 48,
  });
  assert.equal(validLesson50.ok, true);
  if (validLesson50.ok) assert.equal(validLesson50.data.lesson, 48);

  const invalidLesson51 = parseCreateAssignmentBody({
    teacherKey: "teacher-valid-key-12345",
    title: "مرور درس خارج از محدوده",
    kind: "review",
    lesson: 51,
  });
  assert.equal(invalidLesson51.ok, false);

  // Every game in UI CHALLENGE_GAMES must be valid in backend isValidCategory
  assert.equal(VALID_CHALLENGE_CATEGORIES.length, CHALLENGE_GAMES.length);
  for (const g of CHALLENGE_GAMES) {
    assert.equal(isValidCategory(g.key), true, `Expected ${g.key} to be valid challenge category`);
  }
  assert.equal(isValidCategory("arbitrary-invalid-category"), false);
  assert.equal(isValidCategory(""), false);
  assert.equal(normalizeChallengeNameKey("  Ali   Reza "), "ali reza");

  const start = new Date(Date.now() - 60_000);
  const cls = await db.classroom.create({
    data: { code: `V9-${Date.now().toString(36)}`, name: "V9", teacherName: "T", teacherKey: "k-v9-audit", book: "vision-one" },
  });
  await db.classMember.create({ data: { classroomId: cls.id, studentKey: "s-v9-1", displayName: "NimaV9" } });
  await db.classMember.create({ data: { classroomId: cls.id, studentKey: "s-v9-2", displayName: "  nimav9 " } });
  const c1 = await db.attempt.create({
    data: { book: "vision-one", category: "speed-quiz", lesson: 1, total: 10, correct: 7, duration: 25, name: "NimaV9" },
  });
  const c2 = await db.attempt.create({
    data: { book: "vision-one", category: "speed-quiz", lesson: 1, total: 10, correct: 9, duration: 25, name: "  nimav9 " },
  });

  try {
    const rows = await buildChallengeLeaderboard({
      classroomId: cls.id,
      book: "vision-one",
      category: "speed-quiz",
      createdAt: start,
      minScore: 100,
    });
    const nima = rows.find((r) => normalizeChallengeNameKey(r.name) === "nimav9");
    assert.ok(nima, "Case-insensitive / whitespace-trimmed player attempts must merge");
    assert.equal(nima.plays, 2);
    assert.equal(nima.bestScore, 9 * 10 + 25); // 115
    assert.equal(nima.reachedGoal, true);
  } finally {
    await db.attempt.deleteMany({ where: { id: { in: [c1.id, c2.id] } } });
    await db.classroom.delete({ where: { id: cls.id } }).catch(() => null);
  }
});

test("Launch Readiness v9 (Phase 32): 100% of code files in src/ obey raw split('\\n').length <= 200 and roadmap Phases 1-32 are complete", () => {
  const files = collectCodeFiles("src", ["src/data", "src/components/ui"]);
  assert.ok(files.length >= 215);
  const violations: string[] = [];
  for (const rel of files) {
    const rawLines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    if (rawLines > 200) violations.push(`${rel} (${rawLines} lines)`);
  }
  assert.deepEqual(violations, []);

  const roadmapPath = path.join(
    process.cwd(),
    "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md",
  );
  const roadmapMd = fs.readFileSync(roadmapPath, "utf8");
  const completedSection = roadmapMd.split("### فازهای جدید پیشِ رو")[0] ?? roadmapMd;
  assert.equal(
    /^\s*-\s*\[ \]/m.test(completedSection),
    false,
    "All roadmap checkboxes through Phase 32 must be checked [x]",
  );
});
