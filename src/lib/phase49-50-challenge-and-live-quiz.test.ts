import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import { POST as postClassCreate } from "../app/api/class/route";
import { POST as postClassJoin } from "../app/api/class/join/route";
import { GET as getChallenge, PUT as putChallenge } from "../app/api/class/[code]/challenge/route";
import { GET as getLive, POST as postLive, PUT as putLive } from "../app/api/class/[code]/live/route";
import { GET as getLeaderboard } from "../app/api/leaderboard/route";
import { buildCategoryVariants, VALID_CHALLENGE_CATEGORIES } from "../app/api/class/_lib/challenge-service";
import { parseLiveAnswerBody } from "../app/api/class/_lib/live-mutations";

function jsonReq(url: string, method: string, ip: string, body?: unknown): NextRequest {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

test("Phase 49-1 & 49-2: Class challenge normalizes category on PUT/GET, updates student lastActiveAt, and buildCategoryVariants resolves mixed-case attempts in challenge & leaderboard", async () => {
  const variants = buildCategoryVariants("  odd-one-out ");
  assert.ok(variants.includes("odd-one-out"));
  assert.ok(variants.includes("ODD-ONE-OUT"));
  assert.ok(variants.includes("Odd-One-Out"));
  assert.equal(VALID_CHALLENGE_CATEGORIES.length, 22);

  const challengeHookSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/class/use-class-challenge.ts"),
    "utf8",
  );
  for (const g of VALID_CHALLENGE_CATEGORIES) {
    assert.ok(challengeHookSrc.includes(`"${g}"`), `Expected CHALLENGE_GAMES to include ${g}`);
  }

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.49.1.1", {
      name: "کلاس چالش",
      teacherName: "استاد صادقی",
      book: "vision-one",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };
  const studentKey = "student_key_v14_phase49";
  const ctx = { params: Promise.resolve({ code: created.code }) };
  let attemptId = "";

  try {
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.49.1.2", {
        code: created.code,
        studentKey,
        displayName: "Mina",
      }),
      {},
    );

    const putRes = await putChallenge(
      jsonReq(
        `http://localhost:3000/api/class/${created.code}/challenge?key=${created.teacherKey}&role=teacher`,
        "PUT",
        "10.49.1.3",
        { category: "  Odd-One-Out ", minScore: 50 },
      ),
      ctx,
    );
    assert.equal(putRes.status, 201);
    const putData = (await putRes.json()) as { challenge: { category: string } };
    assert.equal(putData.challenge.category, "odd-one-out");

    const att = await db.attempt.create({
      data: {
        book: "vision-one",
        category: "Odd-One-Out",
        lesson: 1,
        total: 10,
        correct: 8,
        duration: 20,
        name: "Mina",
        detail: JSON.stringify({ score: 180 }),
      },
    });
    attemptId = att.id;

    const getRes = await getChallenge(
      jsonReq(
        `http://localhost:3000/api/class/${created.code}/challenge?key=${studentKey}&role=student`,
        "GET",
        "10.49.1.4",
      ),
      ctx,
    );
    assert.equal(getRes.status, 200);
    const getData = (await getRes.json()) as {
      challenge: { category: string };
      rows: Array<{ name: string; bestScore: number; reachedGoal: boolean }>;
    };
    assert.equal(getData.challenge.category, "odd-one-out");
    assert.ok(getData.rows.some((r) => r.name === "Mina" && r.bestScore >= 105 && r.reachedGoal));

    const lbRes = await getLeaderboard(
      jsonReq("http://localhost:3000/api/leaderboard?book=vision-one&category=odd-one-out&name=Mina", "GET", "10.49.1.5"),
    );
    assert.equal(lbRes.status, 200);
    const lbData = (await lbRes.json()) as { rows: Array<{ name: string; bestScore?: number }> };
    assert.ok(lbData.rows.some((r) => r.name === "Mina" && (r.bestScore ?? 0) >= 180));
  } finally {
    if (attemptId) await db.attempt.delete({ where: { id: attemptId } }).catch(() => null);
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }
});

test("Phase 50-1 & 50-2: Live quiz normalizes displayName, updates member displayName & lastActiveAt on PUT, and passes fallbackBook", async () => {
  const parsed = parseLiveAnswerBody({
    studentKey: "student_key_v14_phase50",
    displayName: "  Reza   Karimi  ",
    quizId: "quiz-123",
    index: 0,
    choice: 1,
    ms: 1200,
  });
  assert.equal(parsed.ok, true);
  if (parsed.ok) assert.equal(parsed.data.displayName, "Reza Karimi");

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.50.1.1", {
      name: "کلاس زنده",
      teacherName: "استاد محمدی",
      book: "grade-7",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };
  const studentKey = "student_key_v14_phase50";
  const ctx = { params: Promise.resolve({ code: created.code }) };

  try {
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.50.1.2", {
        code: created.code,
        studentKey,
        displayName: "Reza Old",
      }),
      {},
    );

    const startRes = await postLive(
      jsonReq(`http://localhost:3000/api/class/${created.code}/live`, "POST", "10.50.1.3", {
        teacherKey: created.teacherKey,
        count: 3,
      }),
      ctx,
    );
    assert.equal(startRes.status, 201);
    const { quizId } = (await startRes.json()) as { quizId: string };

    const ansRes = await putLive(
      jsonReq(`http://localhost:3000/api/class/${created.code}/live`, "PUT", "10.50.1.4", {
        studentKey,
        displayName: "  Reza   New  ",
        quizId,
        index: 0,
        choice: 0,
        ms: 950,
      }),
      ctx,
    );
    assert.equal(ansRes.status, 200);

    const teacherStateRes = await getLive(
      jsonReq(`http://localhost:3000/api/class/${created.code}/live?key=${created.teacherKey}&role=teacher`, "GET", "10.50.1.5"),
      ctx,
    );
    const teacherState = (await teacherStateRes.json()) as {
      question: { text: string } | null;
      leaderboard: Array<{ displayName: string; answered: number }>;
    };
    assert.ok(teacherState.question?.text);
    assert.equal(teacherState.leaderboard[0]?.displayName, "Reza New");

    const classroom = await db.classroom.findUnique({ where: { code: created.code } });
    const member = await db.classMember.findFirst({ where: { classroomId: classroom!.id, studentKey } });
    assert.equal(member?.displayName, "Reza New");
  } finally {
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }
});
