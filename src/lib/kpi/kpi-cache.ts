/**
 * کش حافظهٔ محدودشده برای تجمیع KPI داشبورد بازی‌ها (`60s TTL` + سقف ۶۴ کلید).
 * هنگام نوشتن، ابتدا کلیدهای منقضی پاکسازی می‌شوند و در صورت تکمیل ظرفیت، قدیمی‌ترین کلید حذف می‌گردد.
 */

import type { KpiAggregate } from "./types";

/** مدت اعتبار کش تجمیع KPI در حافظه: ۶۰ ثانیه */
export const KPI_CACHE_TTL_MS = 60_000;

/** سقف کلیدهای هم‌زمان در کش تجمیع KPI برای جلوگیری از رشد نامحدود حافظه */
export const MAX_KPI_CACHE_ENTRIES = 64;

interface CacheEntry {
  expiresAt: number;
  value: KpiAggregate;
}

const AGGREGATE_CACHE = new Map<string, CacheEntry>();

export function getKpiCacheSize(): number {
  return AGGREGATE_CACHE.size;
}

/** ابطال کش حافظهٔ تجمیع KPI (هنگام ثبت رویداد جدید، چرخش لاگ یا در تست‌های واحد) */
export function invalidateKpiCache(): void {
  AGGREGATE_CACHE.clear();
}

export function readKpiCache(cacheKey: string, nowMs = Date.now()): KpiAggregate | null {
  const cached = AGGREGATE_CACHE.get(cacheKey);
  if (!cached) return null;
  if (cached.expiresAt <= nowMs) {
    AGGREGATE_CACHE.delete(cacheKey);
    return null;
  }
  return cached.value;
}

export function writeKpiCache(
  cacheKey: string,
  value: KpiAggregate,
  nowMs = Date.now(),
  maxEntries = MAX_KPI_CACHE_ENTRIES,
): void {
  // پاکسازی کلیدهای منقضی پیش از بررسی سقف حافظه
  for (const [key, entry] of AGGREGATE_CACHE.entries()) {
    if (entry.expiresAt <= nowMs) {
      AGGREGATE_CACHE.delete(key);
    }
  }

  // در صورت به‌روزرسانی کلید موجود، ترتیب درج تازه شود
  if (AGGREGATE_CACHE.has(cacheKey)) {
    AGGREGATE_CACHE.delete(cacheKey);
  }

  const cap = Math.max(1, maxEntries);
  while (AGGREGATE_CACHE.size >= cap) {
    const oldestKey = AGGREGATE_CACHE.keys().next().value;
    if (oldestKey === undefined) break;
    AGGREGATE_CACHE.delete(oldestKey);
  }

  AGGREGATE_CACHE.set(cacheKey, {
    expiresAt: nowMs + KPI_CACHE_TTL_MS,
    value,
  });
}
