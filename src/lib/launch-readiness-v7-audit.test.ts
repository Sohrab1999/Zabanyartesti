import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { BOOK_IDS } from "../app/api/_lib/book";
import { GET as getCompare, VALID_BOOKS, isValidCompareBook } from "../app/api/compare/route";
import { MAX_NOTES as EXPORT_MAX_NOTES, MAX_STATES as EXPORT_MAX_STATES } from "../app/api/export/route";
import {
  attemptSignature,
  dedupeAttemptRows,
  MAX_NOTES as IMPORT_MAX_NOTES,
  MAX_STATES as IMPORT_MAX_STATES,
  parseAttemptRows,
} from "../app/api/import/import-parsers";
import { MAX_STATES as SRS_MAX_STATES } from "../app/api/srs/route";
import { AI_FALLBACK_LABEL } from "../components/book/ai/ai-pipeline";
import { aiQuestionsToSeeds, isAiSeed } from "../components/book/games/speed-quiz/ai";
import { MAX_CARDS_PER_BOOK } from "./srs-sync";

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

test("Launch Readiness v7 (Phase 21 & 22): 6000 SRS / 1500 Note caps and idempotent Attempt import are locked", () => {
  assert.equal(SRS_MAX_STATES, 6000);
  assert.equal(EXPORT_MAX_STATES, 6000);
  assert.equal(IMPORT_MAX_STATES, 6000);
  assert.equal(EXPORT_MAX_NOTES, 1500);
  assert.equal(IMPORT_MAX_NOTES, 1500);
  assert.equal(MAX_CARDS_PER_BOOK, 3000);

  const sampleAttempts = parseAttemptRows([
    {
      book: "grade-12",
      category: "grammar",
      lesson: 2,
      total: 10,
      correct: 9,
      duration: 50,
      createdAt: "2026-04-01T10:00:00.000Z",
    },
    {
      book: "grade-12",
      category: "grammar",
      lesson: 2,
      total: 10,
      correct: 9,
      duration: 50,
      createdAt: "2026-04-01T10:00:00.000Z",
    },
  ]);
  const dedupedFirst = dedupeAttemptRows(sampleAttempts, []);
  assert.equal(dedupedFirst.length, 1);
  const dedupedSecond = dedupeAttemptRows(sampleAttempts, dedupedFirst.map(attemptSignature));
  assert.equal(dedupedSecond.length, 0);
});

test("Launch Readiness v7 (Phase 23.1): /api/compare shares canonical BOOK_IDS and eliminates perBookRecent N+1 queries", async () => {
  assert.strictEqual(VALID_BOOKS, BOOK_IDS);
  for (const id of BOOK_IDS) {
    assert.equal(isValidCompareBook(id), true);
  }

  const compareSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/compare/route.ts"),
    "utf8",
  );
  assert.ok(compareSrc.includes("BOOK_IDS"));
  assert.equal(compareSrc.includes("perBookRecent"), false);

  const routeCtx = { params: Promise.resolve({}) };
  const req = new NextRequest("http://localhost:3000/api/compare", {
    headers: { "x-forwarded-for": "198.51.100.240" },
  });
  const res = await getCompare(req, routeCtx);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { books?: { book: string }[]; rangeDays?: number };
  assert.equal(body.books?.length, 11);
  assert.equal(body.rangeDays, 90);
});

test("Launch Readiness v7 (Phase 23.2): speed-quiz aiQuestionsToSeeds exposes AI_FALLBACK_LABEL on fallback questions", () => {
  const vocab = [
    { word: "protect", meaning: "محافظت کردن" },
    { word: "destroy", meaning: "نابود کردن" },
    { word: "create", meaning: "ایجاد کردن" },
    { word: "ignore", meaning: "نادیده گرفتن" },
  ];

  const seeds = aiQuestionsToSeeds(
    [
      {
        word: "protect",
        sentence: "We must protect nature.",
        options: ["محافظت کردن", "نابود کردن", "ایجاد کردن", "نادیده گرفتن"],
        answerIndex: 0,
        fallback: true,
      },
      {
        word: "create",
        sentence: "Artists create beauty.",
        options: ["ایجاد کردن", "محافظت کردن", "نابود کردن", "نادیده گرفتن"],
        answerIndex: 0,
      },
    ],
    vocab,
    1,
    "normal",
  );

  assert.equal(seeds.length, 2);
  assert.equal(isAiSeed(seeds[0]!), true);
  assert.equal(seeds[0]!.scope, `هوشمند · ${AI_FALLBACK_LABEL}`);
  assert.equal(seeds[1]!.scope, "هوشمند");
});

test("Launch Readiness v7 (Phase 24): 100% of code files in src/ obey raw split('\\n').length <= 200 and roadmap Phases 1-24 are complete", () => {
  const files = collectCodeFiles("src", ["src/data", "src/components/ui"]);
  assert.ok(files.length >= 215);

  const violations: string[] = [];
  for (const rel of files) {
    const rawLines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    if (rawLines > 200) {
      violations.push(`${rel} (${rawLines} lines)`);
    }
  }
  assert.deepEqual(violations, []);

  const roadmapPath = path.join(
    process.cwd(),
    "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md",
  );
  const roadmapMd = fs.readFileSync(roadmapPath, "utf8");
  const completedSection = roadmapMd.split("### فازهای جدید پیشِ رو")[0] ?? roadmapMd;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "All roadmap checkboxes through Phase 24 must be checked [x]");
});
