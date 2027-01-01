import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";

import { BOOK_IDS, isValidBookId } from "../app/api/_lib/book";
import { POST as postExplain } from "../app/api/explain/route";
import { POST as postGameHint } from "../app/api/game-hint/route";
import { POST as postGameQuestions } from "../app/api/game-questions/route";
import { GET as getHealth } from "../app/api/health/route";
import {
  ATTEMPT_CATEGORIES,
  parseAttemptRows,
  parseReviewStateRows,
  parseWordNoteRows,
} from "../app/api/import/import-parsers";
import { POST as postSentenceCheck } from "../app/api/sentence-check/route";
import { POST as postSimilarQuestion } from "../app/api/similar-question/route";
import {
  AI_FALLBACK_LABEL,
  isAiFallbackResponse,
} from "../components/book/ai/ai-pipeline";
import { GRADES } from "../components/book/profile/avatar-picker";

function collectCodeFiles(dirRel: string, excludePrefixes: string[] = []): string[] {
  const root = path.resolve(process.cwd(), dirRel);
  if (!fs.existsSync(root)) return [];
  const results: string[] = [];
  function walk(curr: string) {
    for (const entry of fs.readdirSync(curr, { withFileTypes: true })) {
      const full = path.join(curr, entry.name);
      const rel = path.relative(process.cwd(), full).replace(/\\/g, "/");
      if (excludePrefixes.some((prefix) => rel === prefix || rel.startsWith(`${prefix}/`))) {
        continue;
      }
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
        results.push(rel);
      }
    }
  }
  walk(root);
  return results.sort();
}

test("Launch Readiness v6 (Phase 19.1): 100% of code files in src/ obey raw split('\\n').length <= 200 without trimEnd()", () => {
  const allCodeFiles = collectCodeFiles("src", ["src/data", "src/components/ui"]);
  assert.ok(allCodeFiles.length >= 215, `Expected >=215 code files across src/, found ${allCodeFiles.length}`);
  for (const relPath of allCodeFiles) {
    const absPath = path.resolve(process.cwd(), relPath);
    const rawLines = fs.readFileSync(absPath, "utf8").split("\n").length;
    assert.ok(
      rawLines <= 200,
      `${relPath} has ${rawLines} raw lines (strict raw ceiling is 200)`,
    );
  }
});

test("Launch Readiness v6 (Phase 17 & 20.1): All 11 books and self-study grade ('آزاد') are supported across persistence and profile modules", () => {
  assert.equal(BOOK_IDS.length, 11);
  for (const book of BOOK_IDS) {
    assert.equal(isValidBookId(book), true);
  }
  assert.ok((GRADES as readonly string[]).includes("آزاد"), "Expected GRADES to include 'آزاد'");

  const profileRouteSrc = fs.readFileSync(path.resolve(process.cwd(), "src/app/api/profile/route.ts"), "utf8");
  const registerRouteSrc = fs.readFileSync(path.resolve(process.cwd(), "src/app/api/auth/register/route.ts"), "utf8");
  assert.ok(profileRouteSrc.includes('"آزاد"'));
  assert.ok(registerRouteSrc.includes('"آزاد"'));

  const notes = parseWordNoteRows(BOOK_IDS.map((book) => ({ book, word: "focus", note: "تمرکز" })));
  const states = parseReviewStateRows(BOOK_IDS.map((book) => ({ book, cardKey: "focus" })));
  const attempts = parseAttemptRows(
    ATTEMPT_CATEGORIES.map((category, idx) => ({
      book: BOOK_IDS[idx % BOOK_IDS.length],
      category,
      total: 5,
      correct: 4,
    })),
  );
  assert.equal(notes.length, 11);
  assert.equal(states.length, 11);
  assert.equal(attempts.length, ATTEMPT_CATEGORIES.length);
});

test("Launch Readiness v6 (Phase 18 & 19.2): Inline AI widgets and /api/game-questions expose local pedagogical fallback and AI_FALLBACK_LABEL", async () => {
  const widgetFiles = [
    "src/components/book/games/quiz/question-card.tsx",
    "src/components/book/games/quiz/bonus-card.tsx",
    "src/components/book/games/kit/hint-coach.tsx",
    "src/components/book/lookup/sentence-check-widget.tsx",
  ];
  for (const rel of widgetFiles) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    assert.ok(src.includes("AI_FALLBACK_LABEL"), `Expected ${rel} to reference AI_FALLBACK_LABEL`);
  }
  assert.equal(AI_FALLBACK_LABEL, "موتور آموزشی محلی");

  const routeCtx = { params: Promise.resolve({}) };

  const explainRes = await postExplain(
    new NextRequest("http://localhost:3000/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.20.0.1" },
      body: JSON.stringify({
        text: "People ___ protect endangered animals.",
        options: ["should", "yesterday", "blue", "slowly"],
        answer: 0,
        book: { id: "vision-one" },
      }),
    }),
    routeCtx,
  );
  assert.equal(explainRes.status, 200);
  const explainBody = (await explainRes.json()) as { explanation?: string; fallback?: boolean };
  assert.ok(explainBody.explanation);
  assert.equal(isAiFallbackResponse(explainRes, explainBody), true);

  const similarRes = await postSimilarQuestion(
    new NextRequest("http://localhost:3000/api/similar-question", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.20.0.2" },
      body: JSON.stringify({
        text: "The cheetah is an ___ animal.",
        options: ["endangered", "happy", "wooden", "plastic"],
        answer: 0,
        category: "vocabulary",
        book: { id: "vision-one" },
      }),
    }),
    routeCtx,
  );
  assert.equal(similarRes.status, 200);

  const sentenceRes = await postSentenceCheck(
    new NextRequest("http://localhost:3000/api/sentence-check", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.20.0.3" },
      body: JSON.stringify({
        sentence: "We must protect endangered animals in nature.",
        word: "protect",
        book: { id: "vision-one" },
      }),
    }),
    routeCtx,
  );
  assert.equal(sentenceRes.status, 200);

  const hintRes = await postGameHint(
    new NextRequest("http://localhost:3000/api/game-hint", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.20.0.4" },
      body: JSON.stringify({
        game: "speed-quiz",
        mistakes: [{ prompt: "endangered", answer: "در معرض انقراض", chosen: "جنگل" }],
      }),
    }),
    routeCtx,
  );
  assert.equal(hintRes.status, 200);

  const gameQRes = await postGameQuestions(
    new NextRequest("http://localhost:3000/api/game-questions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.20.0.5" },
      body: JSON.stringify({
        game: "cloze",
        count: 2,
        pool: [
          { word: "protect", meaning: "محافظت کردن" },
          { word: "habitat", meaning: "زیستگاه" },
          { word: "wildlife", meaning: "حیات وحش" },
          { word: "nature", meaning: "طبیعت" },
        ],
      }),
    }),
  );
  assert.equal(gameQRes.status, 200);
});

test("Launch Readiness v6 (Phase 20.1): /api/health verifies all 11 books have rich dictionary, conversations, grammar & verbs", async () => {
  const res = await getHealth();
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    ok: boolean;
    catalog: { books: number; richBooks: number; questions: number };
    checks: Array<{ name: string; pass: boolean }>;
  };
  assert.equal(json.catalog.books, 11);
  assert.equal(json.catalog.richBooks, 11);
  assert.ok(json.catalog.questions >= 2598);
  const richnessCheck = json.checks.find((c) => c.name === "books-richness-11");
  assert.ok(richnessCheck?.pass, "Expected books-richness-11 check to pass");
});
