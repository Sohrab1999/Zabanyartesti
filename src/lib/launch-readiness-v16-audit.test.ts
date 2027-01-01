import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { db } from "./db";
import { GET as getCompare } from "../app/api/compare/route";
import { GET as getSearch, rankSearchMatchScore } from "../app/api/search/route";
import {
  GET as getSuggestions,
  POST as postSuggestion,
  PUT as putSuggestionVote,
} from "../app/api/suggestions/route";
import { deduplicateIncomingSrsStates, type SanitizedState } from "../app/api/srs/route";
import { normalizeNoteWord } from "../app/api/notes/route";

test("Launch Readiness v16 (Phase 59.1): GET /api/compare normalizes and merges legacy uppercase/padded book IDs across books, heatmap, and trend", async () => {
  const createdIds: string[] = [];
  const ip = `10.160.1.${Math.floor(Math.random() * 200) + 1}`;
  try {
    const a1 = await db.attempt.create({
      data: {
        book: "collocations",
        category: "vocab",
        lesson: 1,
        total: 10,
        correct: 8,
        duration: 25,
        name: "CompareV16A",
      },
    });
    createdIds.push(a1.id);

    const a2 = await db.attempt.create({
      data: {
        book: "  COLLOCATIONS  ",
        category: "vocab",
        lesson: 2,
        total: 10,
        correct: 10,
        duration: 20,
        name: "CompareV16B",
      },
    });
    createdIds.push(a2.id);

    const res = await getCompare(
      new NextRequest("http://localhost:3000/api/compare", {
        headers: { "x-forwarded-for": ip },
      }),
      { params: Promise.resolve({}) },
    );
    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      books: Array<{
        book: string;
        attempts: number;
        answered: number;
        correct: number;
        best: number | null;
      }>;
      heatmap: Record<string, Record<string, number>>;
      trend: Record<string, Array<{ date: string; accuracy: number }>>;
    };

    const coll = json.books.find((b) => b.book === "collocations");
    assert.ok(coll, "Expected collocations summary in GET /api/compare");
    assert.ok(coll.attempts >= 2, "Expected both normalized and uppercase attempts to be merged");
    assert.ok(coll.answered >= 20);
    assert.ok(coll.correct >= 18);
    assert.equal(coll.best, 100);
    assert.equal(json.heatmap["  COLLOCATIONS  "], undefined);
    assert.ok(json.heatmap["collocations"], "Expected normalized heatmap key 'collocations'");
    assert.ok(Array.isArray(json.trend["collocations"]) && json.trend["collocations"].length >= 1);
  } finally {
    if (createdIds.length > 0) {
      await db.attempt.deleteMany({ where: { id: { in: createdIds } } });
    }
  }
});

test("Launch Readiness v16 (Phase 59.2): GET /api/search collapses multi-space queries and ranks exact verb/grammar matches first", async () => {
  const ip = `10.160.2.${Math.floor(Math.random() * 200) + 1}`;
  const res = await getSearch(
    new NextRequest("http://localhost:3000/api/search?q=%20%20write%20%20", {
      headers: { "x-forwarded-for": ip },
    }),
  );
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    query: string;
    books: Array<{ id: string; hits: Array<{ type: string; title: string; subtitle: string }> }>;
    total: number;
  };
  assert.equal(json.query, "write");
  assert.ok(json.total > 0);
  const verbHits = json.books.flatMap((b) => b.hits.filter((h) => h.type === "verb"));
  assert.ok(verbHits.length > 0, "Expected verb hits for 'write'");
  assert.ok(
    verbHits[0].title.toLowerCase().startsWith("write ·"),
    `Expected exact verb match 'write' to rank first, got: ${verbHits[0].title}`,
  );
  assert.equal(rankSearchMatchScore("write", "نوشتن", "write"), 3);
});

test("Launch Readiness v16 (Phases 57 & 58): suggestions deduplication/self-vote guard, notes word normalization, and SRS batch deduplication", async () => {
  assert.equal(normalizeNoteWord("   Make   Up  "), "make up");

  const d = new Date("2026-04-01T00:00:00.000Z");
  const sample: SanitizedState = {
    book: "vision-one",
    cardKey: "word:earth",
    cardType: "word",
    chapter: 1,
    ease: 2.5,
    interval: 6,
    reps: 4,
    lapses: 0,
    streak: 4,
    dueAt: d,
    lastGrade: 2,
  };
  const deduped = deduplicateIncomingSrsStates([sample, { ...sample, reps: 1, interval: 1 }]);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].reps, 4);

  const suffix = Date.now().toString(36);
  const voterKey = `v16-voter-${suffix}`;
  const ip = `10.160.3.${Math.floor(Math.random() * 200) + 1}`;
  let suggestionId = "";
  try {
    const postRes = await postSuggestion(
      new NextRequest("http://localhost:3000/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({ text: `  پیشنهاد   تست   نسخه ۱۶   ${suffix} `, voterKey }),
      }),
    );
    const postJson = (await postRes.json()) as { item: { id: string; votes: number } };
    suggestionId = postJson.item.id;
    assert.equal(postJson.item.votes, 1);

    const putRes = await putSuggestionVote(
      new NextRequest("http://localhost:3000/api/suggestions", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({ id: suggestionId, voterKey }),
      }),
    );
    const putJson = (await putRes.json()) as { votes: number };
    assert.equal(putJson.votes, 1);

    const getRes = await getSuggestions(
      new NextRequest(`http://localhost:3000/api/suggestions?voterKey=${encodeURIComponent(voterKey)}`, {
        headers: { "x-forwarded-for": ip },
      }),
    );
    const getJson = (await getRes.json()) as { myVotes: string[] };
    assert.ok(getJson.myVotes.includes(suggestionId));
  } finally {
    if (suggestionId) {
      await db.suggestionVote.deleteMany({ where: { suggestionId } });
      await db.suggestion.deleteMany({ where: { id: suggestionId } });
    }
  }
});

test("Launch Readiness v16 (Phase 60 Architecture Lock): no source file in src/ (excluding data/ and ui/) exceeds 200 raw lines", () => {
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
