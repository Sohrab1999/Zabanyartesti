import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { computeAwardedXp, currentLevel, DAILY_CAP, levelInfo } from "./xp-math";
import {
  checkAccountLockout,
  clearFailedPinAttempts,
  FAILURE_WINDOW_MS,
  LOCKOUT_DURATION_MS,
  MAX_PIN_FAILURES,
  recordFailedPinAttempt,
  resetLockoutStoreForTests,
} from "./auth-lockout";
import {
  mergeProgressValue,
  unionMergeArrays,
} from "./account-sync-merge";

describe("فاز ۱ آمادگی لانچ — ممیزی و تست واحد (P0 / Quick Wins)", () => {
  it("قدم ۱-۱: فایل قدیمی match-game.tsx حذف شده و ماژول استاندارد games/matching زیر ۲۰۰ خط است", () => {
    const legacyPath = path.resolve(process.cwd(), "src/components/book/match-game.tsx");
    assert.equal(fs.existsSync(legacyPath), false, "فایل قدیمی match-game.tsx باید حذف شده باشد");

    const matchingFiles = [
      "src/components/book/games/matching/index.tsx",
      "src/components/book/games/matching/use-match-game.ts",
      "src/components/book/games/matching/setup-view.tsx",
      "src/components/book/games/matching/play-view.tsx",
    ];
    for (const rel of matchingFiles) {
      const full = path.resolve(process.cwd(), rel);
      assert.ok(fs.existsSync(full), `فایل ${rel} باید وجود داشته باشد`);
      const lines = fs.readFileSync(full, "utf8").replace(/\n$/, "").split("\n").length;
      assert.ok(lines <= 200, `فایل ${rel} دارای ${lines} خط است (سقف ۲۰۰ خط)`);
    }
  });

  it("قدم ۱-۲: ماژول خالص xp-math مرزهای سطح، مقادیر منفی/NaN و سقف روزانه را دقیق محاسبه می‌کند", () => {
    assert.equal(levelInfo(0).level, 1);
    assert.equal(levelInfo(79).level, 1);
    assert.equal(levelInfo(80).level, 2);
    assert.equal(levelInfo(-100).level, 1);
    assert.equal(levelInfo(Number.NaN).level, 1);
    assert.equal(currentLevel(200), 3);

    const normal = computeAwardedXp(100, 50);
    assert.deepEqual(normal, { gained: 50, capped: false });

    const crossingCap = computeAwardedXp(DAILY_CAP - 20, 120);
    assert.equal(crossingCap.capped, true);
    assert.equal(crossingCap.gained, 20 + Math.round(100 * 0.15));
  });

  it("قدم ۱-۳ (الف): قفل هوشمند ضد Brute-Force به ازای هر نام کاربری پس از ۵ خطا فعال و با ورود موفق پاک می‌شود", () => {
    resetLockoutStoreForTests();
    const t0 = 1_700_000_000_000;

    for (let i = 1; i < MAX_PIN_FAILURES; i++) {
      const st = recordFailedPinAttempt("Ali_1405", t0 + i * 1000);
      assert.equal(st.locked, false);
      assert.equal(st.remainingAttempts, MAX_PIN_FAILURES - i);
    }

    const fifth = recordFailedPinAttempt("ali_1405", t0 + 5000);
    assert.equal(fifth.locked, true);
    assert.ok(fifth.retryAfterSec > 0);

    // بررسی حساس نبودن به حروف بزرگ/کوچک
    const lockedCheck = checkAccountLockout("ALI_1405", t0 + 10_000);
    assert.equal(lockedCheck.locked, true);

    // کاربر دیگر نباید قفل شود
    assert.equal(checkAccountLockout("sara_1405", t0 + 10_000).locked, false);

    // باز شدن خودکار پس از پایان زمان قفل و پنجرهٔ خطا
    const afterLock = checkAccountLockout(
      "ali_1405",
      t0 + 5000 + Math.max(LOCKOUT_DURATION_MS, FAILURE_WINDOW_MS) + 1000,
    );
    assert.equal(afterLock.locked, false);

    // پاک‌سازی با ورود موفق
    recordFailedPinAttempt("reza", t0);
    clearFailedPinAttempts("Reza");
    assert.equal(checkAccountLockout("reza", t0 + 100).failures, 0);
  });

  it("قدم ۱-۳ (ب): ادغام مجموعه‌ای (Union Merge) کلیدهای learned و starred و حفظ اشیاء بدون تخریب", () => {
    const serverLearned = JSON.stringify(["abandon", "keen", "jealous"]);
    const localLearned = JSON.stringify(["keen", "tact", "oath"]);
    const mergedRaw = mergeProgressValue("visionone:learned:504", serverLearned, localLearned);
    const merged = JSON.parse(mergedRaw) as string[];
    assert.deepEqual(merged, ["abandon", "keen", "jealous", "tact", "oath"]);

    // آرایه‌های شیء (مثل اشتباهات) نباید به "[object Object]" تبدیل شوند
    const objA = [{ word: "abandon", meaning: "ترک کردن", count: 2 }];
    const objB = [
      { word: "abandon", meaning: "ترک کردن", count: 1 },
      { word: "keen", meaning: "تیز", count: 1 },
    ];
    const unionObjs = unionMergeArrays(objA, objB) as Array<{ word: string }>;
    assert.equal(unionObjs.length, 2);
    assert.equal(unionObjs[0].word, "abandon");
    assert.equal(unionObjs[1].word, "keen");

    // اعداد → بیشینه
    assert.equal(mergeProgressValue("visionone:streak", "12", "19"), "19");
  });
});
