import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ALL_LESSONS,
  buildPool,
  burnsSentenceRecord,
  calcSentenceStars,
  findHintTileId,
  isSolved,
  makeScrambledTiles,
  selectPoolInfo,
  sentenceKeyOf,
  swapSlots,
  type SentenceSourceData,
} from "./engine";

function makeFakeBookData(shortLesson2 = false): SentenceSourceData {
  const l1Vocab = [
    {
      word: "protect",
      meaning: "محافظت کردن",
      lesson: 1,
      examples: [
        "We must protect nature every single day.",
        "People can protect wild animals in forests.",
        "They always protect the young trees carefully.",
        "Good rangers protect the national park area.",
      ],
      examplesFa: [
        "ما باید هر روز از طبیعت محافظت کنیم.",
        "مردم می‌توانند از حیوانات وحشی در جنگل‌ها محافظت کنند.",
        "آن‌ها همیشه با دقت از درختان جوان محافظت می‌کنند.",
        "محیط‌بانان خوب از منطقهٔ پارک ملی محافظت می‌کنند.",
      ],
    },
  ];
  const l2Vocab = [
    {
      word: "blood",
      meaning: "خون",
      lesson: 2,
      examples: shortLesson2
        ? ["Red blood flows.", "The heart pumps blood."]
        : ["The human heart pumps blood around the body."],
      examplesFa: ["خون قرمز جریان دارد.", "قلب خون پمپاژ می‌کند."],
    },
  ];
  return {
    vocab: {
      all: [...l1Vocab, ...l2Vocab],
      ofLesson: (l: number) => (l === 1 ? l1Vocab : l === 2 ? l2Vocab : []),
    },
    sentences: [
      { en: "Saving nature is saving our own future.", fa: "حفظ طبیعت حفظ آیندهٔ خود ماست.", lesson: 1 },
    ],
    proverbs: [
      { en: "Actions speak louder than words every time.", fa: "عمل از حرف رساتر است." },
    ],
  };
}

describe("sentence-builder engine", () => {
  it("normalizes sentence keys to lowercase trimmed strings", () => {
    assert.equal(sentenceKeyOf({ en: "  Hello World!  " }), "hello world!");
  });

  it("builds pool respecting word count bounds and lesson filters", () => {
    const data = makeFakeBookData(false);
    const l1 = buildPool(data, 1);
    assert.equal(l1.length, 5);
    assert.ok(l1.every((item) => item.lesson === 1));
    assert.ok(l1.every((item) => item.words.length >= 4 && item.words.length <= 10));

    const all = buildPool(data, ALL_LESSONS);
    assert.ok(all.some((item) => item.kind === "proverb"));
    assert.equal(all.length, 7);
  });

  it("widens word count range when normal pool has fewer than WIDEN_THRESHOLD items", () => {
    const data = makeFakeBookData(true);
    const info = selectPoolInfo(data, 2);
    assert.equal(info.widened, true);
    assert.equal(info.pool.length, 2);
    assert.ok(info.pool.some((x) => x.words.length === 3));
  });

  it("creates scrambled tiles that never match the original sentence order", () => {
    const words = ["We", "love", "nature", "always"];
    const tiles = makeScrambledTiles(words, () => 0.99);
    assert.equal(tiles.length, 4);
    assert.notDeepEqual(tiles.map((t) => t.word), words);
  });

  it("checks solved state accurately including duplicate words", () => {
    const target = ["the", "cat", "saw", "the", "dog"];
    const tiles = target.map((word, id) => ({ id, word }));
    assert.equal(isSolved([3, 1, 2, 0, 4], tiles, target), true);
    assert.equal(isSolved([0, 1, 2, 3, null], tiles, target), false);
    assert.equal(isSolved([1, 0, 2, 3, 4], tiles, target), false);
  });

  it("swaps adjacent slots and returns null on out-of-bounds or double-empty slots", () => {
    assert.equal(swapSlots([1, 2, 3], 0, -1), null);
    assert.equal(swapSlots([null, null, 3], 0, 1), null);
    assert.deepEqual(swapSlots([10, 20, null], 0, 1), [20, 10, null]);
  });

  it("finds unused matching tile for hint and calculates stars/record burn", () => {
    const words = ["a", "good", "a", "day"];
    const tiles = words.map((word, id) => ({ id, word }));
    const nextId = findHintTileId([0, 1, null, null], tiles, words, 2);
    assert.equal(nextId, 2);
    assert.equal(calcSentenceStars(5, 5, 0), 3);
    assert.equal(calcSentenceStars(3, 5, 2), 2);
    assert.equal(calcSentenceStars(1, 5, 4), 1);
    assert.equal(burnsSentenceRecord(1, 1.5), true);
    assert.equal(burnsSentenceRecord(1, 1), false);
  });
});
