import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import { POST as postClass } from "../app/api/class/route";
import { POST as postJoin } from "../app/api/class/join/route";
import { GET as getClassState } from "../app/api/class/[code]/route";
import { GET as getLive, POST as postLive, PUT as putLive } from "../app/api/class/[code]/live/route";
import { POST as postNotification, PUT as putNotification } from "../app/api/class/[code]/notifications/route";

test("Phase 29: Classroom Live Quiz works end-to-end on self-study books (collocations / hill-adv) via static seed-* fallback without leaking answer to students", async () => {
  const createCtx = { params: Promise.resolve({}) };
  const createRes = await postClass(
    new NextRequest("http://localhost:3000/api/class", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.160" },
      body: JSON.stringify({ name: "کلاس کالوکیشن فاز ۲۹", teacherName: "استاد کالوکیشن", book: "collocations" }),
    }),
    createCtx,
  );
  assert.equal(createRes.status, 201);
  const { code, teacherKey } = (await createRes.json()) as { code: string; teacherKey: string };

  const studentKey = "student-phase29-key-001";
  const joinRes = await postJoin(
    new NextRequest("http://localhost:3000/api/class/join", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.161" },
      body: JSON.stringify({ code, studentKey, displayName: "آرش فاز۲۹" }),
    }),
    createCtx,
  );
  assert.equal(joinRes.status, 200);

  const codeCtx = { params: Promise.resolve({ code }) };
  const startRes = await postLive(
    new NextRequest(`http://localhost:3000/api/class/${code}/live`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.160" },
      body: JSON.stringify({ teacherKey, count: 4 }),
    }),
    codeCtx,
  );
  assert.equal(startRes.status, 201);
  const { quizId, questionCount } = (await startRes.json()) as { quizId: string; questionCount: number };
  assert.equal(questionCount, 4);

  const teacherViewRes = await getLive(
    new NextRequest(
      `http://localhost:3000/api/class/${code}/live?role=teacher&key=${encodeURIComponent(teacherKey)}`,
      { headers: { "x-forwarded-for": "198.51.100.160" } },
    ),
    codeCtx,
  );
  assert.equal(teacherViewRes.status, 200);
  const teacherPayload = (await teacherViewRes.json()) as {
    question?: { text: string; options: string[]; answer: number } | null;
  };
  assert.ok(teacherPayload.question);
  assert.equal(typeof teacherPayload.question.answer, "number");

  const studentViewRes = await getLive(
    new NextRequest(
      `http://localhost:3000/api/class/${code}/live?role=student&key=${encodeURIComponent(studentKey)}`,
      { headers: { "x-forwarded-for": "198.51.100.161" } },
    ),
    codeCtx,
  );
  assert.equal(studentViewRes.status, 200);
  const studentPayload = (await studentViewRes.json()) as {
    question?: Record<string, unknown> | null;
  };
  assert.ok(studentPayload.question);
  assert.equal("answer" in studentPayload.question, false);

  const answerRes = await putLive(
    new NextRequest(`http://localhost:3000/api/class/${code}/live`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.161" },
      body: JSON.stringify({
        studentKey,
        displayName: "آرش فاز۲۹",
        quizId,
        index: 0,
        choice: teacherPayload.question.answer,
        ms: 1400,
      }),
    }),
    codeCtx,
  );
  assert.equal(answerRes.status, 200);
  const answerBody = (await answerRes.json()) as { correct: boolean; answeredCount: number };
  assert.equal(answerBody.correct, true);
  assert.equal(answerBody.answeredCount, 1);

  await db.classroom.delete({ where: { code } });
});

test("Phase 30: PUT /api/class/[code]/notifications rejects non-members (403) and isolates broadcast read state per student", async () => {
  const createCtx = { params: Promise.resolve({}) };
  const createRes = await postClass(
    new NextRequest("http://localhost:3000/api/class", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.162" },
      body: JSON.stringify({
        name: "کلاس اعلان فاز ۳۰",
        teacherName: "استاد اعلان",
        book: "grade-11",
      }),
    }),
    createCtx,
  );
  const { code, teacherKey } = (await createRes.json()) as { code: string; teacherKey: string };
  const codeCtx = { params: Promise.resolve({ code }) };

  const studentA = "student-phase30-alpha";
  const studentB = "student-phase30-beta";
  for (const [key, name] of [
    [studentA, "دانش‌آموز الف"],
    [studentB, "دانش‌آموز ب"],
  ] as const) {
    await postJoin(
      new NextRequest("http://localhost:3000/api/class/join", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.163" },
        body: JSON.stringify({ code, studentKey: key, displayName: name }),
      }),
      createCtx,
    );
  }

  await postNotification(
    new NextRequest(`http://localhost:3000/api/class/${code}/notifications`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.162" },
      body: JSON.stringify({ teacherKey, text: "اعلان عمومی مهم کلاس" }),
    }),
    codeCtx,
  );

  // Non-member attempt must be rejected with 403
  const strangerRes = await putNotification(
    new NextRequest(`http://localhost:3000/api/class/${code}/notifications`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.164" },
      body: JSON.stringify({ key: "stranger-unauthorized-key" }),
    }),
    codeCtx,
  );
  assert.equal(strangerRes.status, 403);

  // Student A marks notifications as read
  const readARes = await putNotification(
    new NextRequest(`http://localhost:3000/api/class/${code}/notifications`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.163" },
      body: JSON.stringify({ key: studentA }),
    }),
    codeCtx,
  );
  assert.equal(readARes.status, 200);
  const readABody = (await readARes.json()) as { ok: boolean; marked: number };
  assert.equal(readABody.ok, true);
  assert.equal(readABody.marked, 1);

  // Student A now has unreadCount === 0, while Student B STILL has unreadCount === 1
  const stateARes = await getClassState(
    new NextRequest(`http://localhost:3000/api/class/${code}?role=student&key=${studentA}`, {
      headers: { "x-forwarded-for": "198.51.100.163" },
    }),
    codeCtx,
  );
  const stateA = (await stateARes.json()) as { unreadCount: number; notifications: { read: boolean }[] };
  assert.equal(stateA.unreadCount, 0);
  assert.equal(stateA.notifications[0]?.read, true);

  const stateBRes = await getClassState(
    new NextRequest(`http://localhost:3000/api/class/${code}?role=student&key=${studentB}`, {
      headers: { "x-forwarded-for": "198.51.100.163" },
    }),
    codeCtx,
  );
  const stateB = (await stateBRes.json()) as { unreadCount: number; notifications: { read: boolean }[] };
  assert.equal(stateB.unreadCount, 1);
  assert.equal(stateB.notifications[0]?.read, false);

  await db.classroom.delete({ where: { code } });
});
