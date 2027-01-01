import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { VocabEntry } from "@/data/types";
import {
  buildStageChallenge,
  calcStageStars,
  generateStageOrder,
  isStageUnlocked,
  resolveErrorWithShield,
} from "./engine";
import {
  computeRelicModifiers,
  toggleRelicSelection,
  unlockedRelicSlots,
} from "./relics";

const SAMPLE_POOL: VocabEntry[] = [
  { word: "apple", meaning: "سیب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "book", meaning: "کتاب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "water", meaning: "آب", lesson: 1, lessonLabel: "درس ۱" },
  { word: "mountain", meaning: "کوه", lesson: 1, lessonLabel: "درس ۱" },
  { word: "forest", meaning: "جنگل", lesson: 1, lessonLabel: "درس ۱" },
];

describe("فاز ۲-۴ — تست واحد موتور نقشه ماجراجویی و یادگارهای تقویتی (Relics)", () => {
  it("چرخهٔ ۸ مرحله‌ای شامل ۴ نوع متمایز در نیمهٔ اول، ۳ نوع در مراحل ۵–۷ و «خوان آخر» (۴) در مرحلهٔ ۸ است", () => {
    const order = generateStageOrder();
    assert.equal(order.length, 8);
    assert.deepEqual([...order.slice(0, 4)].sort(), [0, 1, 2, 3]);
    assert.equal(new Set(order.slice(4, 7)).size, 3);
    assert.equal(order.slice(4, 7).every((t) => t >= 0 && t <= 3), true);
    assert.equal(order[7], 4);
  });

  it("گرهٔ اول همیشه باز است و گره‌های بعدی تنها پس از تکمیل گرهٔ قبلی باز می‌شوند", () => {
    const done = [true, false, false, false, false, false, false, false];
    assert.equal(isStageUnlocked(0, done), true);
    assert.equal(isStageUnlocked(1, done), true);
    assert.equal(isStageUnlocked(2, done), false);
  });

  it("محاسبهٔ ستاره‌ها دقیق است و یادگار star_magnet یک خطا را در امتیازدهی می‌بخشد", () => {
    const baseMods = computeRelicModifiers([]);
    const magnetMods = computeRelicModifiers(["star_magnet"]);

    assert.equal(calcStageStars(0, baseMods), 3);
    assert.equal(calcStageStars(1, baseMods), 2);
    assert.equal(calcStageStars(2, baseMods), 1);

    assert.equal(calcStageStars(1, magnetMods), 3);
    assert.equal(calcStageStars(2, magnetMods), 2);
  });

  it("یادگار shield_charm اولین خطای مرحله را خنثی کرده و پرچم shieldUsed را روشن می‌کند", () => {
    const shieldMods = computeRelicModifiers(["shield_charm"]);
    const firstHit = resolveErrorWithShield(0, false, shieldMods);
    assert.equal(firstHit.shieldTriggered, true);
    assert.equal(firstHit.nextErrors, 0);
    assert.equal(firstHit.nextShieldUsed, true);

    const secondHit = resolveErrorWithShield(
      firstHit.nextErrors,
      firstHit.nextShieldUsed,
      shieldMods,
    );
    assert.equal(secondHit.shieldTriggered, false);
    assert.equal(secondHit.nextErrors, 1);
  });

  it("یادگار hint_compass پرچم freeStageHint را فعال می‌کند", () => {
    const hintMods = computeRelicModifiers(["hint_compass"]);
    assert.equal(hintMods.freeStageHint, true);
    assert.equal(computeRelicModifiers([]).freeStageHint, false);
  });

  it("یادگار eagle_lens تعداد گزینه‌های آزمون و شنیداری را از ۴ به ۳ کاهش می‌دهد", () => {
    const normalQuiz = buildStageChallenge({
      idx: 0,
      type: 0,
      pool: SAMPLE_POOL,
      usedWords: new Set(),
      activeRelics: [],
    });
    assert.equal(normalQuiz.ok, true);
    if (normalQuiz.ok) {
      assert.equal(normalQuiz.state.questions[0].options.length, 4);
    }

    const lensQuiz = buildStageChallenge({
      idx: 0,
      type: 0,
      pool: SAMPLE_POOL,
      usedWords: new Set(),
      activeRelics: ["eagle_lens"],
    });
    assert.equal(lensQuiz.ok, true);
    if (lensQuiz.ok) {
      assert.equal(lensQuiz.state.questions[0].options.length, 3);
    }
  });

  it("ظرفیت اسلات یادگارها با پیشرفت مراحل (۰، ۳، ۶) از ۱ تا ۳ باز می‌شود", () => {
    assert.equal(unlockedRelicSlots(0), 1);
    assert.equal(unlockedRelicSlots(3), 2);
    assert.equal(unlockedRelicSlots(6), 3);

    let sel = toggleRelicSelection([], "shield_charm", 2);
    sel = toggleRelicSelection(sel, "hint_compass", 2);
    assert.deepEqual(sel, ["shield_charm", "hint_compass"]);

    sel = toggleRelicSelection(sel, "eagle_lens", 2);
    assert.deepEqual(sel, ["hint_compass", "eagle_lens"]);
  });
});
