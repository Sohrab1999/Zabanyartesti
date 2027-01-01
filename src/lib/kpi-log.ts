/**
 * Barrel ماژول زیرساخت KPI داشبورد بازی‌ها (`docs/games-kpi.md`) — سمت سرور.
 *
 * - `src/lib/kpi/types.ts`: مدل‌ها و قراردادهای داده
 * - `src/lib/kpi/event-writer.ts`: ذخیره‌سازی پایدار JSONL در `data/kpi-events.jsonl`
 * - `src/lib/kpi/log-reader.ts`: خواندن ادغام‌شده، حذف تکرار، و چرخش `copytruncate`
 * - `src/lib/kpi/log-aggregator.ts`: موتور تجمیع K1/K2/K3 با فیلتر کتاب و کش ۶۰ ثانیه‌ای
 */

import { invalidateKpiCache } from "./kpi/log-aggregator";
import { rotateKpiEventsIfNeeded } from "./kpi/event-writer";
import { rotateLogIfNeeded as rotateRaw } from "./kpi/log-reader";

export type {
  ClientLogEvent,
  DayCount,
  GameRow,
  KpiAggregate,
  KpiLevelRow,
  ParsedClientLogEvent,
} from "./kpi/types";

export {
  KPI_EVENT_MESSAGES,
  appendKpiEventLine,
  getKpiEventsPath,
  isKpiEventMessage,
  rotateKpiEventsIfNeeded,
} from "./kpi/event-writer";

export {
  clearArchiveCache,
  parseClientLogLine,
  readClientLogEvents,
} from "./kpi/log-reader";

export {
  KPI_CACHE_TTL_MS,
  MAX_KPI_CACHE_ENTRIES,
  aggregateKpi,
  computeKpiFromEvents,
  getKpiCacheSize,
  invalidateKpiCache,
  normalizeKpiBookFilter,
} from "./kpi/log-aggregator";

/** چرخش لاگ‌های KPI و dev.log در صورت عبور از آستانهٔ حجم + ابطال خودکار کش ۶۰ ثانیه‌ای */
export function rotateLogIfNeeded(maxBytes = 8 * 1024 * 1024): string | null {
  const kpiRotated = rotateKpiEventsIfNeeded(maxBytes);
  const devRotated = rotateRaw(maxBytes, invalidateKpiCache);
  if (kpiRotated) invalidateKpiCache();
  return kpiRotated ?? devRotated;
}
