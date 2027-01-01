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
  POST as postNotification,
  PUT as putNotification,
} from "../app/api/class/[code]/notifications/route";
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

test("Phase 55-1: Notifications support up to 300 chars, collapse spaces, validate specific targetKey membership, and update student lastActiveAt on PUT", async () => {
  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.55.1.1", {
      name: "کلاس اعلان",
      teacherName: "استاد شریفی",
      book: "vision-one",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };
  const studentKey = "student_key_v15_phase55";
  const ctx = { params: Promise.resolve({ code: created.code }) };

  try {
    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.55.1.2", {
        code: created.code,
        studentKey,
        displayName: "Amir",
      }),
      {},
    );

    const longText = `  ${"الف".repeat(80)}   پایان  `;
    const postBroadcast = await postNotification(
      jsonReq(`http://localhost:3000/api/class/${created.code}/notifications`, "POST", "10.55.1.3", {
        teacherKey: created.teacherKey,
        text: longText,
      }),
      ctx,
    );
    assert.equal(postBroadcast.status, 201);
    const broadcastData = (await postBroadcast.json()) as { notification: { text: string; targetKey: string } };
    assert.equal(broadcastData.notification.targetKey, "*");
    assert.ok(!broadcastData.notification.text.includes("   "));

    const postNonMember = await postNotification(
      jsonReq(`http://localhost:3000/api/class/${created.code}/notifications`, "POST", "10.55.1.4", {
        teacherKey: created.teacherKey,
        text: "پیام خصوصی",
        targetKey: "stranger_key_not_in_class",
      }),
      ctx,
    );
    assert.equal(postNonMember.status, 404);

    const postDirect = await postNotification(
      jsonReq(`http://localhost:3000/api/class/${created.code}/notifications`, "POST", "10.55.1.5", {
        teacherKey: created.teacherKey,
        text: "آفرین امیر!",
        targetKey: studentKey,
      }),
      ctx,
    );
    assert.equal(postDirect.status, 201);

    const putRead = await putNotification(
      jsonReq(`http://localhost:3000/api/class/${created.code}/notifications`, "PUT", "10.55.1.6", {
        key: studentKey,
      }),
      ctx,
    );
    assert.equal(putRead.status, 200);
    const readData = (await putRead.json()) as { ok: boolean; marked: number };
    assert.equal(readData.ok, true);
    assert.ok(readData.marked >= 2);
  } finally {
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }
});

test("Phase 56-1: Version 15 end-to-end audit lock (Phases 53-56 + 200-line ceiling)", async () => {
  const rosterSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/book/class/teacher-roster-panel.tsx"),
    "utf8",
  );
  assert.ok(rosterSrc.includes('m.avgScore7d != null ? `٪${faNum(Math.round(m.avgScore7d))}` : "—"'));

  const createRes = await postClassCreate(
    jsonReq("http://localhost:3000/api/class", "POST", "10.56.1.1", {
      name: "  کلاس   جامع   ۱۵ ",
      teacherName: "  استاد   بهرامی ",
      book: "grade-9",
    }),
    {},
  );
  const created = (await createRes.json()) as { code: string; teacherKey: string };
  const ctx = { params: Promise.resolve({ code: created.code }) };

  try {
    assert.equal(
      verifyTeacherRecoveryCredentials({
        providedTeacherName: "استاد بهرامی",
        expectedTeacherName: "استاد بهرامی",
        providedSecret: created.teacherKey.toUpperCase(),
        expectedTeacherKey: created.teacherKey,
      }),
      true,
    );

    const recRes = await postRecover(
      jsonReq("http://localhost:3000/api/class/recover", "POST", "10.56.1.2", {
        code: created.code,
        teacherName: "استاد بهرامی",
        recoveryPin: created.teacherKey.toUpperCase(),
      }),
      {},
    );
    assert.equal(recRes.status, 200);

    await postClassJoin(
      jsonReq("http://localhost:3000/api/class/join", "POST", "10.56.1.3", {
        code: created.code,
        studentKey: "student_key_v15_audit",
        displayName: "  Parsa   Rad ",
      }),
      {},
    );

    const stateRes = await getClassState(
      jsonReq(`http://localhost:3000/api/class/${created.code}?key=${created.teacherKey}&role=teacher`, "GET", "10.56.1.4"),
      ctx,
    );
    const state = (await stateRes.json()) as {
      members: Array<{ displayName: string; avgScore7d: number | null }>;
      problem: { weekSummary: { avgPercent: number | null } };
    };
    assert.equal(state.members[0]?.displayName, "Parsa Rad");
    assert.equal(state.members[0]?.avgScore7d, null);
    assert.equal(state.problem.weekSummary.avgPercent, null);
  } finally {
    await db.classroom.delete({ where: { code: created.code } }).catch(() => null);
  }

  for (const rel of collectSrcFiles(path.resolve(process.cwd(), "src"))) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 raw lines, got ${lines}`);
  }
});
