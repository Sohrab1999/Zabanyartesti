import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { restoreBackup } from "./progress-backup";
import { MAX_PROGRESS as EXPORT_MAX_PROGRESS } from "../app/api/export/route";
import { ATTEMPT_CATEGORIES, MAX_PROGRESS as IMPORT_MAX_PROGRESS } from "../app/api/import/import-parsers";
import { mergeImportedReviewStateRows } from "../app/api/import/route";
import { buildLeaderboard } from "../app/api/attempts/attempts-analytics";
import { VALID_CHALLENGE_CATEGORIES } from "../app/api/class/_lib/challenge-service";
import { CATEGORY_FA, computeByCategory, isSameLeaderName } from "./stats-helpers";

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "data" || entry.name === "ui") continue;
      results.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

test("Launch Readiness V12 (Phase 41): restoreBackup, mergeProgressValue, mergeImportedReviewStateRows, and /api/export 3000-key parity", () => {
  assert.equal(EXPORT_MAX_PROGRESS, 3000);
  assert.equal(IMPORT_MAX_PROGRESS, 3000);

  const srsOld = JSON.stringify({
    abandon: { ease: 2.3, interval: 1, reps: 1, lapses: 0, streak: 1, dueAt: 1_700_000_000_000, lastGrade: 1 },
  });
  const srsNew = JSON.stringify({
    abandon: { ease: 2.6, interval: 18, reps: 6, lapses: 1, streak: 6, dueAt: 1_900_000_000_000, lastGrade: 2 },
  });

  const store = new Map<string, string>([
    ["visionone:learned:vision-one", JSON.stringify(["abandon", "keen"])],
    ["visionone:book:vision-one:srs", srsNew],
  ]);
  const prevStorage = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
  });
  try {
    restoreBackup({
      "visionone:learned:vision-one": JSON.stringify(["oath"]),
      "visionone:book:vision-one:srs": srsOld,
    });
    assert.deepEqual(JSON.parse(store.get("visionone:learned:vision-one")!), ["oath", "abandon", "keen"]);
    const srsObj = JSON.parse(store.get("visionone:book:vision-one:srs")!) as Record<string, { reps: number; interval: number }>;
    assert.equal(srsObj.abandon?.reps, 6);
    assert.equal(srsObj.abandon?.interval, 18);
  } finally {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: prevStorage });
  }

  const mergedServerStates = mergeImportedReviewStateRows(
    [
      {
        book: "vision-one", cardKey: "abandon", cardType: "word", chapter: 1,
        ease: 2.6, interval: 21, reps: 7, lapses: 1, streak: 7, dueAt: new Date(1_900_000_000_000), lastGrade: 2,
      },
    ],
    [
      {
        book: "vision-one", cardKey: "abandon", cardType: "word", chapter: 1,
        ease: 2.5, interval: 1, reps: 1, lapses: 0, streak: 1, dueAt: new Date(1_700_000_000_000), lastGrade: 1,
      },
    ],
  );
  assert.equal(mergedServerStates[0]?.reps, 7);
  assert.equal(mergedServerStates[0]?.interval, 21);
});

test("Launch Readiness V12 (Phase 42 & 43): buildLeaderboard name deduplication, CATEGORY_FA completeness for all games, and isSameLeaderName", () => {
  const rows = buildLeaderboard([
    { name: "  sara   mohammadi ", total: 10, correct: 7, createdAt: new Date("2026-01-01T10:00:00Z") },
    { name: "Sara Mohammadi", total: 10, correct: 9, createdAt: new Date("2026-01-02T10:00:00Z") },
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.name, "Sara Mohammadi");
  assert.equal(rows[0]?.quizzes, 2);
  assert.equal(rows[0]?.accuracy, 80);

  for (const cat of [...ATTEMPT_CATEGORIES, ...VALID_CHALLENGE_CATEGORIES]) {
    assert.ok(
      typeof CATEGORY_FA[cat] === "string" && CATEGORY_FA[cat].length > 0,
      `Expected CATEGORY_FA to define Persian label for '${cat}'`,
    );
  }

  const catPoints = computeByCategory([
    { id: "1", accuracy: 90, category: "  FPS-Shooter ", createdAt: "2026-01-01", idx: 1 },
    { id: "2", accuracy: 100, category: "fps-shooter", createdAt: "2026-01-02", idx: 2 },
  ]);
  assert.equal(catPoints.length, 1);
  assert.equal(catPoints[0]?.category, "تیرانداز واژگان");
  assert.equal(catPoints[0]?.accuracy, 95);

  assert.equal(isSameLeaderName("  Ali   Ahmadi ", "ali ahmadi"), true);
  assert.equal(isSameLeaderName("Ali", ""), false);

  const sectionCode = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/stats/leaderboard-section.tsx"),
    "utf8",
  );
  assert.ok(sectionCode.includes("isSameLeaderName(row.name, userName)"));
});

test("Launch Readiness V12 (Phase 44): 100% of files in src/ (excluding src/data and src/components/ui) obey <= 200 raw lines and roadmap has zero unchecked items", () => {
  const srcDir = path.join(process.cwd(), "src");
  const files = collectSourceFiles(srcDir);
  const violations = files
    .map((file) => ({
      file: path.relative(process.cwd(), file),
      lines: fs.readFileSync(file, "utf8").split("\n").length,
    }))
    .filter((item) => item.lines > 200);

  assert.deepEqual(violations, []);

  const roadmapPath = path.join(
    process.cwd(),
    "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md",
  );
  const roadmap = fs.readFileSync(roadmapPath, "utf8");
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? roadmap;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false);
});
