import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import { POST as postClassCreate } from "../app/api/class/route";
import { POST as postClassJoin } from "../app/api/class/join/route";
import { GET as getClassState } from "../app/api/class/[code]/route";
import { POST as postAssignment, PUT as putAssignment } from "../app/api/class/[code]/assignments/route";
import { GET as getChallenge, PUT as putChallenge } from "../app/api/class/[code]/challenge/route";
import { GET as getLive, POST as postLive, PUT as putLive } from "../app/api/class/[code]/live/route";
import { buildCategoryVariants, VALID_CHALLENGE_CATEGORIES } from "../app/api/class/_lib/challenge-service";

function jsonReq(url: string, method: string, ip: string, body?: unknown): NextRequest {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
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

test("Phase 51-1 & 51-2: buildClassState computes myScore & avgScore and student/teacher UI panels render assignment scores", async () => {
  const studentPanelsSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/class/student-panels.tsx"),
    "utf8",
  );
  const teacherPanelsSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/class/teacher-assignments-panel.tsx"),
    "utf8",
  );
  assert.ok(studentPanelsSrc.includes("a.myScore"));
  assert.ok(teacherPanelsSrc.includes("a.avgScore"));

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.51.1.1", {
      name: "کلاس نمره تکلیف",
      teacherName: "استاد نوری",
      book: "vision-one",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };
  const s1 = "student_key_v14_s1";
  const s2 = "student_key_v14_s2";
  const ctx = { params: Promise.resolve({ code: created.code }) };

  try {
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.51.1.2", { code: created.code, studentKey: s1, displayName: "Ali" }),
      {},
    );
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.51.1.3", { code: created.code, studentKey: s2, displayName: "Sara" }),
      {},
    );

    const assignRes = await postAssignment(
      jsonReq(`http://localhost:3000/api/class/${created.code}/assignments`, "POST", "10.51.1.4", {
        teacherKey: created.teacherKey,
        title: "آزمون واژگان",
        kind: "quiz",
        lesson: 1,
        questionCount: 10,
      }),
      ctx,
    );
    const { assignment } = (await assignRes.json()) as { assignment: { id: string } };

    await putAssignment(
      jsonReq(`http://localhost:3000/api/class/${created.code}/assignments`, "PUT", "10.51.1.5", {
        studentKey: s1,
        assignmentId: assignment.id,
        score: 80,
      }),
      ctx,
    );
    await putAssignment(
      jsonReq(`http://localhost:3000/api/class/${created.code}/assignments`, "PUT", "10.51.1.6", {
        studentKey: s2,
        assignmentId: assignment.id,
        score: 100,
      }),
      ctx,
    );

    const s1StateRes = await getClassState(
      jsonReq(`http://localhost:3000/api/class/${created.code}?key=${s1}&role=student`, "GET", "10.51.1.7"),
      ctx,
    );
    const s1State = (await s1StateRes.json()) as {
      assignments: Array<{ id: string; done: boolean; doneCount: number; myScore: number | null; avgScore: number | null }>;
    };
    assert.equal(s1State.assignments[0]?.done, true);
    assert.equal(s1State.assignments[0]?.doneCount, 2);
    assert.equal(s1State.assignments[0]?.myScore, 80);
    assert.equal(s1State.assignments[0]?.avgScore, 90);
  } finally {
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }
});

test("Phase 52-1: Version 14 end-to-end audit lock (Phases 49-52 + 200-line ceiling)", async () => {
  assert.equal(VALID_CHALLENGE_CATEGORIES.length, 22);
  assert.ok(buildCategoryVariants("  connections ").includes("CONNECTIONS"));

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.52.1.1", {
      name: "کلاس جامع ۱۴",
      teacherName: "استاد فرهادی",
      book: "grade-8",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };
  const studentKey = "student_key_v14_audit";
  const ctx = { params: Promise.resolve({ code: created.code }) };

  try {
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.52.1.2", {
        code: created.code,
        studentKey,
        displayName: "Nima",
      }),
      {},
    );

    const chPut = await putChallenge(
      jsonReq(`http://localhost:3000/api/class/${created.code}/challenge?key=${created.teacherKey}&role=teacher`, "PUT", "10.52.1.3", {
        category: "  Spelling-Bee ",
        minScore: 40,
      }),
      ctx,
    );
    assert.equal(chPut.status, 201);
    const chGet = await getChallenge(
      jsonReq(`http://localhost:3000/api/class/${created.code}/challenge?key=${studentKey}&role=student`, "GET", "10.52.1.4"),
      ctx,
    );
    const chData = (await chGet.json()) as { challenge: { category: string } };
    assert.equal(chData.challenge.category, "spelling-bee");

    const liveStart = await postLive(
      jsonReq(`http://localhost:3000/api/class/${created.code}/live`, "POST", "10.52.1.5", {
        teacherKey: created.teacherKey,
        count: 3,
      }),
      ctx,
    );
    const { quizId } = (await liveStart.json()) as { quizId: string };
    await putLive(
      jsonReq(`http://localhost:3000/api/class/${created.code}/live`, "PUT", "10.52.1.6", {
        studentKey,
        displayName: "  Nima   Afshar ",
        quizId,
        index: 0,
        choice: 1,
        ms: 800,
      }),
      ctx,
    );
    const liveGet = await getLive(
      jsonReq(`http://localhost:3000/api/class/${created.code}/live?key=${studentKey}&role=student`, "GET", "10.52.1.7"),
      ctx,
    );
    const liveData = (await liveGet.json()) as { question: { text: string } | null; me: { displayName: string } };
    assert.ok(liveData.question?.text);
    assert.equal(liveData.me.displayName, "Nima Afshar");
  } finally {
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }

  for (const rel of collectSrcFiles(path.resolve(process.cwd(), "src"))) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 raw lines, got ${lines}`);
  }
});
