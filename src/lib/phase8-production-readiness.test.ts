import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import {
  formatLogLine,
  generateRequestId,
  sanitizeLogData,
  startRequestTimer,
} from "../app/api/_lib/logger";
import {
  checkRate,
  getRateLimitStoreSize,
  pruneRateLimitBuckets,
  resetRateLimitStoreForTests,
} from "../app/api/_lib/rate-limit";
import {
  checkAccountLockout,
  FAILURE_WINDOW_MS,
  getLockoutStoreSize,
  pruneExpiredLockouts,
  recordFailedPinAttempt,
  resetLockoutStoreForTests,
} from "./auth-lockout";
import {
  computeLiveStateHash,
  isLiveStateUnchanged,
  normalizeStateHash,
} from "./live-quiz-hash";

describe("فاز ۸ آمادگی لانچ — سخت‌سازی زیرساخت پروداکشن (لاگر، TTL Pruning و stateHash کلاس زنده)", () => {
  it("قدم ۸-۱ (الف): لاگر ساختاریافته requestId و durationMs را ثبت کرده و کلیدهای حساس (pin, password, token) را سانسور می‌کند", () => {
    const customId = generateRequestId("req_client_12345");
    assert.equal(customId, "req_client_12345");

    const generatedId = generateRequestId("invalid header with spaces!!!");
    assert.ok(generatedId.startsWith("req_"));

    const sanitized = sanitizeLogData({
      userId: "u_42",
      pin: "1234",
      password: "secret",
      teacherKey: "tk_abc",
      status: 200,
    });
    assert.equal(sanitized.userId, "u_42");
    assert.equal(sanitized.pin, "[REDACTED]");
    assert.equal(sanitized.password, "[REDACTED]");
    assert.equal(sanitized.teacherKey, "[REDACTED]");
    assert.equal(sanitized.status, 200);

    const fixedDate = new Date("2026-11-11T12:00:00.000Z");
    const line = formatLogLine(
      "auth-login",
      "login-failed",
      { requestId: "req_test_99", durationMs: 14.378, pin: "9999" },
      fixedDate,
    );
    const parsed = JSON.parse(line) as Record<string, unknown>;
    assert.equal(parsed.t, "2026-11-11T12:00:00.000Z");
    assert.equal(parsed.route, "auth-login");
    assert.equal(parsed.event, "login-failed");
    assert.equal(parsed.requestId, "req_test_99");
    assert.equal(parsed.durationMs, 14.38);
    assert.equal(parsed.pin, "[REDACTED]");

    const timer = startRequestTimer("progress-sync", "req_timer_01");
    assert.equal(timer.requestId, "req_timer_01");
    assert.ok(timer.elapsedMs() >= 0);
  });

  it("قدم ۸-۱ (ب): مکانیزم TTL Pruning در rate-limit و auth-lockout کلیدهای منقضی‌شده را بدون نشت حافظه پاک می‌کند", () => {
    resetRateLimitStoreForTests();
    const req1 = new NextRequest("http://localhost:3000/api/progress", {
      headers: { "x-forwarded-for": "10.0.0.1" },
    });
    const req2 = new NextRequest("http://localhost:3000/api/progress", {
      headers: { "x-forwarded-for": "10.0.0.2" },
    });

    const t0 = 1_700_000_000_000;
    checkRate(req1, "test:route", 5, 10_000, t0);
    checkRate(req2, "test:route", 5, 10_000, t0 + 5_000);
    assert.equal(getRateLimitStoreSize(), 2);

    // در زمان t0 + 12_000، پنجرهٔ req1 منقضی شده اما req2 هنوز معتبر است
    const prunedCount = pruneRateLimitBuckets(t0 + 12_000);
    assert.equal(prunedCount, 1);
    assert.equal(getRateLimitStoreSize(), 1);

    // در زمان t0 + 70_000، فراخوانی checkRate به‌صورت خودکار TTL Prune را اجرا می‌کند
    checkRate(req1, "test:route", 5, 10_000, t0 + 75_000);
    assert.equal(getRateLimitStoreSize(), 1);

    // بررسی TTL Pruning در auth-lockout
    resetLockoutStoreForTests();
    recordFailedPinAttempt("student_a", t0);
    recordFailedPinAttempt("student_b", t0 + 2_000);
    assert.equal(getLockoutStoreSize(), 2);

    const removedLockouts = pruneExpiredLockouts(t0 + FAILURE_WINDOW_MS + 5_000);
    assert.equal(removedLockouts, 2);
    assert.equal(getLockoutStoreSize(), 0);
    assert.equal(checkAccountLockout("student_a", t0 + FAILURE_WINDOW_MS + 6_000).failures, 0);
  });

  it("قدم ۸-۲: محاسبهٔ stateHash و تطبیق ETag در کلاس زنده تغییر سؤال یا امتیازات را دقیق تشخیص می‌دهد", () => {
    const stateA = {
      live: { id: "qz_1", status: "active", currentIndex: 0, questionCount: 5 },
      question: { text: "What does abandon mean?", options: ["ترک کردن", "ساختن", "خوردن", "دویدن"] },
      answered: null,
      me: { displayName: "سارا" },
    };
    const stateAIdentical = {
      live: { id: "qz_1", status: "active", currentIndex: 0, questionCount: 5 },
      question: { text: "What does abandon mean?", options: ["ترک کردن", "ساختن", "خوردن", "دویدن"] },
      answered: null,
      me: { displayName: "سارا" },
    };
    const stateBAnswered = {
      ...stateA,
      answered: { index: 0, choice: 0, correct: true },
    };

    const hashA1 = computeLiveStateHash(stateA);
    const hashA2 = computeLiveStateHash(stateAIdentical);
    const hashB = computeLiveStateHash(stateBAnswered);

    assert.equal(hashA1, hashA2);
    assert.notEqual(hashA1, hashB);
    assert.ok(hashA1.startsWith("lh_"));

    assert.equal(isLiveStateUnchanged(hashA1, hashA2), true);
    assert.equal(isLiveStateUnchanged(`"${hashA1}"`, hashA2), true);
    assert.equal(isLiveStateUnchanged(`W/"${hashA1}"`, hashA2), true);
    assert.equal(isLiveStateUnchanged(hashA1, hashB), false);
    assert.equal(normalizeStateHash(`W/"lh_abcdef12"`), "lh_abcdef12");
  });

  it("قدم ۸-۳: تمام گام‌های فاز ۱ تا ۸ در نقشه راه تیک خورده‌اند و ۱۰۰٪ آمادگی لانچ محرز است", () => {
    const roadmapPath = path.resolve(
      process.cwd(),
      "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md",
    );
    const content = fs.readFileSync(roadmapPath, "utf8");
    const uncheckedMatches = content.match(/^- \[ \] \*\*گام /gm);
    assert.equal(
      uncheckedMatches ?? null,
      null,
      `همهٔ گام‌های نقشه راه باید تکمیل شده باشند، اما موارد باز یافت شد: ${uncheckedMatches?.join(", ")}`,
    );
  });
});
