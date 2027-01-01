import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildMemoryDeck,
  describeCardFace,
  filterVisualVocabPool,
} from "../memory/engine";
import { calcVisualHintBlurPx } from "../hangman/engine";

describe("تست واحد واژگان تصویری بازی‌ها (فاز ۶ — گام ۶-۴)", () => {
  const samplePool = [
    { word: "tiger", meaning: "ببر" },
    { word: "forest", meaning: "جنگل" },
    { word: "protect", meaning: "محافظت کردن" },
    { word: "12345-no-image", meaning: "عبارت فرضی فاقد تصویر" },
  ];

  it("۱. فیلتر کردن صحیح واژگان دارای تصویر در filterVisualVocabPool", () => {
    const visualOnly = filterVisualVocabPool(samplePool);
    const words = visualOnly.map((w) => w.word);

    assert.ok(words.includes("tiger"));
    assert.ok(words.includes("forest"));
    assert.ok(words.includes("protect"));
    assert.ok(!words.includes("12345-no-image"));
  });

  it("۲. ساخت کارت‌های تصویری در حالت en-img و Fallback خودکار به متن فارسی برای واژگان فاقد تصویر", () => {
    const deck = buildMemoryDeck(samplePool, "en-img");
    assert.equal(deck.length, samplePool.length * 2);

    const tigerPair = deck.filter((c) => c.word === "tiger");
    assert.equal(tigerPair.length, 2);
    assert.ok(tigerPair.some((c) => c.side === "en"));
    const tigerImgCard = tigerPair.find((c) => c.side === "img");
    assert.ok(tigerImgCard);
    assert.ok(tigerImgCard.imageUrl?.endsWith("/thumb/tiger.webp"));

    const fallbackPair = deck.filter((c) => c.word === "12345-no-image");
    assert.equal(fallbackPair.length, 2);
    assert.ok(fallbackPair.some((c) => c.side === "en"));
    assert.ok(fallbackPair.some((c) => c.side === "fa" && !c.imageUrl));
  });

  it("۳. ساخت کارت‌های متنی استاندارد در حالت en-fa حتی برای واژگان دارای تصویر", () => {
    const deck = buildMemoryDeck(samplePool.slice(0, 2), "en-fa");
    assert.equal(deck.length, 4);
    assert.ok(deck.every((c) => c.side === "en" || c.side === "fa"));
    assert.ok(deck.every((c) => c.imageUrl === undefined));
  });

  it("۴. تولید برچسب دسترس‌پذیری فارسی برای کارت‌های انگلیسی، فارسی و تصویری", () => {
    assert.equal(
      describeCardFace({ id: 0, side: "en", word: "tiger", meaning: "ببر" }),
      "واژه tiger",
    );
    assert.equal(
      describeCardFace({ id: 1, side: "fa", word: "tiger", meaning: "ببر" }),
      "معنی ببر",
    );
    assert.equal(
      describeCardFace({ id: 2, side: "img", word: "tiger", meaning: "ببر", imageUrl: "/thumb/tiger.webp" }),
      "تصویر (ببر)",
    );
  });

  it("۵. محاسبهٔ تدریجی رفع تاری تصویر راهنما در بازی دارباز (calcVisualHintBlurPx)", () => {
    const startState = calcVisualHintBlurPx("TIGER", [], null);
    assert.equal(startState.revealRatio, 0);
    assert.equal(startState.blurPx, 14);

    const midState = calcVisualHintBlurPx("BOOK", ["B", "K"], null);
    assert.ok(midState.revealRatio > 0.6 && midState.revealRatio < 0.7);
    assert.ok(midState.blurPx < 14 && midState.blurPx > 0);

    const solvedByLetters = calcVisualHintBlurPx("CAT", ["C", "A", "T"], null);
    assert.equal(solvedByLetters.revealRatio, 1);
    assert.equal(solvedByLetters.blurPx, 0);

    const endedRound = calcVisualHintBlurPx("ELEPHANT", ["E"], false);
    assert.equal(endedRound.revealRatio, 1);
    assert.equal(endedRound.blurPx, 0);
  });
});
