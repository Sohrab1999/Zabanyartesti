import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { db } from "./db";
import {
  ATTEMPT_CATEGORIES,
  attemptSignature,
  dedupeAttemptRows,
  parseAttemptRows,
  parseReviewStateRows,
  parseWordNoteRows,
} from "../app/api/import/import-parsers";
import { GET as getQuestions, parseLessonParam } from "../app/api/questions/route";
import { POST as postAttempt, serializeAttemptDetail } from "../app/api/attempts/route";
import { normalizeProfileAvatar, normalizeProfileGrade } from "../app/api/profile/route";
import { POST as postRegister } from "../app/api/auth/register/route";

test("Launch Readiness v17 (Phase 61): import-parsers preserves all 37 categories, keeps 500/14400 caps idempotent in dedupeAttemptRows, and normalizes book/cardKey", () => {
  assert.equal(ATTEMPT_CATEGORIES.length, 37);

  const createdAt = "2026-04-10T12:00:00.000Z";
  const parsed = parseAttemptRows([
    {
      book: "  HILL-ADV  ",
      category: "  CONNECTIONS ",
      lesson: 15,
      total: 420,
      correct: 390,
      duration: 11200,
      name: "  سارا   محمدی  ",
      createdAt,
    },
    {
      book: "vision-one",
      category: "odd-one-out",
      lesson: 1,
      total: -5,
      correct: 0,
      duration: 10,
      createdAt,
    },
  ]);

  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].book, "hill-adv");
  assert.equal(parsed[0].category, "connections");
  assert.equal(parsed[0].total, 420);
  assert.equal(parsed[0].duration, 11200);
  assert.equal(parsed[0].name, "سارا محمدی");

  const existingSig = attemptSignature({
    book: "hill-adv",
    category: "connections",
    lesson: 15,
    total: 420,
    correct: 390,
    duration: 11200,
    createdAt: new Date(createdAt),
  });
  assert.equal(dedupeAttemptRows(parsed, [existingSig]).length, 0);

  const states = parseReviewStateRows([
    { book: "  COLLOCATIONS ", cardKey: "  word:   heavy   rain  ", reps: 4 },
  ]);
  assert.equal(states.length, 1);
  assert.equal(states[0].book, "collocations");
  assert.equal(states[0].cardKey, "word: heavy rain");

  const notes = parseWordNoteRows([
    { book: "  GRADE-12 ", word: "  Renewable   Energy ", note: " انرژی تجدیدپذیر " },
  ]);
  assert.equal(notes.length, 1);
  assert.equal(notes[0].book, "grade-12");
  assert.equal(notes[0].word, "renewable energy");
});

test("Launch Readiness v17 (Phase 62): GET /api/questions handles invalid lesson and vocab alias safely and POST /api/attempts avoids double JSON.stringify", async () => {
  assert.equal(parseLessonParam("nan-value"), undefined);
  assert.equal(parseLessonParam(" 3 "), 3);

  const ip1 = `10.170.1.${Math.floor(Math.random() * 200) + 1}`;
  const qRes = await getQuestions(
    new NextRequest(
      "http://localhost:3000/api/questions?book=vision-one&category=%20VOCAB%20&lesson=nan-value&count=4",
      { headers: { "x-forwarded-for": ip1 } },
    ),
  );
  assert.equal(qRes.status, 200);
  const qJson = (await qRes.json()) as { questions: Array<{ category: string }> };
  assert.ok(qJson.questions.length > 0);
  assert.ok(qJson.questions.every((q) => q.category === "vocabulary"));

  const detailArr = [{ id: "seed-vision-one-1", chosen: 2, answer: 0 }];
  assert.equal(serializeAttemptDetail(detailArr), JSON.stringify(detailArr));
  assert.equal(serializeAttemptDetail(JSON.stringify(detailArr)), JSON.stringify(detailArr));

  const ip2 = `10.170.2.${Math.floor(Math.random() * 200) + 1}`;
  let attemptId = "";
  try {
    const aRes = await postAttempt(
      new NextRequest("http://localhost:3000/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip2 },
        body: JSON.stringify({
          book: "  VISION-ONE ",
          category: "  ODD-ONE-OUT ",
          lesson: 1,
          total: 10,
          correct: 9,
          duration: 45,
          name: "  امیر   حسین ",
          detail: JSON.stringify(detailArr),
        }),
      }),
    );
    assert.equal(aRes.status, 200);
    const aJson = (await aRes.json()) as { id: string };
    attemptId = aJson.id;
    const saved = await db.attempt.findUnique({ where: { id: attemptId } });
    assert.equal(saved?.book, "vision-one");
    assert.equal(saved?.category, "odd-one-out");
    assert.equal(saved?.name, "امیر حسین");
    assert.equal(saved?.detail, JSON.stringify(detailArr));
  } finally {
    if (attemptId) await db.attempt.deleteMany({ where: { id: attemptId } });
  }
});

test("Launch Readiness v17 (Phase 63): normalizeProfileGrade/Avatar trims whitespace and POST /api/auth/register handles trimmed grade/avatar and invalid JSON", async () => {
  assert.equal(normalizeProfileGrade("  دهم  "), "دهم");
  assert.equal(normalizeProfileGrade("نامعتبر"), null);
  assert.equal(normalizeProfileAvatar("  🦁  "), "🦁");
  assert.equal(normalizeProfileAvatar("invalid"), null);

  const ip = `10.170.3.${Math.floor(Math.random() * 200) + 1}`;
  const badJsonRes = await postRegister(
    new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: "{bad-json",
    }),
  );
  assert.equal(badJsonRes.status, 400);

  const username = `v17u_${Date.now().toString(36).slice(-6)}`;
  let userId = "";
  try {
    const regRes = await postRegister(
      new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({ username, pin: " 1234 ", grade: "  یازدهم  ", avatar: "  🦉  " }),
      }),
    );
    assert.equal(regRes.status, 200);
    userId = ((await regRes.json()) as { id: string }).id;
    const user = await db.user.findUnique({ where: { id: userId } });
    assert.equal(user?.grade, "یازدهم");
    assert.equal(user?.avatar, "🦉");
  } finally {
    if (userId) await db.user.deleteMany({ where: { id: userId } });
  }
});

test("Launch Readiness v17 (Phase 64 Architecture Lock): no source file in src/ (excluding data/ and ui/) exceeds 200 raw lines", () => {
  const root = path.resolve(process.cwd(), "src");
  const violations: string[] = [];

  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(root, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) {
          continue;
        }
        walk(full);
      } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
        const lines = fs.readFileSync(full, "utf8").split("\n").length;
        if (lines > 200) violations.push(`src/${rel} (${lines} lines)`);
      }
    }
  }

  walk(root);
  assert.deepEqual(violations, [], `Files exceeding 200 raw lines: ${violations.join(", ")}`);
});
