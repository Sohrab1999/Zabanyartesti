/**
 * گارد قفل هوشمند ضد Brute-Force به ازای هر نام کاربری با پاک‌سازی خودکار حافظه (TTL Pruning).
 */

export const MAX_PIN_FAILURES = 5;
export const FAILURE_WINDOW_MS = 15 * 60_000;
export const LOCKOUT_DURATION_MS = 15 * 60_000;
export const LOCKOUT_PRUNE_INTERVAL_MS = 60_000;
const MAX_TRACKED_USERS = 4096;

interface LockoutRecord {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number;
}

const lockoutMap = new Map<string, LockoutRecord>();
let lastPruneAt = 0;

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

/** پاک‌سازی رکوردهای منقضی‌شده از حافظه و بازگرداندن تعداد رکوردهای حذف‌شده */
export function pruneExpiredLockouts(now = Date.now()): number {
  let removed = 0;
  for (const [key, rec] of lockoutMap) {
    const windowExpired = now - rec.firstFailureAt >= FAILURE_WINDOW_MS;
    const lockExpired = rec.lockedUntil <= now;
    if (windowExpired && lockExpired) {
      lockoutMap.delete(key);
      removed += 1;
    }
  }
  lastPruneAt = now;
  return removed;
}

export function getLockoutStoreSize(): number {
  return lockoutMap.size;
}

export interface LockoutStatus {
  locked: boolean;
  retryAfterSec: number;
  remainingAttempts: number;
  failures: number;
}

/** بررسی وضعیت قفل حساب پیش از بررسی هش پین */
export function checkAccountLockout(username: string, now = Date.now()): LockoutStatus {
  if (
    lockoutMap.size > MAX_TRACKED_USERS ||
    (lockoutMap.size > 0 && now - lastPruneAt >= LOCKOUT_PRUNE_INTERVAL_MS)
  ) {
    pruneExpiredLockouts(now);
  }

  const key = normalizeUsername(username);
  if (!key) {
    return { locked: false, retryAfterSec: 0, remainingAttempts: MAX_PIN_FAILURES, failures: 0 };
  }

  const rec = lockoutMap.get(key);
  if (!rec) {
    return { locked: false, retryAfterSec: 0, remainingAttempts: MAX_PIN_FAILURES, failures: 0 };
  }

  if (rec.lockedUntil > now) {
    const retryAfterSec = Math.max(1, Math.ceil((rec.lockedUntil - now) / 1000));
    return { locked: true, retryAfterSec, remainingAttempts: 0, failures: rec.failures };
  }

  if (now - rec.firstFailureAt >= FAILURE_WINDOW_MS) {
    lockoutMap.delete(key);
    return { locked: false, retryAfterSec: 0, remainingAttempts: MAX_PIN_FAILURES, failures: 0 };
  }

  return {
    locked: false,
    retryAfterSec: 0,
    remainingAttempts: Math.max(0, MAX_PIN_FAILURES - rec.failures),
    failures: rec.failures,
  };
}

/** ثبت یک تلاش ناموفق پین برای نام کاربری و اعمال قفل در صورت عبور از آستانه */
export function recordFailedPinAttempt(username: string, now = Date.now()): LockoutStatus {
  if (
    lockoutMap.size > MAX_TRACKED_USERS ||
    (lockoutMap.size > 0 && now - lastPruneAt >= LOCKOUT_PRUNE_INTERVAL_MS)
  ) {
    pruneExpiredLockouts(now);
  }

  const key = normalizeUsername(username);
  if (!key) {
    return { locked: false, retryAfterSec: 0, remainingAttempts: MAX_PIN_FAILURES, failures: 0 };
  }

  const existing = lockoutMap.get(key);
  if (!existing || (existing.lockedUntil <= now && now - existing.firstFailureAt >= FAILURE_WINDOW_MS)) {
    lockoutMap.set(key, {
      failures: 1,
      firstFailureAt: now,
      lockedUntil: 0,
    });
    return {
      locked: false,
      retryAfterSec: 0,
      remainingAttempts: MAX_PIN_FAILURES - 1,
      failures: 1,
    };
  }

  existing.failures += 1;
  if (existing.failures >= MAX_PIN_FAILURES) {
    existing.lockedUntil = now + LOCKOUT_DURATION_MS;
    return {
      locked: true,
      retryAfterSec: Math.max(1, Math.ceil(LOCKOUT_DURATION_MS / 1000)),
      remainingAttempts: 0,
      failures: existing.failures,
    };
  }

  return {
    locked: false,
    retryAfterSec: 0,
    remainingAttempts: Math.max(0, MAX_PIN_FAILURES - existing.failures),
    failures: existing.failures,
  };
}

export function clearFailedPinAttempts(username: string): void {
  const key = normalizeUsername(username);
  if (key) lockoutMap.delete(key);
}

export function resetLockoutStoreForTests(): void {
  lockoutMap.clear();
  lastPruneAt = 0;
}
