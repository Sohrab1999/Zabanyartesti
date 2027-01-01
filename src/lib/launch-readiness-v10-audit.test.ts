import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import {
  backfillGuestAttemptsForUser,
  isSafeGuestBackfillName,
} from "./guest-attempts-backfill";
import { mergeServerAndIncomingProgress } from "../app/api/progress/route";
import { normalizeLeaderboardNameKey } from "../app/api/leaderboard/route";
import {
  MAX_NOTES_TAKE,
  normalizeNoteWord as normalizeNoteWordServer,
} from "../app/api/notes/route";
import { normalizeNoteWord as normalizeNoteWordClient } from "../hooks/use-word-notes";
import { GET as getSurvey, POST as postSurvey } from "../app/api/survey/route";
import {
  GET as getSearch,
  MAX_SEARCH_QUERY_LEN,
  rankSearchMatchScore,
} from "../app/api/search/route";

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

test("Launch Readiness v10 (Phase 35.1): POST /api/survey is idempotent per userKey and updates existing response without duplicating", async () => {
  const stamp = Date.now().toString(36);
  const userKey = `device_v10_${stamp}_key`;

  try {
    const req1 = new NextRequest("http://localhost:3000/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-student-key": userKey },
      body: JSON.stringify({ score: 3, text: "خوب بود", userKey }),
    });
    const res1 = await postSurvey(req1);
    assert.equal(res1.status, 201);
    const body1 = (await res1.json()) as { ok: boolean; updated: boolean };
    assert.equal(body1.ok, true);
    assert.equal(body1.updated, false);

    const req2 = new NextRequest("http://localhost:3000/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-student-key": userKey },
      body: JSON.stringify({ score: 5, text: "عالی شد!", userKey }),
    });
    const res2 = await postSurvey(req2);
    assert.equal(res2.status, 200);
    const body2 = (await res2.json()) as { ok: boolean; updated: boolean };
    assert.equal(body2.ok, true);
    assert.equal(body2.updated, true);

    const rows = await db.surveyResponse.findMany({ where: { userKey } });
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.score, 5);
    assert.equal(rows[0]?.text, "عالی شد!");

    const statsRes = await getSurvey(new NextRequest("http://localhost:3000/api/survey"));
    assert.equal(statsRes.status, 200);
  } finally {
    await db.surveyResponse.deleteMany({ where: { userKey } });
  }
});

test("Launch Readiness v10 (Phase 35.2): GET /api/search caps query at 80 chars and prioritizes exact and prefix matches before substrings", async () => {
  assert.equal(MAX_SEARCH_QUERY_LEN, 80);
  assert.equal(rankSearchMatchScore("art", "هنر", "art"), 3);
  assert.equal(rankSearchMatchScore("artist", "هنرمند", "art"), 2);
  assert.equal(rankSearchMatchScore("earth", "زمین", "art"), 1);
  assert.equal(rankSearchMatchScore("book", "کتاب", "art"), 0);

  const longQuery = `${"make".padEnd(120, "x")}`;
  const reqLong = new NextRequest(
    `http://localhost:3000/api/search?q=${encodeURIComponent(longQuery)}`,
  );
  const resLong = await getSearch(reqLong);
  assert.equal(resLong.status, 200);
  const bodyLong = (await resLong.json()) as { query: string };
  assert.equal(bodyLong.query.length, MAX_SEARCH_QUERY_LEN);

  const reqExact = new NextRequest("http://localhost:3000/api/search?q=save");
  const resExact = await getSearch(reqExact);
  assert.equal(resExact.status, 200);
  const bodyExact = (await resExact.json()) as {
    books: Array<{ id: string; hits: Array<{ type: string; title: string }> }>;
  };
  const visionBook = bodyExact.books.find((b) => b.id === "vision-one");
  assert.ok(visionBook);
  const vocabHits = visionBook.hits.filter((h) => h.type === "vocab");
  assert.ok(vocabHits.length > 0);
  assert.equal(vocabHits[0]?.title.toLowerCase().startsWith("save"), true);
});

test("Launch Readiness v10 (Phase 36): End-to-end verification of Phases 33-36, <=200 raw line ceiling across src/, and completed roadmap", async () => {
  assert.equal(isSafeGuestBackfillName("محمد"), false);
  assert.equal(normalizeLeaderboardNameKey("  Sara   Ahmadi "), "sara ahmadi");
  assert.equal(MAX_NOTES_TAKE, 1500);
  assert.equal(normalizeNoteWordServer("  Planet "), "planet");
  assert.equal(normalizeNoteWordClient("  Planet "), "planet");

  const merged = new Map(
    mergeServerAndIncomingProgress(
      [{ key: "visionone:xp", value: "900" }],
      [["visionone:streak", "7"]],
    ),
  );
  assert.equal(merged.get("visionone:xp"), "900");
  assert.equal(merged.get("visionone:streak"), "7");

  const nopCount = await backfillGuestAttemptsForUser({
    userId: "non-existent-u10",
    username: "علی",
    guestName: "مهمان",
    attemptIds: [],
  });
  assert.equal(nopCount, 0);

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
  assert.equal(
    /^\s*-\s*\[ \]/m.test(completedSection),
    false,
    "All roadmap checkboxes through Phase 36 must be checked [x]",
  );
});
