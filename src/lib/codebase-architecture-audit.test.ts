import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { hasValidFa, gradedWave2Order } from "./word-in-context";
import { proximityRank, isGradedBookId } from "./cross-book-vocab";
import { countDueSrsCards, pickNextAction } from "./next-action";
import { parseProgressRows, parseReviewStateRows } from "../app/api/import/import-parsers";
import { buildPoolIndex, validateQuestion } from "../app/api/game-questions/game-questions-validator";
import { buildSheets, lessonChip } from "../components/book/flashcard/print-template-builder";
import { buildHeatmapGrid, levelOf } from "../components/book/kpi/heatmap-math";
import { createConfettiBurst } from "../components/book/rewards/confetti-particles";
import { NAV, NAV_SHORTCUT } from "../components/book/shell/nav-config";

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

test("Phase 6 full-repository architecture audit: 100% of files across src/app, src/components/book, src/hooks, and src/lib are strictly <= 200 lines", () => {
  const allCodeFiles = collectCodeFiles("src", ["src/data", "src/components/ui"]);
  assert.ok(allCodeFiles.length > 200, `Expected >200 code files across src/, found ${allCodeFiles.length}`);
  for (const relPath of allCodeFiles) {
    const absPath = path.resolve(process.cwd(), relPath);
    const lines = fs.readFileSync(absPath, "utf8").trimEnd().split("\n").length;
    assert.ok(lines <= 200, `${relPath} has ${lines} lines (strict ceiling is 200)`);
  }
});

test("Phase 5 unit test: word-in-context and cross-book-vocab helpers preserve domain contracts", () => {
  assert.equal(hasValidFa("سلام دنیا"), true);
  assert.equal(hasValidFa("Hello world"), false);
  assert.equal(hasValidFa("你好"), false);
  assert.equal(isGradedBookId("vision-one"), true);
  assert.equal(isGradedBookId("collocations"), false);
  assert.equal(proximityRank("vision-one", "grade-9"), 1);
  const wave2 = gradedWave2Order("vision-one");
  assert.ok(!wave2.includes("vision-one"));
  assert.ok(wave2.includes("collocations"));
});

test("Phase 5 unit test: next-action pure engine prioritizes welcome, student live quiz, and SRS due cards", () => {
  const due = countDueSrsCards(
    {
      a: { reps: 2, dueAt: 1000 },
      b: { reps: 0, dueAt: 500 },
      c: { reps: 1, dueAt: 2000 },
    },
    1500,
  );
  assert.equal(due, 1);

  const welcome = pickNextAction({
    freshUser: true,
    classRole: null,
    liveActive: false,
    openAssignments: [],
    dueCount: 0,
    goalRemaining: 10,
    mistakeCount: 0,
    missions: [],
    dailyDoneToday: false,
    weeklyDoneThisWeek: false,
    now: 1500,
  });
  assert.equal(welcome.id, "welcome");

  const srsAction = pickNextAction({
    freshUser: false,
    classRole: "teacher",
    liveActive: true,
    openAssignments: [],
    dueCount: 4,
    goalRemaining: 10,
    mistakeCount: 2,
    missions: [],
    dailyDoneToday: false,
    weeklyDoneThisWeek: false,
    now: 1500,
  });
  assert.equal(srsAction.id, "srs-due");
});

test("Phase 5 unit test: import-parsers and game-questions-validator enforce strict server-side bounds", () => {
  const progress = parseProgressRows([
    { key: "visionone:xp", value: "{\"total\":100}" },
    { key: "", value: "bad" },
  ]);
  assert.equal(progress.length, 1);

  const states = parseReviewStateRows([
    { book: "vision-one", cardKey: "brave", ease: 9.9, interval: 900, reps: 5 },
    { book: "invalid-book", cardKey: "brave" },
  ]);
  assert.equal(states.length, 1);
  assert.equal(states[0].ease, 3.5);
  assert.equal(states[0].interval, 365);

  const pool = buildPoolIndex([
    { word: "forest", meaning: "جنگل" },
    { word: "river", meaning: "رودخانه" },
    { word: "mountain", meaning: "کوه" },
    { word: "ocean", meaning: "اقیانوس" },
  ]);
  const validCloze = validateQuestion(
    {
      word: "forest",
      sentence: "They walked through the green ___ together.",
      options: ["forest", "river", "mountain", "ocean"],
      answerIndex: 0,
    },
    "cloze",
    pool,
  );
  assert.ok(validCloze !== null);
  assert.equal(validCloze?.word, "forest");
});

test("Phase 6 unit test: print-template-builder mirrors duplex back rows, heatmap-math computes levels, and confetti/nav configs hold invariants", () => {
  const sampleEntries = [
    { word: "alpha", meaning: "الف", lesson: 1, lessonLabel: "درس ۱", pos: "n", phonetic: "", example: "", exampleFa: "" },
    { word: "beta", meaning: "ب", lesson: 0, lessonLabel: "پایه ۸", grade: 8, pos: "n", phonetic: "", example: "", exampleFa: "" },
  ];
  assert.equal(lessonChip(sampleEntries[0]!), "درس ۱");
  assert.equal(lessonChip(sampleEntries[1]!), "پایه ۸");

  const sheets = buildSheets(sampleEntries);
  assert.equal(sheets.length, 2);
  assert.equal(sheets[0]![0]?.word, "alpha");
  assert.equal(sheets[0]![1]?.word, "beta");
  // Back sheet mirrors horizontal order on row 0: [beta, alpha]
  assert.equal(sheets[1]![0]?.word, "beta");
  assert.equal(sheets[1]![1]?.word, "alpha");

  assert.equal(levelOf(0), 0);
  assert.equal(levelOf(2), 1);
  assert.equal(levelOf(15), 4);
  const grid = buildHeatmapGrid({ 100: ["a", "b"] }, { 100: 2 }, 12, 100);
  assert.equal(grid.cols.length, 12);
  assert.equal(grid.activeDays, 1);
  assert.equal(grid.totalWords, 2);
  assert.equal(grid.totalSessions, 2);

  assert.equal(createConfettiBurst(800, 600, true).length, 70);
  assert.equal(createConfettiBurst(1200, 800, false).length, 120);
  assert.equal(NAV.length, 18);
  assert.equal(NAV_SHORTCUT.length, 9);
});
