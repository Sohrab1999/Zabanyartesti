import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  aiQuestionsToCloze,
  ALL_LESSONS,
  BLANK,
  buildClozeAttemptDetail,
  buildPool,
  calcClozeStars,
  isAiQuestionShape,
  toBase,
  wordCount,
  type ClozeSourceData,
} from "./engine";

function makeFakeClozeData(): ClozeSourceData {
  const words = [
    {
      word: "protect (v)",
      meaning: "محافظت کردن",
      lesson: 1,
      lessonLabel: "درس اول",
      examples: ["We must protect nature every day."],
      examplesFa: ["ما باید هر روز از طبیعت محافظت کنیم."],
    },
    { word: "destroy (v)", meaning: "نابود کردن", lesson: 1, lessonLabel: "درس اول", examples: [], examplesFa: [] },
    { word: "planet (n)", meaning: "سیاره", lesson: 1, lessonLabel: "درس اول", examples: [], examplesFa: [] },
    { word: "forest (n)", meaning: "جنگل", lesson: 1, lessonLabel: "درس اول", examples: [], examplesFa: [] },
  ];
  return {
    vocab: {
      lessons: [{ lesson: 1, label: "درس اول" }],
      all: words,
      ofLesson: (l: number) => (l === 1 ? words : []),
    },
    sentences: [
      { en: "Rangers protect the forest from fire.", fa: "محیط‌بانان جنگل را از آتش محافظت می‌کنند.", lesson: 1 },
    ],
  };
}

describe("cloze engine", () => {
  it("strips parenthetical grammar markers in toBase and counts words", () => {
    assert.equal(toBase("protect (v, n)"), "protect");
    assert.equal(wordCount("  We   must protect nature. "), 4);
  });

  it("builds cloze items with BLANK and valid distractors", () => {
    const data = makeFakeClozeData();
    const items = buildPool(data, ALL_LESSONS, 4);
    assert.equal(items.length, 2);
    for (const item of items) {
      assert.ok(item.sentence.includes(BLANK));
      assert.equal(item.options.length, 4);
      assert.ok(item.options.includes(item.answer));
    }
  });

  it("validates AI question shape and converts to ClozeItem", () => {
    const valid = {
      sentence: `Humans live on ${BLANK} Earth.`,
      blank: "planet",
      options: ["planet", "protect", "destroy", "forest"],
      translation: "انسان‌ها روی سیارهٔ زمین زندگی می‌کنند.",
    };
    assert.equal(isAiQuestionShape(valid), true);
    assert.equal(isAiQuestionShape({ ...valid, sentence: "No blank here" }), false);
    assert.equal(isAiQuestionShape({ ...valid, options: ["planet", "planet", "destroy", "forest"] }), false);

    const data = makeFakeClozeData();
    const converted = aiQuestionsToCloze([valid], data, 1, 3);
    assert.equal(converted.length, 1);
    assert.equal(converted[0]!.answer, "planet");
    assert.equal(converted[0]!.rawWord, "planet (n)");
    assert.equal(converted[0]!.options.length, 3);
    assert.equal(converted[0]!.source, "ai");
  });

  it("builds attempt detail and calculates stars accurately", () => {
    const deck = [
      { sentence: "", fa: "", answer: "protect", rawWord: "protect (v)", options: [], lesson: 1, lessonLabel: "درس ۱" },
      { sentence: "", fa: "", answer: "planet", rawWord: "planet (n)", options: [], lesson: 1, lessonLabel: "درس ۱" },
    ];
    const detail = buildClozeAttemptDetail(
      deck,
      [{ word: "planet (n)", meaning: "سیاره", picked: "forest" }],
      "hard",
    );
    assert.deepEqual(detail, [
      { word: "protect (v)", ok: true, level: "hard" },
      { word: "planet (n)", ok: false, level: "hard" },
    ]);
    assert.equal(calcClozeStars(9, 10), 3);
    assert.equal(calcClozeStars(6, 10), 2);
    assert.equal(calcClozeStars(5, 10), 1);
  });
});
