import { getPlays, subscribeGameData } from "../shared";

/**
 * Store کش‌شده برای شمارندهٔ دورهای بازی هر کتاب (جایگزین JSON.stringify/JSON.parse مکرر در useSyncExternalStore).
 * مرجع شیء برگشتی تا زمان دریافت رویداد تغییر پایدار می‌ماند.
 */
const EMPTY_PLAYS: Readonly<Record<string, number>> = Object.freeze({});
const playsSnapshotCache = new Map<string, Readonly<Record<string, number>>>();

export function clearPlaysSnapshotCache(): void {
  playsSnapshotCache.clear();
}

export function getPlaysSnapshot(bookId: string): Readonly<Record<string, number>> {
  const normalized = bookId || "";
  if (!normalized) return EMPTY_PLAYS;
  const cached = playsSnapshotCache.get(normalized);
  if (cached) return cached;

  const raw = getPlays(normalized);
  const frozen = Object.keys(raw).length === 0 ? EMPTY_PLAYS : Object.freeze({ ...raw });
  playsSnapshotCache.set(normalized, frozen);
  return frozen;
}

export function getServerPlaysSnapshot(): Readonly<Record<string, number>> {
  return EMPTY_PLAYS;
}

export function subscribePlaysData(cb: () => void): () => void {
  playsSnapshotCache.clear();
  return subscribeGameData(() => {
    playsSnapshotCache.clear();
    cb();
  });
}
