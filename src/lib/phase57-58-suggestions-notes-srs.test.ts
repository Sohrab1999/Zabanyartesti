import { test } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { db } from "./db";
import {
  GET as getSuggestions,
  POST as postSuggestion,
  PUT as putSuggestionVote,
  normalizeSuggestionText,
} from "../app/api/suggestions/route";
import { POST as postSurvey } from "../app/api/survey/route";
import {
  deduplicateIncomingSrsStates,
  type SanitizedState,
} from "../app/api/srs/route";

test("Phase 57.1: normalizeSuggestionText collapses internal whitespace and validates length", () => {
  assert.equal(normalizeSuggestionText("   افزودن    بازی    جدید   "), "افزودن بازی جدید");
  assert.equal(normalizeSuggestionText("ab"), null);
  assert.equal(normalizeSuggestionText("a".repeat(141)), null);
});

test("Phase 57.1: POST /api/suggestions records author vote, prevents author self-double-vote on PUT, and deduplicates equivalent text", async () => {
  const suffix = Date.now().toString(36);
  const authorKey = `author-dev-${suffix}`;
  const secondKey = `second-dev-${suffix}`;
  const rawText = `  پیشنهاد   ویژه   آزمایشی   ${suffix}  `;
  const normalizedText = `پیشنهاد ویژه آزمایشی ${suffix}`;
  const ip1 = `10.57.1.${Math.floor(Math.random() * 200) + 1}`;
  const ip2 = `10.57.2.${Math.floor(Math.random() * 200) + 1}`;

  let createdId = "";
  try {
    const createReq = new NextRequest("http://localhost:3000/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip1 },
      body: JSON.stringify({ text: rawText, voterKey: `  ${authorKey}  ` }),
    });
    const createRes = await postSuggestion(createReq);
    assert.equal(createRes.status, 201);
    const createJson = (await createRes.json()) as {
      ok: boolean;
      item: { id: string; text: string; votes: number };
      deduplicated: boolean;
    };
    assert.equal(createJson.ok, true);
    assert.equal(createJson.deduplicated, false);
    assert.equal(createJson.item.text, normalizedText);
    assert.equal(createJson.item.votes, 1);
    createdId = createJson.item.id;

    // GET with voterKey should include createdId in myVotes
    const getRes = await getSuggestions(
      new NextRequest(`http://localhost:3000/api/suggestions?voterKey=${encodeURIComponent(authorKey)}`, {
        headers: { "x-forwarded-for": ip1 },
      }),
    );
    const getJson = (await getRes.json()) as { ok: boolean; myVotes: string[] };
    assert.ok(getJson.myVotes.includes(createdId));

    // Author attempting to vote again via PUT must NOT increment votes beyond 1
    const selfVoteRes = await putSuggestionVote(
      new NextRequest("http://localhost:3000/api/suggestions", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip1 },
        body: JSON.stringify({ id: createdId, voterKey: authorKey }),
      }),
    );
    const selfVoteJson = (await selfVoteRes.json()) as { ok: boolean; votes: number };
    assert.equal(selfVoteJson.votes, 1);

    // Second user submitting the exact same text (with extra spaces) deduplicates and increments votes to 2
    const dupRes = await postSuggestion(
      new NextRequest("http://localhost:3000/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip2 },
        body: JSON.stringify({ text: `  ${normalizedText}   `, voterKey: secondKey }),
      }),
    );
    assert.equal(dupRes.status, 200);
    const dupJson = (await dupRes.json()) as {
      ok: boolean;
      item: { id: string; votes: number };
      deduplicated: boolean;
    };
    assert.equal(dupJson.deduplicated, true);
    assert.equal(dupJson.item.id, createdId);
    assert.equal(dupJson.item.votes, 2);
  } finally {
    if (createdId) {
      await db.suggestionVote.deleteMany({ where: { suggestionId: createdId } });
      await db.suggestion.deleteMany({ where: { id: createdId } });
    }
  }
});

test("Phase 57.2: POST /api/survey collapses internal whitespace in text", async () => {
  const userKey = `survey-ws-${Date.now().toString(36)}`;
  const ip = `10.57.3.${Math.floor(Math.random() * 200) + 1}`;
  try {
    const res = await postSurvey(
      new NextRequest("http://localhost:3000/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          score: 5,
          text: "  برنامه    خیلی   عالی   است  ",
          userKey,
        }),
      }),
    );
    assert.equal(res.status, 201);
    const saved = await db.surveyResponse.findFirst({ where: { userKey } });
    assert.equal(saved?.text, "برنامه خیلی عالی است");
  } finally {
    await db.surveyResponse.deleteMany({ where: { userKey } });
  }
});

test("Phase 58.2: deduplicateIncomingSrsStates merges duplicate (book, cardKey) pairs keeping higher reps and max streak/lapses", () => {
  const d1 = new Date("2026-03-01T00:00:00.000Z");
  const d2 = new Date("2026-03-10T00:00:00.000Z");
  const batch: SanitizedState[] = [
    {
      book: "vision-one",
      cardKey: "word:book",
      cardType: "word",
      chapter: 1,
      ease: 2.6,
      interval: 12,
      reps: 5,
      lapses: 1,
      streak: 4,
      dueAt: d2,
      lastGrade: 2,
    },
    {
      book: "vision-one",
      cardKey: "word:book",
      cardType: "word",
      chapter: 1,
      ease: 2.3,
      interval: 2,
      reps: 2,
      lapses: 3,
      streak: 1,
      dueAt: d1,
      lastGrade: 1,
    },
  ];

  const deduped = deduplicateIncomingSrsStates(batch);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].reps, 5);
  assert.equal(deduped[0].interval, 12);
  assert.equal(deduped[0].lapses, 3);
  assert.equal(deduped[0].streak, 4);
  assert.equal(deduped[0].dueAt.toISOString(), d2.toISOString());
});
