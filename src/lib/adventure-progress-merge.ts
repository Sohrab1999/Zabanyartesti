/**
 * adventure-progress-merge — ادغام بی‌اتلاف پیشرفت «نقشه ماجراجویی» (`visionone:adventure:*`)
 * برای پشتیبان‌گیری (`progress-backup.ts`) و همگام‌سازی حساب (`account-sync.ts`).
 *
 * قوانین ادغام:
 * - ستارهٔ هر مرحله: `Math.max(server, local)` (هرگز کاهش نمی‌یابد)
 * - وضعیت اتمام هر مرحله: `Boolean(server || local)`
 * - واژگان دیده‌شده (`usedWordIds`) و خطاشده (`missedWordIds`): اجتماع یکتا
 * - یادگارها: نرمال‌سازی و مهاجرت خودکار `chrono_sand` ← `hint_compass`
 */

const TOTAL_STAGES = 8;
const VALID_RELICS = new Set(["shield_charm", "hint_compass", "eagle_lens", "star_magnet"]);

export function isAdventureProgressKey(key: string): boolean {
  return key.startsWith("visionone:adventure:");
}

function toStringList(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of v) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

function unionStrings(a: unknown, b: unknown, limit = 250): string[] {
  const merged = toStringList([...toStringList(a), ...toStringList(b)]);
  return merged.length > limit ? merged.slice(merged.length - limit) : merged;
}

function normalizeRelics(v: unknown): string[] | null {
  if (!Array.isArray(v)) return null;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of v) {
    const mapped = item === "chrono_sand" ? "hint_compass" : item;
    if (typeof mapped === "string" && VALID_RELICS.has(mapped) && !seen.has(mapped)) {
      seen.add(mapped);
      out.push(mapped);
    }
  }
  return out;
}

function validOrder(v: unknown): number[] | null {
  if (!Array.isArray(v) || v.length !== TOTAL_STAGES) return null;
  if (!v.every((n) => typeof n === "number" && n >= 0 && n <= 4)) return null;
  return v as number[];
}

export function mergeAdventureProgressObjects(
  serverObj: Record<string, unknown>,
  localObj: Record<string, unknown>,
): Record<string, unknown> {
  const sStars = Array.isArray(serverObj.stars) ? serverObj.stars : [];
  const lStars = Array.isArray(localObj.stars) ? localObj.stars : [];
  const sDone = Array.isArray(serverObj.done) ? serverObj.done : [];
  const lDone = Array.isArray(localObj.done) ? localObj.done : [];

  const stars: number[] = [];
  const done: boolean[] = [];
  for (let i = 0; i < TOTAL_STAGES; i++) {
    const sv = typeof sStars[i] === "number" ? Math.max(0, Math.min(3, sStars[i])) : 0;
    const lv = typeof lStars[i] === "number" ? Math.max(0, Math.min(3, lStars[i])) : 0;
    const isDone = Boolean(sDone[i] || lDone[i] || sv > 0 || lv > 0);
    stars.push(Math.max(sv, lv));
    done.push(isDone);
  }

  const sCount = sDone.filter(Boolean).length;
  const lCount = lDone.filter(Boolean).length;
  const preferLocal = lCount >= sCount;

  const sOrder = validOrder(serverObj.order);
  const lOrder = validOrder(localObj.order);
  const order = preferLocal ? (lOrder ?? sOrder) : (sOrder ?? lOrder);

  const sRelics = normalizeRelics(serverObj.relics);
  const lRelics = normalizeRelics(localObj.relics);
  const mergedDoneCount = done.filter(Boolean).length;
  const maxSlots = mergedDoneCount >= 6 ? 3 : mergedDoneCount >= 3 ? 2 : 1;
  const combinedRelics = toStringList(
    preferLocal ? [...(lRelics ?? []), ...(sRelics ?? [])] : [...(sRelics ?? []), ...(lRelics ?? [])],
  );
  const relics = combinedRelics.length > 0 ? combinedRelics.slice(0, maxSlots) : ["shield_charm"];

  const usedWordIds = unionStrings(serverObj.usedWordIds, localObj.usedWordIds);
  const missedWordIds = unionStrings(serverObj.missedWordIds, localObj.missedWordIds);

  return {
    stars,
    done,
    ...(order ? { order } : {}),
    relics,
    usedWordIds,
    missedWordIds,
  };
}
