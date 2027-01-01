import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { QuizQuestionSeed } from "@/data/types";
import {
  applyTimeBonus,
  calcComboMultiplier,
  calcOverdriveBonusSeconds,
  calcOverdriveProgressPct,
  calcSpeedQuizGain,
  extractVocabHeadword,
  isOverdriveActive,
  MAX_BONUS_OVERFLOW_SECS,
  OVERDRIVE_BONUS_SECS,
} from "./engine";

describe("فاز ۳-۴ — تست واحد موتور تست برقی (Overdrive / Fever Mode و پاداش زمانی)", () => {
  it("حالت Overdrive دقیقاً از کمبوی ۵ به بالا فعال می‌شود و نوار شارژ ۰ تا ۱۰۰٪ را محاسبه می‌کند", () => {
    assert.equal(isOverdriveActive(0), false);
    assert.equal(isOverdriveActive(4), false);
    assert.equal(isOverdriveActive(5), true);
    assert.equal(isOverdriveActive(12), true);

    assert.equal(calcOverdriveProgressPct(0), 0);
    assert.equal(calcOverdriveProgressPct(1), 20);
    assert.equal(calcOverdriveProgressPct(3), 60);
    assert.equal(calcOverdriveProgressPct(5), 100);
    assert.equal(calcOverdriveProgressPct(9), 100);
  });

  it("پاداش زمانی +2s فقط در حالت تایم‌دار و روی مضرب‌های ۵ استریک (۵، ۱۰، ۱۵...) اعطا می‌شود", () => {
    assert.equal(calcOverdriveBonusSeconds(4, "timed"), 0);
    assert.equal(calcOverdriveBonusSeconds(5, "timed"), OVERDRIVE_BONUS_SECS);
    assert.equal(calcOverdriveBonusSeconds(6, "timed"), 0);
    assert.equal(calcOverdriveBonusSeconds(10, "timed"), OVERDRIVE_BONUS_SECS);
    assert.equal(calcOverdriveBonusSeconds(15, "timed"), OVERDRIVE_BONUS_SECS);

    // در حالت بی‌پایان پاداش تایمر معکوس نداریم
    assert.equal(calcOverdriveBonusSeconds(5, "endless"), 0);
    assert.equal(calcOverdriveBonusSeconds(10, "endless"), 0);
  });

  it("زمان تشویقی با رعایت سقف مجاز (totalSecs + MAX_BONUS_OVERFLOW_SECS) به تایمر اضافه می‌شود", () => {
    assert.equal(applyTimeBonus(25, 2, 60), 27);
    assert.equal(applyTimeBonus(74, 5, 60), 60 + MAX_BONUS_OVERFLOW_SECS);
    assert.equal(applyTimeBonus(10, 0, 60), 10);
  });

  it("ضریب امتیاز (۱، ۲، ۳)، امتیاز پایه و گام صوتی کمبو در calcSpeedQuizGain هم‌خوان هستند", () => {
    assert.equal(calcComboMultiplier(1), 1);
    assert.equal(calcComboMultiplier(2), 2);
    assert.equal(calcComboMultiplier(5), 3);

    const g1 = calcSpeedQuizGain(1, "timed", 10);
    assert.equal(g1.points, 10);
    assert.equal(g1.overdrive, false);
    assert.equal(g1.bonusSecs, 0);

    const g5 = calcSpeedQuizGain(5, "timed", 10);
    assert.equal(g5.points, 30);
    assert.equal(g5.multiplier, 3);
    assert.equal(g5.overdrive, true);
    assert.equal(g5.bonusSecs, 2);
    assert.ok(g5.pitchMultiplier > 1.5);
  });

  it("سرواژهٔ انگلیسی را برای سؤالات واژگانی استخراج کرده و برای گرامر null برمی‌گرداند", () => {
    const vocabQ: QuizQuestionSeed = {
      category: "vocabulary",
      lesson: 1,
      scope: "درس ۱",
      text: "معنی واژهٔ «endangered» چیست؟",
      options: ["apple", "endangered", "water", "book"],
      answer: 1,
      level: "استاندارد",
    };
    assert.equal(extractVocabHeadword(vocabQ), "endangered");
    assert.equal(extractVocabHeadword(vocabQ, "wildlife (n)"), "wildlife");

    const grammarQ: QuizQuestionSeed = {
      ...vocabQ,
      category: "grammar",
    };
    assert.equal(extractVocabHeadword(grammarQ), null);
  });
});
