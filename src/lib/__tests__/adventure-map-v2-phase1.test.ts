import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { VocabEntry } from "@/data/types";
import { buildStageChallenge } from "../../components/book/games/adventure-map/engine";
import { applyStageHint } from "../../components/book/games/adventure-map/hint-logic";
import {
  RELICS_CATALOG,
  detectUnlockedRelicSlot,
  normalizeRelicIds,
} from "../../components/book/games/adventure-map/relics";
import {
  FIRST_CLEAR_BASE_XP,
  FIRST_CLEAR_PER_STAR_XP,
  FULL_CAMPAIGN_BONUS_XP,
  REPLAY_STAR_UPGRADE_XP,
  canStartStage,
  computeStageCompletionUpdate,
} from "../../components/book/games/adventure-map/rewards";
import type { AdventureProgress } from "../../components/book/games/adventure-map/types";

const POOL: VocabEntry[] = [
  { word: "apple", meaning: "سیب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "book", meaning: "کتاب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "water", meaning: "آب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "forest", meaning: "جنگل", lesson: 1, lessonLabel: "درس ۱" },
  { word: "river", meaning: "رودخانه", lesson: 1, lessonLabel: "درس ۱" },
];

function makeProgress(doneCount: number, starVal = 2): AdventureProgress {
  const done = Array.from({ length: 8 }, (_, i) => i < doneCount);
  const stars = Array.from({ length: 8 }, (_, i) => (i < doneCount ? starVal : 0));
  return { stars, done, order: [0, 1, 2, 3, 0, 1, 2, 3], relics: ["shield_charm"] };
}

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), "src", relPath), "utf8");
}

describe("فاز ۱ نسل دوم نقشه ماجراجویی — بازپخش، قطب‌نمای سرنخ، XP و ایمنی ریست", () => {
  it("۱.۱ بازپخش مراحل فتح‌شده مجاز است و بیشینهٔ ستاره (Math.max) هرگز کاهش نمی‌یابد", () => {
    const progress = makeProgress(3, 3);
    assert.equal(canStartStage(0, progress.done), true);
    assert.equal(canStartStage(2, progress.done), true);
    assert.equal(canStartStage(3, progress.done), true);
    assert.equal(canStartStage(4, progress.done), false);

    const replayWorse = computeStageCompletionUpdate(progress, 1, 1);
    assert.equal(replayWorse.bestStarsForStage, 3);
    assert.equal(replayWorse.nextProgress.stars[1], 3);
    assert.equal(replayWorse.xpGained, 0, "بازپخش بدون ارتقای ستاره نباید XP تکراری بدهد");

    const lowStar = makeProgress(2, 1);
    const replayBetter = computeStageCompletionUpdate(lowStar, 0, 3);
    assert.equal(replayBetter.bestStarsForStage, 3);
    assert.equal(replayBetter.xpGained, 2 * REPLAY_STAR_UPGRADE_XP);
  });

  it("۱.۳ و ۱.۵ تشخیص بازشدن جایگاه یادگار در مراحل ۳ و ۶ و محاسبهٔ XP مرحله‌ای + پاداش پایان کمپین", () => {
    assert.equal(detectUnlockedRelicSlot(2, 3), 2);
    assert.equal(detectUnlockedRelicSlot(3, 3), null);
    assert.equal(detectUnlockedRelicSlot(5, 6), 3);

    const stage3 = computeStageCompletionUpdate(makeProgress(2, 2), 2, 3);
    assert.equal(stage3.unlockedSlot, 2);
    assert.equal(stage3.xpGained, FIRST_CLEAR_BASE_XP + 3 * FIRST_CLEAR_PER_STAR_XP);

    const stage8 = computeStageCompletionUpdate(makeProgress(7, 2), 7, 2);
    assert.equal(stage8.newlyAllDone, true);
    assert.equal(
      stage8.xpGained,
      FIRST_CLEAR_BASE_XP + 2 * FIRST_CLEAR_PER_STAR_XP + FULL_CAMPAIGN_BONUS_XP,
    );
  });

  it("۱.۴ مهاجرت خودکار chrono_sand به hint_compass و حذف chrono_sand از کاتالوگ", () => {
    assert.equal(RELICS_CATALOG.some((r) => (r.id as string) === "chrono_sand"), false);
    assert.equal(RELICS_CATALOG.some((r) => r.id === "hint_compass"), true);
    assert.deepEqual(normalizeRelicIds(["chrono_sand", "shield_charm"]), ["hint_compass", "shield_charm"]);
    assert.deepEqual(normalizeRelicIds(["chrono_sand", "hint_compass"]), ["hint_compass"]);
  });

  it("۱.۴ قطب‌نمای سرنخ در هر ۴ نوع چالش اثر واقعی دارد و فقط یک‌بار مصرف می‌شود", () => {
    // آزمون (type 0): یک گزینهٔ غلط حذف می‌شود
    const quiz = buildStageChallenge({ idx: 0, type: 0, pool: POOL, usedWords: new Set() });
    assert.equal(quiz.ok, true);
    if (quiz.ok) {
      const r1 = applyStageHint(quiz.state);
      assert.equal(r1.applied, true);
      assert.equal(r1.next.hintUsed, true);
      assert.equal(r1.next.eliminatedOptions?.length, 1);
      assert.notEqual(r1.next.eliminatedOptions?.[0], quiz.state.questions[0].answer);
      assert.equal(applyStageHint(r1.next).applied, false, "دوبار قابل مصرف نیست");
    }

    // حروف جابه‌جا (type 1): حرف اول درست در خانهٔ ۰ قرار می‌گیرد
    const spell = buildStageChallenge({ idx: 1, type: 1, pool: POOL, usedWords: new Set() });
    assert.equal(spell.ok, true);
    if (spell.ok) {
      const r1 = applyStageHint(spell.state);
      assert.equal(r1.applied, true);
      const placedId = r1.next.slots[0];
      assert.notEqual(placedId, null);
      const placedLetter = r1.next.tiles.find((t) => t.id === placedId)?.letter;
      assert.equal(placedLetter, spell.state.word[0]);
    }

    // جفت‌سازی (type 2): یک جفت هم‌معنی روشن می‌شود
    const match = buildStageChallenge({ idx: 2, type: 2, pool: POOL, usedWords: new Set() });
    assert.equal(match.ok, true);
    if (match.ok) {
      const r1 = applyStageHint(match.state);
      assert.equal(r1.applied, true);
      assert.equal(r1.next.hintPairIds?.length, 2);
      const [idA, idB] = r1.next.hintPairIds ?? [];
      const cardA = match.state.cards.find((c) => c.id === idA);
      const cardB = match.state.cards.find((c) => c.id === idB);
      assert.ok(cardA && cardB);
      assert.equal(cardA.word, cardB.word);
      assert.notEqual(cardA.side, cardB.side);
    }

    // شنیداری (type 3): یک گزینهٔ غلط خط می‌خورد بدون افزایش خطا
    const listen = buildStageChallenge({ idx: 3, type: 3, pool: POOL, usedWords: new Set() });
    assert.equal(listen.ok, true);
    if (listen.ok) {
      const r1 = applyStageHint(listen.state);
      assert.equal(r1.applied, true);
      assert.equal(r1.next.errors, 0);
      assert.equal(r1.next.saidIds.length, 1);
      assert.notEqual(r1.next.saidIds[0], listen.state.questions[0].answer);
    }
  });

  it("۱.۲، ۱.۳ و سقف ۲۰۰ خط — قراردادهای UI و معماری ماژولار برقرار است", () => {
    const setupSrc = readRel("components/book/games/adventure-map/setup-panel.tsx");
    const doneSrc = readRel("components/book/games/adventure-map/done-view.tsx");
    const stageResultSrc = readRel("components/book/games/adventure-map/stage-result-view.tsx");

    assert.match(setupSrc, /ResetConfirmDialog/);
    assert.match(doneSrc, /ResetConfirmDialog/);
    assert.match(stageResultSrc, /gameName="نقشه ماجراجویی"/);
    assert.match(stageResultSrc, /hideNextGame=\{!isLastStage\}/);
    assert.match(stageResultSrc, /جایگاه یادگار جدید باز شد!/);
    assert.match(stageResultSrc, /تکرار همین مرحله/);

    const phase1Files = [
      "components/book/games/adventure-map/relics.ts",
      "components/book/games/adventure-map/rewards.ts",
      "components/book/games/adventure-map/hint-logic.ts",
      "components/book/games/adventure-map/reset-confirm-dialog.tsx",
      "components/book/games/adventure-map/stage-result-view.tsx",
      "components/book/games/adventure-map/types.ts",
      "components/book/games/adventure-map/helpers.ts",
      "components/book/games/adventure-map/engine.ts",
      "components/book/games/adventure-map/use-adventure-game.ts",
      "components/book/games/adventure-map/use-adventure-actions.ts",
      "components/book/games/adventure-map/stage-map.tsx",
      "components/book/games/adventure-map/setup-panel.tsx",
      "components/book/games/adventure-map/done-view.tsx",
      "components/book/games/adventure-map/challenge-view.tsx",
      "components/book/games/kit/result-actions.tsx",
      "components/book/games/kit/result-screen.tsx",
    ];

    for (const rel of phase1Files) {
      const lines = readRel(rel).split("\n").length;
      assert.ok(lines <= 200, `فایل ${rel} از سقف ۲۰۰ خط عبور کرده است (${lines} خط)`);
    }
  });
});
