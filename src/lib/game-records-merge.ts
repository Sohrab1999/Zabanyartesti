/**
 * منطق ادغام بی‌اتلاف رکوردهای بازی (`visionone:game-best:*`) و شمارندهٔ دفعات بازی (`visionone:game-plays:*`)
 * تفکیک‌شده از `account-sync-merge.ts` برای رعایت اصل تک‌مسئولیتی و سقف ۲۰۰ خط کد.
 */

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

export function isGamePlaysKey(key: string): boolean {
  return key.startsWith("visionone:game-plays:");
}

export function isGameBestKey(key: string): boolean {
  return key.startsWith("visionone:game-best:");
}

/**
 * ادغام شمارندهٔ دفعات اجرای هر بازی در یک کتاب با حفظ بیشترین تعداد (`Math.max`) برای هر کلید بازی.
 */
export function mergeGamePlaysObjects(
  serverObj: Record<string, unknown>,
  localObj: Record<string, unknown>,
): Record<string, number> {
  const result: Record<string, number> = {};
  const keys = new Set([...Object.keys(serverObj), ...Object.keys(localObj)]);
  for (const k of keys) {
    const sNum = Number(serverObj[k]);
    const lNum = Number(localObj[k]);
    const sValid = Number.isFinite(sNum) && sNum >= 0 ? Math.trunc(sNum) : 0;
    const lValid = Number.isFinite(lNum) && lNum >= 0 ? Math.trunc(lNum) : 0;
    const best = Math.max(sValid, lValid);
    if (best > 0) result[k] = best;
  }
  return result;
}

/**
 * ادغام بهترین رکورد یک بازی (`score` بیشینه، `time` کمینه و `moves` کمینه).
 */
export function mergeGameBestObjects(
  serverObj: Record<string, unknown>,
  localObj: Record<string, unknown>,
): Record<string, unknown> {
  if (!isPlainObject(serverObj)) return localObj;
  if (!isPlainObject(localObj)) return serverObj;
  const merged: Record<string, unknown> = { ...serverObj, ...localObj };

  if (isFiniteNum(serverObj.score) || isFiniteNum(localObj.score)) {
    merged.score = Math.max(
      isFiniteNum(serverObj.score) ? serverObj.score : -Infinity,
      isFiniteNum(localObj.score) ? localObj.score : -Infinity,
    );
  }
  if (isFiniteNum(serverObj.time) || isFiniteNum(localObj.time)) {
    const sTime = isFiniteNum(serverObj.time) && serverObj.time > 0 ? serverObj.time : Infinity;
    const lTime = isFiniteNum(localObj.time) && localObj.time > 0 ? localObj.time : Infinity;
    const minTime = Math.min(sTime, lTime);
    if (Number.isFinite(minTime)) merged.time = minTime;
  }
  if (isFiniteNum(serverObj.moves) || isFiniteNum(localObj.moves)) {
    const sMoves = isFiniteNum(serverObj.moves) && serverObj.moves > 0 ? serverObj.moves : Infinity;
    const lMoves = isFiniteNum(localObj.moves) && localObj.moves > 0 ? localObj.moves : Infinity;
    const minMoves = Math.min(sMoves, lMoves);
    if (Number.isFinite(minMoves)) merged.moves = minMoves;
  }
  return merged;
}
