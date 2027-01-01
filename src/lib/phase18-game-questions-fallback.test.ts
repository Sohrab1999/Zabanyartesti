import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";

import { buildLocalGameQuestions } from "../app/api/game-questions/game-questions-fallback";
import { buildPoolIndex, validateQuestion, type PoolItem } from "../app/api/game-questions/game-questions-validator";
import { POST as postGameQuestions } from "../app/api/game-questions/route";

const SAMPLE_POOL: PoolItem[] = [
  { word: "endangered", meaning: "در معرض انقراض" },
  { word: "habitat", meaning: "زیستگاه طبیعی" },
  { word: "protect", meaning: "محافظت کردن" },
  { word: "wildlife", meaning: "حیات وحش" },
  { word: "destroy", meaning: "نابود کردن" },
  { word: "future", meaning: "آینده" },
];

test("Phase 18.1: buildLocalGameQuestions generates valid cloze and speed-quiz questions passing validateQuestion", () => {
  const poolIndex = buildPoolIndex(SAMPLE_POOL);

  const clozeQuestions = buildLocalGameQuestions("cloze", poolIndex, 4);
  assert.equal(clozeQuestions.length, 4);
  for (const q of clozeQuestions) {
    const validated = validateQuestion(q, "cloze", poolIndex);
    assert.ok(validated !== null, `Expected cloze question for ${q.word} to pass validateQuestion`);
    assert.equal(q.options.length, 4);
    assert.equal(q.options[q.answerIndex], q.word);
    assert.ok(q.sentence.includes("___"));
  }

  const speedQuestions = buildLocalGameQuestions("speed-quiz", poolIndex, 4);
  assert.equal(speedQuestions.length, 4);
  for (const q of speedQuestions) {
    const validated = validateQuestion(q, "speed-quiz", poolIndex);
    assert.ok(validated !== null, `Expected speed-quiz question for ${q.word} to pass validateQuestion`);
    assert.equal(q.options.length, 4);
    const expectedMeaning = SAMPLE_POOL.find((it) => it.word === q.word)?.meaning;
    assert.equal(q.options[q.answerIndex], expectedMeaning);
  }
});

test("Phase 18.2: POST /api/game-questions returns 200 OK with pedagogical-local fallback when cloud AI is unavailable", async () => {
  for (const game of ["cloze", "speed-quiz"] as const) {
    const req = new NextRequest("http://localhost:3000/api/game-questions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": `10.18.0.${game === "cloze" ? 1 : 2}`,
      },
      body: JSON.stringify({
        game,
        pool: SAMPLE_POOL,
        count: 3,
      }),
    });

    const res = await postGameQuestions(req);
    assert.equal(res.status, 200, `Expected 200 OK for ${game}, got ${res.status}`);
    const body = (await res.json()) as { questions?: Array<{ word: string; sentence: string; options: string[]; answerIndex: number }>; fallback?: boolean };
    assert.ok(Array.isArray(body.questions), `Expected questions array for ${game}`);
    assert.equal(body.questions.length, 3);
    if (body.fallback) {
      assert.equal(res.headers.get("X-AI-Fallback"), "pedagogical-local");
    }
  }
});
