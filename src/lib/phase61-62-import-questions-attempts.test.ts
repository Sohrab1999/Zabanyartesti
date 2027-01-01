import { test } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { db } from "./db";
import {
  ATTEMPT_CATEGORIES,
  parseAttemptRows,
  parseReviewStateRows,
  parseWordNoteRows,
} from "../app/api/import/import-parsers";
import { GET as getQuestions, parseLessonParam } from "../app/api/questions/route";
import { POST as postAttempt, serializeAttemptDetail } from "../app/api/attempts/route";
import { buildTopMisses } from "../app/api/attempts/attempts-analytics";

test("Phase 61.1 & 61.2: import-parsers preserves all 37 categories, supports total<=500 & duration<=14400, filters total<=0, and normalizes book/cardKey/name", () => {
  const expectedNewCategories = [
    "vocab",
    "spelling-bee",
    "20-questions",
    "odd-one-out",
    "riddles",
    "proverbs",
    "connections",
    "falling",
    "srs",
    "reading",
    "speaking",
    "writing",
    "live-quiz",
  ];
  for (const cat of expectedNewCategories) {
    assert.ok(
      (ATTEMPT_CATEGORIES as readonly string[]).includes(cat),
      `Expected ATTEMPT_CATEGORIES to include '${cat}'`,
    );
  }

  const attempts = parseAttemptRows([
    {
      book: "  COLLOCATIONS ",
      category: "  SPELLING-BEE ",
      lesson: 12,
      total: 350,
      correct: 320,
      duration: 9600,
      name: "  علی    رضایی  ",
      createdAt: "2026-03-15T10:00:00.000Z",
    },
    {
      book: "vision-one",
      category: "connections",
      lesson: 1,
      total: 0,
      correct: 0,
      duration: 10,
    },
  ]);

  assert.equal(attempts.length, 1);
  assert.equal(attempts[0].book, "collocations");
  assert.equal(attempts[0].category, "spelling-bee");
  assert.equal(attempts[0].total, 350);
  assert.equal(attempts[0].correct, 320);
  assert.equal(attempts[0].duration, 9600);
  assert.equal(attempts[0].name, "علی رضایی");

  const states = parseReviewStateRows([
    {
      book: "  GRADE-11 ",
      cardKey: "  word:   environment  ",
      cardType: "word",
      chapter: 2,
      ease: 2.5,
      interval: 7,
      reps: 3,
      lapses: 0,
      streak: 3,
      dueAt: "2026-04-01T00:00:00.000Z",
      lastGrade: 2,
    },
    {
      book: "unknown-book",
      cardKey: "word:skip",
    },
  ]);
  assert.equal(states.length, 1);
  assert.equal(states[0].book, "grade-11");
  assert.equal(states[0].cardKey, "word: environment");

  const notes = parseWordNoteRows([
    { book: "  HILL-INTRO ", word: "  Beggar  ", note: "  گدا  " },
    { book: "hill-intro", word: "beggar", note: "تکراری" },
  ]);
  assert.equal(notes.length, 1);
  assert.equal(notes[0].book, "hill-intro");
  assert.equal(notes[0].word, "beggar");
  assert.equal(notes[0].note, "گدا");
});

test("Phase 62.1: GET /api/questions safely handles non-numeric lesson params and normalizes category/level", async () => {
  assert.equal(parseLessonParam(null), undefined);
  assert.equal(parseLessonParam("all"), undefined);
  assert.equal(parseLessonParam("invalid-lesson"), undefined);
  assert.equal(parseLessonParam("-5"), undefined);
  assert.equal(parseLessonParam("99"), undefined);
  assert.equal(parseLessonParam(" 2 "), 2);

  const ip = `10.62.1.${Math.floor(Math.random() * 200) + 1}`;
  const res = await getQuestions(
    new NextRequest(
      "http://localhost:3000/api/questions?book=vision-one&category=%20GRAMMAR%20&lesson=invalid&count=5",
      { headers: { "x-forwarded-for": ip } },
    ),
  );
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    questions: Array<{ id: string; category: string }>;
    pool: number;
  };
  assert.ok(json.questions.length > 0);
  assert.ok(json.questions.every((q) => q.category === "grammar"));
});

test("Phase 62.2: serializeAttemptDetail and POST /api/attempts prevent double JSON.stringify on string detail and enforce 64KB limit", async () => {
  const sampleItems = [{ id: "seed-vision-one-1", chosen: 1, answer: 0 }];
  const fromArray = serializeAttemptDetail(sampleItems);
  const fromString = serializeAttemptDetail(JSON.stringify(sampleItems));
  assert.equal(fromArray, JSON.stringify(sampleItems));
  assert.equal(fromString, JSON.stringify(sampleItems));
  assert.equal(serializeAttemptDetail("not-valid-json"), null);
  assert.equal(serializeAttemptDetail("x".repeat(70_000)), null);

  const ip = `10.62.2.${Math.floor(Math.random() * 200) + 1}`;
  let createdId = "";
  try {
    const res = await postAttempt(
      new NextRequest("http://localhost:3000/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          book: "vision-one",
          category: "vocab",
          lesson: 1,
          total: 5,
          correct: 4,
          duration: 30,
          name: "Phase62Tester",
          detail: JSON.stringify(sampleItems),
        }),
      }),
    );
    assert.equal(res.status, 200);
    const json = (await res.json()) as { ok: boolean; id: string };
    createdId = json.id;

    const saved = await db.attempt.findUnique({ where: { id: createdId } });
    assert.ok(saved?.detail);
    const misses = await buildTopMisses("vision-one", [{ detail: saved.detail }]);
    assert.equal(misses.length, 1);
    assert.equal(misses[0].id, "seed-vision-one-1");
  } finally {
    if (createdId) {
      await db.attempt.deleteMany({ where: { id: createdId } });
    }
  }
});
