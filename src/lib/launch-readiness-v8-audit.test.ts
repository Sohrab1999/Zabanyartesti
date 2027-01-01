import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import { buildTopMisses } from "../app/api/attempts/attempts-analytics";
import { GET as getAttempts, POST as postAttempts } from "../app/api/attempts/route";
import { POST as postClass } from "../app/api/class/route";
import { POST as postGameQuestions } from "../app/api/game-questions/route";
import { AI_FALLBACK_LABEL, isAiFallbackResponse } from "../components/book/ai/ai-pipeline";
import {
  AI_COUNT,
  aiQuestionsToCloze,
  BLANK,
  isAiQuestionShape,
  type ClozeSourceData,
} from "../components/book/games/cloze/engine";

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

test("Launch Readiness v8 (Phase 25): Cloze AI end-to-end pipeline with /api/game-questions and AI_FALLBACK_LABEL", async () => {
  const pool = [
    { word: "protect", meaning: "محافظت کردن" },
    { word: "destroy", meaning: "نابود کردن" },
    { word: "planet", meaning: "سیاره" },
    { word: "forest", meaning: "جنگل" },
    { word: "climate", meaning: "اقلیم" },
  ];

  const req = new NextRequest("http://localhost:3000/api/game-questions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "198.51.100.251",
    },
    body: JSON.stringify({ game: "cloze", pool, count: AI_COUNT }),
  });

  const res = await postGameQuestions(req);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { questions?: unknown[]; fallback?: boolean };
  assert.ok(Array.isArray(body.questions) && body.questions.length > 0);

  const valid = body.questions.filter(isAiQuestionShape);
  assert.equal(valid.length, body.questions.length);

  const clozeData: ClozeSourceData = {
    vocab: {
      lessons: [{ lesson: 1, label: "درس اول" }],
      all: pool.map((p) => ({ ...p, lesson: 1, lessonLabel: "درس اول" })),
      ofLesson: () => pool.map((p) => ({ ...p, lesson: 1, lessonLabel: "درس اول" })),
    },
  };
  const fallback = isAiFallbackResponse(res, body);
  const items = aiQuestionsToCloze(valid, clozeData, 1, 4, fallback);
  assert.ok(items.length > 0);
  for (const item of items) {
    assert.ok(item.sentence.includes(BLANK));
    assert.equal(item.source, "ai");
    assert.equal(Boolean(item.aiFallback), fallback);
  }
  assert.equal(AI_FALLBACK_LABEL, "موتور آموزشی محلی");
});

test("Launch Readiness v8 (Phase 26): buildTopMisses resolves static seed-* across self-study books and /api/attempts clamps & consolidates", async () => {
  const misses = await buildTopMisses("hill-adv", [
    { detail: JSON.stringify([{ id: "seed-hill-adv-1", chosen: 3, answer: 0 }]) },
    { detail: JSON.stringify([{ id: "seed-hill-adv-1", chosen: 2, answer: 0 }]) },
  ]);
  assert.equal(misses.length, 1);
  assert.equal(misses[0]!.id, "seed-hill-adv-1");
  assert.equal(misses[0]!.misses, 2);

  const postReq = new NextRequest("http://localhost:3000/api/attempts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.252" },
    body: JSON.stringify({
      book: "collocations",
      category: "cloze",
      lesson: 999,
      total: 10,
      correct: 99,
      duration: -50,
      name: "TestRunnerV8",
    }),
  });
  const postRes = await postAttempts(postReq);
  assert.equal(postRes.status, 200);
  const postJson = (await postRes.json()) as { ok?: boolean; id?: string };
  assert.equal(postJson.ok, true);

  const getReq = new NextRequest("http://localhost:3000/api/attempts?book=collocations", {
    headers: { "x-forwarded-for": "198.51.100.252" },
  });
  const getRes = await getAttempts(getReq);
  assert.equal(getRes.status, 200);
  const getJson = (await getRes.json()) as {
    recent?: { id: string; correct: number; total: number; lesson: number; duration: number }[];
  };
  const saved = getJson.recent?.find((r) => r.id === postJson.id);
  assert.ok(saved);
  assert.equal(saved.correct, 10); // Clamped to total (10)
  assert.equal(saved.lesson, 50); // Clamped to max lesson (50)
  assert.equal(saved.duration, 0); // Clamped to min duration (0)

  if (postJson.id) {
    await db.attempt.delete({ where: { id: postJson.id } });
  }
});

test("Launch Readiness v8 (Phase 27): POST /api/class normalizes book IDs via normalizeBookId", async () => {
  const routeCtx = { params: Promise.resolve({}) };
  const reqInvalidBook = new NextRequest("http://localhost:3000/api/class", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.253" },
    body: JSON.stringify({
      name: "کلاس آزمایشی نسخه ۸",
      teacherName: "استاد آزمون",
      book: "unknown-random-book-id",
    }),
  });
  const res1 = await postClass(reqInvalidBook, routeCtx);
  assert.equal(res1.status, 201);
  const json1 = (await res1.json()) as { code: string; book: string };
  assert.equal(json1.book, "vision-one");

  const reqValidBook = new NextRequest("http://localhost:3000/api/class", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.253" },
    body: JSON.stringify({
      name: "کلاس کالوکیشن نسخه ۸",
      teacherName: "استاد آزمون",
      book: "collocations",
    }),
  });
  const res2 = await postClass(reqValidBook, routeCtx);
  assert.equal(res2.status, 201);
  const json2 = (await res2.json()) as { code: string; book: string };
  assert.equal(json2.book, "collocations");

  await db.classroom.deleteMany({ where: { code: { in: [json1.code, json2.code] } } });
});

test("Launch Readiness v8 (Phase 28): 100% of code files in src/ obey raw split('\\n').length <= 200 and roadmap Phases 1-28 are complete", () => {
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
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "All roadmap checkboxes through Phase 28 must be checked [x]");
});
