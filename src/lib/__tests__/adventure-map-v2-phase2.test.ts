import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { VocabEntry } from "@/data/types";
import { mergeProgressValue } from "@/lib/account-sync-merge";
import { isAdventureProgressKey, mergeAdventureProgressObjects } from "@/lib/adventure-progress-merge";
import { advanceBossWave, advanceScrambleWord, buildBossChallenge } from "@/components/book/games/adventure-map/boss-builder";
import { buildStageChallenge, generateStageOrder, stageDifficulty } from "@/components/book/games/adventure-map/engine";
import { mergeUniqueWords, orderOf, stageTypeAt } from "@/components/book/games/adventure-map/helpers";
import { applyStageHint } from "@/components/book/games/adventure-map/hint-logic";
import type { AdventureProgress } from "@/components/book/games/adventure-map/types";

const LARGE_POOL: VocabEntry[] = [
  { word: "apple", meaning: "سیب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "book", meaning: "کتاب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "water", meaning: "آب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "mountain", meaning: "کوه", lesson: 1, lessonLabel: "درس ۱" },
  { word: "forest", meaning: "جنگل", lesson: 1, lessonLabel: "درس ۱" },
  { word: "bridge", meaning: "پل", lesson: 1, lessonLabel: "درس ۱" },
  { word: "river", meaning: "رودخانه", lesson: 1, lessonLabel: "درس ۱" },
  { word: "garden", meaning: "باغ", lesson: 1, lessonLabel: "درس ۱" },
  { word: "window", meaning: "پنجره", lesson: 1, lessonLabel: "درس ۱" },
  { word: "planet", meaning: "سیاره", lesson: 1, lessonLabel: "درس ۱" },
];

const SMALL_POOL = LARGE_POOL.slice(0, 4);

describe("فاز ۲ — نقشه ماجراجویی نسل دوم (خوان آخر، پلکان دشواری، همگام‌سازی و ماندگاری واژگان)", () => {
  it("۲.۱ — ادغام واژگان دیده‌شده/خطاشده بدون تکرار است و ترتیب ذخیره‌های قدیمی در مرحلهٔ ۸ به خوان آخر (۴) ارتقا می‌یابد", () => {
    assert.deepEqual(mergeUniqueWords(["apple", "book"], ["book", "water", "  "]), ["apple", "book", "water"]);
    const legacy: AdventureProgress = {
      stars: [3, 2, 0, 0, 0, 0, 0, 0],
      done: [true, true, false, false, false, false, false, false],
      order: [0, 1, 2, 3, 0, 1, 2, 3],
    };
    assert.equal(orderOf(legacy)[7], 4);
    assert.equal(stageTypeAt(legacy, 7), 4);
  });

  it("۲.۲ — کلید visionone:adventure:* در همگام‌سازی/پشتیبان بدون ریزش ادغام می‌شود (Math.max ستاره، || done، اجتماع واژگان و مهاجرت chrono_sand)", () => {
    const key = "visionone:adventure:vision-one:all";
    assert.equal(isAdventureProgressKey(key), true);
    assert.equal(isAdventureProgressKey("visionone:srs:v1"), false);

    const local = {
      stars: [3, 1, 0, 0, 0, 0, 0, 0],
      done: [true, true, false, false, false, false, false, false],
      order: [0, 1, 2, 3, 1, 0, 2, 4],
      relics: ["shield_charm"],
      usedWordIds: ["apple", "book"],
      missedWordIds: ["book"],
    };
    const remote = {
      stars: [2, 3, 2, 0, 0, 0, 0, 0],
      done: [true, true, true, false, false, false, false, false],
      order: [2, 0, 1, 3, 0, 2, 1, 4],
      relics: ["chrono_sand"],
      usedWordIds: ["book", "water"],
      missedWordIds: ["water"],
    };

    const merged = mergeAdventureProgressObjects(local, remote);
    assert.deepEqual(merged.stars, [3, 3, 2, 0, 0, 0, 0, 0]);
    assert.deepEqual(merged.done, [true, true, true, false, false, false, false, false]);
    assert.deepEqual(merged.order, remote.order);
    assert.deepEqual(merged.usedWordIds, ["apple", "book", "water"]);
    assert.deepEqual(merged.missedWordIds, ["book", "water"]);
    assert.ok(Array.isArray(merged.relics));
    const mergedRelics = merged.relics as string[];
    assert.deepEqual(mergedRelics, ["hint_compass", "shield_charm"]);

    const viaSync = JSON.parse(mergeProgressValue(key, JSON.stringify(local), JSON.stringify(remote))) as AdventureProgress;
    assert.deepEqual(viaSync.stars, [3, 3, 2, 0, 0, 0, 0, 0]);
    assert.equal(viaSync.done[2], true);
  });

  it("۲.۳ — پلکان دشواری مراحل ۱–۳ (۳ جفت، ۳ آزمون، ۱ املا) و مراحل ۴–۷ (۴ جفت، ۴ آزمون، ۲ املا با spellQueue) واقعی است", () => {
    assert.deepEqual(stageDifficulty(0), { quizCount: 3, matchPairs: 3, spellCount: 1 });
    assert.deepEqual(stageDifficulty(4), { quizCount: 4, matchPairs: 4, spellCount: 2 });

    const qEarly = buildStageChallenge({ idx: 1, type: 0, pool: LARGE_POOL, usedWords: new Set() });
    const qLate = buildStageChallenge({ idx: 4, type: 0, pool: LARGE_POOL, usedWords: new Set() });
    assert.equal(qEarly.ok && qEarly.state.questions.length, 3);
    assert.equal(qLate.ok && qLate.state.questions.length, 4);

    const mEarly = buildStageChallenge({ idx: 0, type: 2, pool: LARGE_POOL, usedWords: new Set() });
    const mLate = buildStageChallenge({ idx: 5, type: 2, pool: LARGE_POOL, usedWords: new Set() });
    assert.equal(mEarly.ok && mEarly.state.cards.length, 6);
    assert.equal(mLate.ok && mLate.state.cards.length, 8);

    const sEarly = buildStageChallenge({ idx: 2, type: 1, pool: LARGE_POOL, usedWords: new Set() });
    const sLate = buildStageChallenge({ idx: 4, type: 1, pool: LARGE_POOL, usedWords: new Set() });
    assert.equal(sEarly.ok && sEarly.state.spellQueue?.length, 1);
    assert.equal(sLate.ok && sLate.state.spellQueue?.length, 2);
    if (sLate.ok) {
      const nextWordState = advanceScrambleWord(sLate.state);
      assert.equal(nextWordState.spellIdx, 1);
      assert.equal(nextWordState.word, sLate.state.spellQueue![1].word);
      assert.notEqual(nextWordState.word, sLate.state.word);
    }
  });

  it("۲.۴ — «خوان آخر» (مرحلهٔ ۸) سه‌موجی است، واژگان خطاشده را در اولویت می‌گذارد و با درس ۴واژه‌ای بدون خطا کار می‌کند", () => {
    const order = generateStageOrder();
    assert.equal(order[7], 4);

    const missed = new Set(["mountain", "bridge"]);
    const built = buildBossChallenge({ idx: 7, pool: LARGE_POOL, usedWords: new Set(["apple"]), missedWords: missed });
    assert.equal(built.ok, true);
    if (!built.ok) return;

    assert.equal(built.state.type, 4);
    assert.equal(built.state.boss?.wave, 0);
    assert.equal(built.state.boss?.totalWaves, 3);
    assert.ok(built.consumedWords.includes("mountain") && built.consumedWords.includes("bridge"));

    const hintW0 = applyStageHint(built.state);
    assert.equal(hintW0.applied, true);
    assert.equal(hintW0.next.saidIds.length, 1);

    const wave1 = advanceBossWave(built.state);
    assert.equal(wave1.boss?.wave, 1);
    assert.equal(wave1.cards.length, 6);
    const hintW1 = applyStageHint({ ...wave1, hintUsed: false });
    assert.equal(hintW1.applied, true);
    assert.equal(hintW1.next.hintPairIds?.length, 2);

    const wave2 = advanceBossWave(wave1);
    assert.equal(wave2.boss?.wave, 2);
    assert.equal(wave2.questions.length, 2);
    const hintW2 = applyStageHint({ ...wave2, hintUsed: false });
    assert.equal(hintW2.applied, true);
    assert.equal(hintW2.next.eliminatedOptions?.length, 1);

    const smallBuilt = buildBossChallenge({ idx: 7, pool: SMALL_POOL, usedWords: new Set() });
    assert.equal(smallBuilt.ok, true);
    if (smallBuilt.ok) {
      assert.equal(smallBuilt.state.boss?.matchCards.length, 6);
      assert.equal(smallBuilt.state.boss?.quizQuestions.length, 2);
    }
  });

  it("۲.۵ — سقف معماری: همهٔ فایل‌های ساخته‌شده یا ویرایش‌شدهٔ فاز ۲ حداکثر ۲۰۰ خط دارند", () => {
    const files = [
      "src/lib/adventure-progress-merge.ts",
      "src/lib/account-sync-merge.ts",
      "src/components/book/games/adventure-map/types.ts",
      "src/components/book/games/adventure-map/helpers.ts",
      "src/components/book/games/adventure-map/boss-builder.ts",
      "src/components/book/games/adventure-map/engine.ts",
      "src/components/book/games/adventure-map/hint-logic.ts",
      "src/components/book/games/adventure-map/use-adventure-game.ts",
      "src/components/book/games/adventure-map/use-adventure-actions.ts",
      "src/components/book/games/adventure-map/challenges/boss-stage.tsx",
      "src/components/book/games/adventure-map/challenge-view.tsx",
      "src/components/book/games/adventure-map/stage-map.tsx",
    ];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split(/\r?\n/).length;
      assert.ok(lines <= 200, `${rel} از سقف ۲۰۰ خط عبور کرد (${lines} خط)`);
    }
  });
});
