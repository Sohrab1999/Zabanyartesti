import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  buildKeyStatusMap,
  buildWordlePools,
  evaluateGuess,
  infiniteScopeOf,
  pickDailyWord,
  pickInfiniteWord,
  resolveInfiniteLevel,
} from "./wordle-engine";

const WORDLE_DIR = path.resolve(process.cwd(), "src/components/book/games/wordle");

describe("wordle-engine pure domain contracts (TASK-005)", () => {
  it("stays strictly pure (no React/DOM imports) and within 160 lines", () => {
    const src = fs.readFileSync(path.join(WORDLE_DIR, "wordle-engine.ts"), "utf8");
    const lines = src.replace(/\n$/, "").split("\n").length;
    assert.ok(lines <= 160, `wordle-engine.ts has ${lines} lines (max 160)`);
    assert.doesNotMatch(src, /from\s+["']react["']/);
    assert.doesNotMatch(src, /\b(window|document)\./);
    assert.match(src, /smartPick/);
  });

  it("builds deduplicated sorted 4/5/6-letter pools with O(1) entry maps", () => {
    const vocab = [
      { word: "Earth", meaning: "زمین" },
      { word: "earth", meaning: "تکراری" },
      { word: "Apple", meaning: "سیب" },
      { word: "Tree", meaning: "درخت" },
      { word: "Planet", meaning: "سیاره" },
      { word: "don't", meaning: "نامعتبر" },
      { word: "go", meaning: "کوتاه" },
    ];
    const pools = buildWordlePools(vocab);
    assert.deepEqual(pools.byLen[4].map((w) => w.word), ["Tree"]);
    assert.deepEqual(pools.byLen[5].map((w) => w.word), ["Apple", "Earth"]);
    assert.deepEqual(pools.byLen[6].map((w) => w.word), ["Planet"]);
    assert.equal(pools.entryByLen[5].get("earth")?.meaning, "زمین");
    assert.equal(pools.entryByLen[5].has("apple"), true);
    assert.equal(pools.entryByLen[5].has("don't"), false);
  });

  it("picks deterministic daily words and resolves infinite fallback levels", () => {
    const pool5 = ["apple", "drink", "earth", "plant", "tiger"].map((word) => ({ word }));
    const a = pickDailyWord(pool5, "vision-one", "2026-12-04");
    const b = pickDailyWord(pool5, "vision-one", "2026-12-04");
    assert.equal(a, b);
    assert.ok(pool5.some((w) => w.word === a));
    assert.equal(pickDailyWord([], "vision-one", "2026-12-04"), "");

    const ten = Array.from({ length: 10 }, (_, i) => i);
    assert.deepEqual(
      resolveInfiniteLevel(4, { 4: [1, 2], 5: ten, 6: [] }),
      { len: 5, fellBack: true, ok: true },
    );
    assert.deepEqual(
      resolveInfiniteLevel(6, { 4: [], 5: ten, 6: ten }),
      { len: 6, fellBack: false, ok: true },
    );
    assert.deepEqual(
      resolveInfiniteLevel(4, { 4: [1], 5: [1, 2], 6: [] }),
      { len: 5, fellBack: true, ok: false },
    );
  });

  it("uses smartPick and never repeats words until the pool is exhausted (and avoids immediate repeat on wrap-around)", () => {
    const pool = ["apple", "drink", "earth", "plant", "tiger"].map((word) => ({ word }));
    let recent: string[] = [];
    const firstCycle: string[] = [];
    for (let i = 0; i < pool.length; i++) {
      const res = pickInfiniteWord(pool, recent);
      assert.ok(res.word.length === 5);
      assert.ok(!firstCycle.includes(res.word), `duplicate before pool exhausted: ${res.word}`);
      firstCycle.push(res.word);
      recent = res.nextRecent;
    }
    assert.equal(new Set(firstCycle).size, pool.length);

    // Wrap-around round: must NOT immediately repeat the last word of firstCycle
    const lastOfFirst = firstCycle[firstCycle.length - 1]!;
    const wrapped = pickInfiniteWord(pool, recent);
    assert.notEqual(wrapped.word, lastOfFirst);
    assert.deepEqual(wrapped.nextRecent, [wrapped.word]);
  });

  it("computes highest-priority keyboard verdict map, guess evaluation, and infinite scope keys", () => {
    const map = buildKeyStatusMap(["erase", "speed"], "speed", 5);
    assert.equal(map.get("s"), "correct");
    assert.equal(map.get("p"), "correct");
    assert.equal(map.get("e"), "correct");
    assert.equal(map.get("d"), "correct");
    assert.equal(map.get("r"), "absent");
    assert.equal(map.get("a"), "absent");

    const miss = evaluateGuess("erase", "speed", 5, 0);
    assert.equal(miss.win, false);
    assert.equal(miss.finished, false);
    assert.equal(miss.greens, 0);
    assert.equal(miss.yellows, 3);
    assert.equal(miss.absent, 2);

    const win = evaluateGuess("speed", "speed", 5, 1);
    assert.equal(win.win, true);
    assert.equal(win.finished, true);
    assert.equal(win.rowsUsed, 2);

    assert.equal(infiniteScopeOf(4), "infinite:4");
    assert.equal(infiniteScopeOf(5), "infinite");
    assert.equal(infiniteScopeOf(6), "infinite:6");
  });

  it("fixes the inaccurate judgeVerdicts example comment in helpers.ts (QUAL-003)", () => {
    const helpersSrc = fs.readFileSync(path.join(WORDLE_DIR, "helpers.ts"), "utf8");
    assert.doesNotMatch(helpersSrc, /Eسبز، Rخاکستری، Aخاکستری، Sسبز/);
    assert.match(helpersSrc, /Eزرد، Rخاکستری، Aخاکستری، Sزرد، Eزرد/);
  });

  it("decouples TUTORIAL_STEPS, removes dead useHintCoach wiring, and keeps every wordle file <= 165 lines (TASK-006 / M2)", () => {
    const setupSrc = fs.readFileSync(path.join(WORDLE_DIR, "setup-panel.tsx"), "utf8");
    const playingSrc = fs.readFileSync(path.join(WORDLE_DIR, "playing-view.tsx"), "utf8");
    const doneSrc = fs.readFileSync(path.join(WORDLE_DIR, "done-view.tsx"), "utf8");
    const tutorialSrc = fs.readFileSync(path.join(WORDLE_DIR, "tutorial-steps.tsx"), "utf8");

    assert.match(tutorialSrc, /export const TUTORIAL_STEPS/);
    assert.match(setupSrc, /from ["']\.\/tutorial-steps["']/);
    assert.match(playingSrc, /from ["']\.\/tutorial-steps["']/);
    assert.match(doneSrc, /from ["']\.\/tutorial-steps["']/);
    assert.doesNotMatch(playingSrc, /from ["']\.\/setup-panel["']/);
    assert.doesNotMatch(doneSrc, /from ["']\.\/setup-panel["']/);

    for (const file of fs.readdirSync(WORDLE_DIR)) {
      if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
      const src = fs.readFileSync(path.join(WORDLE_DIR, file), "utf8");
      const lines = src.replace(/\n$/, "").split("\n").length;
      assert.ok(lines <= 165, `${file} has ${lines} lines (Milestone M2 max 165)`);
      if (!file.endsWith(".test.ts")) {
        assert.doesNotMatch(src, /useHintCoach|hint-coach|hintRef/, `${file} still contains dead hint-coach wiring`);
      }
    }
  });
});
