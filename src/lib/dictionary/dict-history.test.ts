import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pushHistoryWord, pushLookupBackStack, sliceHistoryToIndex } from "./dict-history";

describe("فاز ۳ — ناوبری زنجیره‌ای، پشتهٔ بازگشت و مسیر مرور", () => {
  it("pushHistoryWord زنجیرهٔ واژه‌ها را بدون تکرار متوالی و بدون چرخه نگه می‌دارد", () => {
    let trail: string[] = [];
    trail = pushHistoryWord(trail, "come");
    trail = pushHistoryWord(trail, "come");
    trail = pushHistoryWord(trail, "arrive");
    trail = pushHistoryWord(trail, "reach");
    assert.deepEqual(trail, ["come", "arrive", "reach"]);

    // کلیک روی واژهٔ قبلی در چرخه مسیر را تا همان نقطه کوتاه می‌کند
    trail = pushHistoryWord(trail, "Arrive");
    assert.deepEqual(trail, ["come", "arrive"]);

    assert.deepEqual(sliceHistoryToIndex(["come", "arrive", "reach"], 0), ["come"]);
    assert.deepEqual(sliceHistoryToIndex(["come", "arrive", "reach"], 1), ["come", "arrive"]);
  });

  it("pushHistoryWord سقف طول مسیر مرور را رعایت می‌کند", () => {
    let trail: string[] = [];
    for (const w of ["w1", "w2", "w3", "w4", "w5"]) trail = pushHistoryWord(trail, w, 3);
    assert.deepEqual(trail, ["w3", "w4", "w5"]);
  });

  it("pushLookupBackStack موقعیت دقیق segIndex را در پشته حفظ می‌کند", () => {
    const root = { hit: { word: "protect" }, segIndex: 4 };
    const hop1 = { hit: { word: "save" }, segIndex: undefined };
    let stack: Array<{ hit: { word: string }; segIndex?: number }> = [];
    stack = pushLookupBackStack(stack, root);
    stack = pushLookupBackStack(stack, root); // تکراری نادیده گرفته شود
    stack = pushLookupBackStack(stack, hop1);

    assert.equal(stack.length, 2);
    assert.equal(stack[0]?.hit.word, "protect");
    assert.equal(stack[0]?.segIndex, 4);
    assert.equal(stack[1]?.hit.word, "save");
  });

  it("اتصال‌های فاز ۳ در فایل‌های اصلی برقرار هستند", () => {
    const lookupSrc = readFileSync("src/components/book/word-lookup.tsx", "utf8");
    const headerSrc = readFileSync("src/components/book/lookup/lookup-popover-header.tsx", "utf8");
    const dictViewSrc = readFileSync("src/components/book/dictionary-view.tsx", "utf8");
    const cardBackSrc = readFileSync("src/components/book/flashcard/flashcard-context-back.tsx", "utf8");
    const dataHookSrc = readFileSync("src/components/book/lookup/use-lookup-popover-data.ts", "utf8");

    assert.ok(lookupSrc.includes("onGoBack") && lookupSrc.includes("backWord"));
    assert.ok(headerSrc.includes("بازگشت به") && headerSrc.includes("onGoBack"));
    assert.ok(dictViewSrc.includes("<DictBreadcrumbs"));
    assert.ok(dataHookSrc.includes("usePinSentenceNote") && dataHookSrc.includes("seedReviewFromQuiz"));
    assert.ok(cardBackSrc.includes("useWordNoteRow") && cardBackSrc.includes("یادداشت و جملهٔ ذخیره‌شده"));
  });
});
