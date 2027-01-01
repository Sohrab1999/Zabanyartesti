import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import { POST as postClassCreate } from "../app/api/class/route";
import { POST as postClassJoin } from "../app/api/class/join/route";
import { GET as getClassState } from "../app/api/class/[code]/route";
import {
  POST as postRecover,
  verifyTeacherRecoveryCredentials,
} from "../app/api/class/recover/route";

function jsonReq(url: string, method: string, ip: string, body?: unknown): NextRequest {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

test("Phase 53-1 & 53-2: New class members without attempts return null avgScore7d/avgPercent and teacher-roster-panel renders dash instead of 0%", async () => {
  const rosterSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/class/teacher-roster-panel.tsx"),
    "utf8",
  );
  const pollSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/lib/class-poll.ts"),
    "utf8",
  );
  assert.ok(rosterSrc.includes('m.avgScore7d != null ? `٪${faNum(Math.round(m.avgScore7d))}` : "—"'));
  assert.ok(rosterSrc.includes('ws.avgPercent != null ? `٪${faNum(Math.round(ws.avgPercent))}` : "—"'));
  assert.ok(pollSrc.includes("avgScore7d: number | null;"));
  assert.ok(pollSrc.includes("avgPercent: number | null;"));

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.53.1.1", {
      name: "کلاس بدون آزمون",
      teacherName: "استاد حیدری",
      book: "vision-one",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };
  const ctx = { params: Promise.resolve({ code: created.code }) };

  try {
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.53.1.2", {
        code: created.code,
        studentKey: "student_key_v15_phase53",
        displayName: "NewStudent",
      }),
      {},
    );

    const stateRes = await getClassState(
      jsonReq(`http://localhost:3000/api/class/${created.code}?key=${created.teacherKey}&role=teacher`, "GET", "10.53.1.3"),
      ctx,
    );
    const state = (await stateRes.json()) as {
      members: Array<{ displayName: string; attempts7d: number; avgScore7d: number | null }>;
      problem: { weekSummary: { attempts: number; avgPercent: number | null } };
    };
    assert.equal(state.members[0]?.attempts7d, 0);
    assert.equal(state.members[0]?.avgScore7d, null);
    assert.equal(state.problem.weekSummary.attempts, 0);
    assert.equal(state.problem.weekSummary.avgPercent, null);
  } finally {
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }
});

test("Phase 54-1 & 54-2: POST /api/class/recover accepts uppercase full teacherKey from TeacherRecoverForm and role forms collapse whitespace", async () => {
  const fullUuid = "e3f1a2b4-5c6d-4e7f-8a9b-0c1d2e3f4a5b";
  assert.equal(
    verifyTeacherRecoveryCredentials({
      providedTeacherName: "  خانم   احمدی  ",
      expectedTeacherName: "خانم احمدی",
      providedSecret: fullUuid.toUpperCase(),
      expectedTeacherKey: fullUuid,
    }),
    true,
  );

  const formsSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/class/class-role-forms.tsx"),
    "utf8",
  );
  assert.ok(formsSrc.includes('displayName.trim().replace(/\\s+/g, " ")'));

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.54.1.1", {
      name: "کلاس بازیابی کلید",
      teacherName: "خانم احمدی",
      book: "vision-one",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };

  try {
    const recRes = await postRecover(
      jsonReq("http://localhost:3000/api/class/recover", "POST", "10.54.1.2", {
        code: created.code,
        teacherName: "  خانم   احمدی ",
        recoveryPin: created.teacherKey.toUpperCase(),
      }),
      {},
    );
    assert.equal(recRes.status, 200);
    const recData = (await recRes.json()) as { ok: boolean; teacherKey: string };
    assert.equal(recData.ok, true);
    assert.equal(recData.teacherKey, created.teacherKey);
  } finally {
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }
});
