import { RATE_WINDOW_MS, type RateBucket } from "./duel-types";

const rateBuckets = new Map<string, RateBucket>();

export function checkSocketRate(
  key: string,
  limit: number,
  windowMs = RATE_WINDOW_MS,
  currentNow = Date.now(),
): boolean {
  const bucket = rateBuckets.get(key);
  if (!bucket || currentNow >= bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: currentNow + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export function pruneRateBuckets(currentNow = Date.now()): void {
  for (const [key, bucket] of rateBuckets) {
    if (currentNow >= bucket.resetAt) rateBuckets.delete(key);
  }
}
