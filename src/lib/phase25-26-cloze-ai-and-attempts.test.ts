import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { buildTopMisses } from "../app/api/attempts/attempts-analytics";
import { AI_FALLBACK_LABEL } from "../components/book/ai/ai-pipeline";
import {
  AI_COUNT,
  AI_MIN_POOL,
  aiQuestionsToCloze,
  BLANK,
  isAiQuestionShape,
  type ClozeSourceData,
} from "../components/book/games/cloze/engine";

function makeSampleClozeData(): ClozeSourceData {
  const words = [
    { word: "protect (v)", meaning: "محافظت کردن", lesson: 1, lessonLabel: "درس اول" },
    { word: "destroy (v)", meaning: "نابود کردن", lesson: 1, lessonLabel: "درس اول" },
    { word: "planet (n)", meaning: "سیاره", lesson: 1, lessonLabel: "درس اول" },
    { word: "forest (n)", meaning: "جنگل", lesson: 1, lessonLabel: "درس اول" },
  ];
  return {
    vocab: {
      lessons: [{ lesson: 1, label: "درس اول" }],
      all: words,
      ofLesson: (l: number) => (l === 1 ? words : []),
    },
  };
}

test("Phase 25: Cloze AI engine and client connect to /api/game-questions with count <= 5 and expose AI_FALLBACK_LABEL", () => {
  assert.ok(AI_COUNT >= 1 && AI_COUNT <= 5, `AI_COUNT (${AI_COUNT}) must be within 1..5 for /api/game-questions`);
  assert.equal(AI_MIN_POOL, 4);

  // Verify ai-client.ts calls /api/game-questions (and not the dead /api/ai/cloze-gen route)
  const aiClientSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/games/cloze/ai-client.ts"),
    "utf8",
  );
  assert.ok(aiClientSrc.includes('"/api/game-questions"'));
  assert.equal(aiClientSrc.includes("/api/ai/cloze-gen"), false);
  assert.ok(aiClientSrc.includes("isAiFallbackResponse"));

  // Verify play-view.tsx renders AI_FALLBACK_LABEL when item.aiFallback is true
  const playViewSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/games/cloze/play-view.tsx"),
    "utf8",
  );
  assert.ok(playViewSrc.includes("AI_FALLBACK_LABEL"));
  assert.ok(playViewSrc.includes("item.aiFallback"));
  assert.equal(AI_FALLBACK_LABEL, "موتور آموزشی محلی");

  // Verify isAiQuestionShape & aiQuestionsToCloze support /api/game-questions output format
  const apiShape = {
    word: "protect",
    sentence: "We must ___ nature from harm.",
    options: ["protect", "destroy", "planet", "forest"],
    answerIndex: 0,
  };
  assert.equal(isAiQuestionShape(apiShape), true);

  const items = aiQuestionsToCloze([apiShape], makeSampleClozeData(), 1, 4, true);
  assert.equal(items.length, 1);
  assert.equal(items[0]!.answer, "protect");
  assert.equal(items[0]!.rawWord, "protect (v)");
  assert.ok(items[0]!.sentence.includes(BLANK));
  assert.ok(items[0]!.fa.includes("محافظت کردن"));
  assert.equal(items[0]!.source, "ai");
  assert.equal(items[0]!.aiFallback, true);
});

test("Phase 26: buildTopMisses resolves static seed-* questions across self-study books and /api/attempts consolidates queries", async () => {
  const detailRows = [
    {
      detail: JSON.stringify([
        { id: "seed-collocations-1", chosen: 2, answer: 0 },
        { id: "seed-collocations-2", chosen: 0, answer: 0 },
      ]),
    },
    {
      detail: JSON.stringify([
        { id: "seed-collocations-1", chosen: 1, answer: 0 },
      ]),
    },
  ];

  const topMisses = await buildTopMisses("collocations", detailRows);
  assert.equal(topMisses.length, 1);
  assert.equal(topMisses[0]!.id, "seed-collocations-1");
  assert.equal(topMisses[0]!.misses, 2);
  assert.ok(topMisses[0]!.text.length > 0);
  assert.ok(topMisses[0]!.options.length >= 2);

  // Verify /api/attempts/route.ts consolidates recent/chart/last60/detailRows into last150
  const attemptsRouteSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/attempts/route.ts"),
    "utf8",
  );
  assert.ok(attemptsRouteSrc.includes("last150"));
  assert.ok(attemptsRouteSrc.includes("last150.slice(0, 8)"));
  assert.ok(attemptsRouteSrc.includes("last150.slice(0, 20)"));
  assert.ok(attemptsRouteSrc.includes("last150.slice(0, 60)"));
});
