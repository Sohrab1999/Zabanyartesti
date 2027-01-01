import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyPitchJitter,
  calcComboPitchMultiplier,
  COMBO_SCALE_SEMITONES,
  dbToLinear,
  isVoiceDucked,
  playComboSound,
  playSound,
  setVoiceDucking,
  VOICE_DUCK_DB,
  VOICE_DUCK_GAIN,
} from "./sound-engine";
import { JITTER_SOUNDS, RECIPES, type GameSound } from "./sound-recipes";

describe("فاز ۱-۳ — تست واحد موتور صدا، گام کمبوی بالارونده و Voice Sidechain Ducking", () => {
  it("ضریب فرکانس کمبو (calcComboPitchMultiplier) روی گام پنتاتونیک ماژور به‌صورت یکنواخت بالا می‌رود", () => {
    assert.equal(calcComboPitchMultiplier(0), 1);
    assert.equal(calcComboPitchMultiplier(1), 1);

    // کمبوی ۶ (اندیس ۵ = ۱۲ نیم‌پرده) دقیقاً یک اکتاو بالاتر (۲ برابر فرکانس) است
    const octaveMult = calcComboPitchMultiplier(6);
    assert.ok(Math.abs(octaveMult - 2.0) < 1e-6);

    // کمبوی ۱۰+ روی سقف دو اکتاو (۲۴ نیم‌پرده = ۴ برابر فرکانس) کلمپ می‌شود
    const maxMult = calcComboPitchMultiplier(COMBO_SCALE_SEMITONES.length);
    assert.ok(Math.abs(maxMult - 4.0) < 1e-6);
    assert.equal(calcComboPitchMultiplier(99), maxMult);

    for (let s = 1; s < COMBO_SCALE_SEMITONES.length; s++) {
      assert.ok(
        calcComboPitchMultiplier(s + 1) > calcComboPitchMultiplier(s),
        `گام کمبو در استریک ${s + 1} باید بزرگ‌تر از ${s} باشد`,
      );
    }
  });

  it("لرزش تصادفی فرکانس (applyPitchJitter) دقیقاً در بازهٔ ±2% عمل می‌کند", () => {
    const baseFreq = 500;
    assert.equal(applyPitchJitter(baseFreq, 0.02, 0.5), 500);
    assert.equal(applyPitchJitter(baseFreq, 0.02, 0), 490);
    assert.equal(applyPitchJitter(baseFreq, 0.02, 1), 510);

    // مقادیر خارج از بازهٔ [0, 1] نیز کلمپ می‌شوند
    assert.equal(applyPitchJitter(baseFreq, 0.02, -5), 490);
    assert.equal(applyPitchJitter(baseFreq, 0.02, 5), 510);
  });

  it("تبدیل دسی‌بل به گین خطی (dbToLinear) و ضریب Sidechain Ducking معتبر است", () => {
    assert.equal(dbToLinear(0), 1);
    assert.equal(dbToLinear(-80), 0);
    assert.equal(dbToLinear(-100), 0);

    const approxMinus6dB = dbToLinear(-6);
    assert.ok(approxMinus6dB > 0.49 && approxMinus6dB < 0.51);

    const duckLinear = dbToLinear(VOICE_DUCK_DB);
    assert.ok(
      Math.abs(duckLinear - VOICE_DUCK_GAIN) < 0.01,
      `گین Sidechain Ducking (${VOICE_DUCK_GAIN}) باید با ${VOICE_DUCK_DB} dB هم‌خوانی داشته باشد`,
    );
  });

  it("وضعیت setVoiceDucking تغییر می‌کند و توابع پخش در محیط بدون مرورگر ایمن هستند", () => {
    assert.equal(isVoiceDucked(), false);
    setVoiceDucking(true);
    assert.equal(isVoiceDucked(), true);
    setVoiceDucking(false);
    assert.equal(isVoiceDucked(), false);

    // فراخوانی در محیط Node نباید خطا پرتاب کند
    assert.doesNotThrow(() => playSound("correct"));
    assert.doesNotThrow(() => playComboSound(5));
  });

  it("تمامی ۱۴ دستور پخت افکت‌های صوتی (RECIPES) دارای فرکانس و زمان‌بندی معتبر هستند", () => {
    const allKeys = Object.keys(RECIPES) as GameSound[];
    assert.equal(allKeys.length, 14);
    assert.ok(JITTER_SOUNDS.has("click"));
    assert.ok(JITTER_SOUNDS.has("hit"));

    for (const key of allKeys) {
      const notes = RECIPES[key];
      assert.ok(notes.length > 0, `افکت ${key} باید حداقل یک نت داشته باشد`);
      for (const note of notes) {
        assert.ok(note.freq >= 40 && note.freq <= 4000, `فرکانس نامعتبر در ${key}`);
        assert.ok(note.dur > 0 && note.dur <= 1.0, `مدت نت نامعتبر در ${key}`);
      }
    }
  });
});
