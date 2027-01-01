import type { SpeakingStudioPrefs } from "@/components/book/speaking/speaking-prefs";

/**
 * موتور ادغام داده‌های استودیو گفتار برای همگام‌سازی ابری و پشتیبان‌گیری (`visionone:book:<id>:speaking`).
 * تفکیک‌شده از `account-sync-merge.ts` برای رعایت اصل تک‌مسئولیتی و سقف ۲۰۰ خط کد.
 */

export function isSpeakingPrefsKey(key: string): boolean {
  return key.startsWith("visionone:") && (key.endsWith(":speaking") || key === "visionone:speaking");
}

function mergeMaxScoreMap(
  a: unknown,
  b: unknown,
  normalizeKey: (k: string) => string,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const src of [a, b]) {
    if (!src || typeof src !== "object" || Array.isArray(src)) continue;
    for (const [rawKey, val] of Object.entries(src as Record<string, unknown>)) {
      const k = normalizeKey(rawKey);
      if (!k || typeof val !== "number" || !Number.isFinite(val)) continue;
      const clamped = Math.max(0, Math.min(100, Math.round(val)));
      out[k] = Math.max(out[k] ?? -1, clamped);
    }
  }
  return out;
}

function unionStringIds(a: unknown, b: unknown): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const src of [a, b]) {
    if (!Array.isArray(src)) continue;
    for (const item of src) {
      if (typeof item !== "string") continue;
      const trimmed = item.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

function toCount(val: unknown): number {
  return typeof val === "number" && Number.isFinite(val) ? Math.max(0, Math.floor(val)) : 0;
}

/**
 * ادغام بی‌اتلاف پیشرفت استودیو گفتار بین سرور و کلاینت:
 * - امتیاز هر واژه (`wordScores`) و هر سناریو (`scenarioScores`): بیشینه (`Math.max`)
 * - فهرست مکالمه‌ها و سایه‌خوانی‌های تکمیل‌شده: اجتماع مجموعه‌ای (Set Union)
 * - تعداد کل تمرین‌ها: بیشینهٔ هر دو سمت و حداقل برابر تعداد واژگان نمره‌دار
 */
export function mergeSpeakingPrefsObjects(
  serverObj: Record<string, unknown>,
  localObj: Record<string, unknown>,
): SpeakingStudioPrefs {
  const wordScores = mergeMaxScoreMap(
    serverObj.wordScores,
    localObj.wordScores,
    (k) => k.trim().toLowerCase(),
  );
  const scenarioScores = mergeMaxScoreMap(
    serverObj.scenarioScores,
    localObj.scenarioScores,
    (k) => k.trim(),
  );
  const completedRoleplays = unionStringIds(serverObj.completedRoleplays, localObj.completedRoleplays);
  const completedShadowings = unionStringIds(serverObj.completedShadowings, localObj.completedShadowings);
  const totalPracticedCount = Math.max(
    toCount(serverObj.totalPracticedCount),
    toCount(localObj.totalPracticedCount),
    Object.keys(wordScores).length,
  );
  return {
    wordScores,
    completedRoleplays,
    completedShadowings,
    scenarioScores,
    totalPracticedCount,
  };
}
