import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import {
  ATTEMPT_CATEGORIES,
  parseWordNoteRows,
} from "../app/api/import/import-parsers";
import {
  mergeImportedProgressRows,
  mergeImportedReviewStateRows,
} from "../app/api/import/route";
import { GET as getLeaderboard } from "../app/api/leaderboard/route";
import { VALID_CHALLENGE_CATEGORIES } from "../app/api/class/_lib/challenge-service";
import { CHALLENGE_GAMES } from "../components/book/class/use-class-challenge";
import { CATEGORY_FA, computeByCategory } from "./stats-helpers";

test("Launch Readiness v18 (Phase 65): 37 CATEGORY_FA labels, synonym deduplication in computeByCategory, and last60 window in /api/attempts", () => {
  assert.equal(ATTEMPT_CATEGORIES.length, 37);
  assert.equal(VALID_CHALLENGE_CATEGORIES.length, 22);
  assert.equal(CHALLENGE_GAMES.length, 22);

  for (const cat of [...ATTEMPT_CATEGORIES, ...VALID_CHALLENGE_CATEGORIES]) {
    assert.ok(
      typeof CATEGORY_FA[cat] === "string" && CATEGORY_FA[cat].length > 0,
      `Expected CATEGORY_FA to define Persian label for '${cat}'`,
    );
  }

  const byCategory = computeByCategory([
    { id: "1", accuracy: 70, category: "vocab", createdAt: "2026-01-01", idx: 1 },
    { id: "2", accuracy: 90, category: "vocabulary", createdAt: "2026-01-02", idx: 2 },
    { id: "3", accuracy: 60, category: "live", createdAt: "2026-01-03", idx: 3 },
    { id: "4", accuracy: 100, category: "live-quiz", createdAt: "2026-01-04", idx: 4 },
  ]);
  assert.deepEqual(byCategory, [
    { category: "واژگان", accuracy: 80 },
    { category: "آزمون زنده", accuracy: 80 },
  ]);

  const attemptsSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/attempts/route.ts"),
    "utf8",
  );
  assert.ok(attemptsSrc.includes("last150.slice(0, 60)"));
});

test("Launch Readiness v18 (Phase 66): GET /api/leaderboard computes exact rank outside Top 10/20", async () => {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const ids: string[] = [];
  try {
    for (let i = 1; i <= 11; i++) {
      const a = await db.attempt.create({
        data: {
          book: "hill-inter",
          category: "connections",
          lesson: 1,
          total: 20,
          correct: 20 - i,
          duration: 40,
          name: `RankV18_${suffix}_${i}`,
        },
      });
      ids.push(a.id);
    }

    const res = await getLeaderboard(
      new NextRequest(
        `http://localhost:3000/api/leaderboard?book=hill-inter&category=connections&name=${encodeURIComponent(`  rankv18_${suffix}_11  `)}`,
        { headers: { "x-forwarded-for": `10.18.66.${Math.floor(Math.random() * 200)}` } },
      ),
    );
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      rows: Array<{ name: string }>;
      me: { xp: number; rank: number } | null;
    };
    assert.equal(body.rows.length, 10);
    assert.ok(body.me !== null);
    assert.ok((body.me?.rank ?? 0) >= 11, `Expected rank >= 11, got ${body.me?.rank}`);
  } finally {
    if (ids.length) await db.attempt.deleteMany({ where: { id: { in: ids } } });
  }
});

test("Launch Readiness v18 (Phase 67): parseWordNoteRows deduplicates (book, word) keeping richer note and merge helpers deduplicate batch rows", () => {
  const notes = parseWordNoteRows([
    { book: "  VISION-ONE ", word: "  Resilient ", note: "مقاوم" },
    { book: "vision-one", word: "resilient", note: "مقاوم و انعطاف‌پذیر در برابر سختی‌ها" },
    { book: "vision-one", word: "RESILIENT", note: "کوتاه" },
  ]);
  assert.equal(notes.length, 1);
  assert.deepEqual(notes[0], {
    book: "vision-one",
    word: "resilient",
    note: "مقاوم و انعطاف‌پذیر در برابر سختی‌ها",
  });

  const mergedProgress = mergeImportedProgressRows(
    [{ key: "visionone:xp", value: "120" }],
    [
      { key: "visionone:xp", value: "90" },
      { key: "visionone:xp", value: "250" },
    ],
  );
  assert.equal(mergedProgress.length, 1);
  assert.equal(mergedProgress[0]?.value, "250");

  const mergedStates = mergeImportedReviewStateRows(
    [],
    [
      {
        book: "vision-one", cardKey: "focus", cardType: "word", chapter: 1,
        ease: 2.5, interval: 2, reps: 1, lapses: 0, streak: 1, dueAt: new Date("2026-11-15T00:00:00Z"), lastGrade: 2,
      },
      {
        book: "vision-one", cardKey: "focus", cardType: "word", chapter: 1,
        ease: 2.7, interval: 10, reps: 4, lapses: 0, streak: 4, dueAt: new Date("2026-11-25T00:00:00Z"), lastGrade: 2,
      },
    ],
  );
  assert.equal(mergedStates.length, 1);
  assert.equal(mergedStates[0]?.reps, 4);
});

test("Launch Readiness v18 (Phase 68 Architecture & Roadmap Lock): 0 files in src/ exceed 200 raw lines and roadmap has 0 unchecked items", () => {
  const srcRoot = path.join(process.cwd(), "src");
  const overLimit: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(srcRoot, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) continue;
        walk(full);
      } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
        const lines = fs.readFileSync(full, "utf8").split("\n").length;
        if (lines > 200) overLimit.push(`${rel}: ${lines}`);
      }
    }
  }
  walk(srcRoot);
  assert.deepEqual(overLimit, [], `Files exceeding 200 raw lines: ${overLimit.join(", ")}`);

  const roadmap = fs.readFileSync(
    path.join(process.cwd(), "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md"),
    "utf8",
  );
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? roadmap;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all roadmap checkboxes through Phase 68 to be checked [x]");
});
