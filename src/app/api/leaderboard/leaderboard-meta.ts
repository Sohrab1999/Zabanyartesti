import { db } from "@/lib/db";
import { PLAYABLE_GAME_CATALOG, type PlayableGameKey } from "@/lib/games-catalog";
import { normalizeSearchText } from "@/lib/search-normalizer";
import { buildCategoryVariants } from "../class/_lib/challenge-service";

export interface RankedScoreRow {
  name: string;
  xp: number;
}

export interface NextRankMeta {
  gapToNext: number;
  nextRankName: string | null;
}

/**
 * محاسبهٔ خالص فاصلهٔ XP کاربر تا رتبهٔ بالاتر (یا ورود به ۱۰ برتر).
 * - نفر اول (`fullIdx === 0`): فاصله ۰ و بدون نفر بالاتر.
 * - ردهٔ ۲ به بعد (`fullIdx > 0`): اختلاف XP با نفر بلافاصله بالاتر (در تساوی XP حداقل ۱).
 * - خارج از جدول (`fullIdx < 0`): فاصله تا نفر دهم (یا آخرین نفر جدول اگر کمتر از ۱۰ نفر باشند).
 */
export function computeNextRankGap(
  allSorted: ReadonlyArray<RankedScoreRow>,
  fullIdx: number,
  myXp: number,
): NextRankMeta {
  if (allSorted.length === 0) return { gapToNext: 0, nextRankName: null };
  if (fullIdx === 0) return { gapToNext: 0, nextRankName: null };

  if (fullIdx > 0 && fullIdx < allSorted.length) {
    const above = allSorted[fullIdx - 1]!;
    const diff = above.xp - myXp;
    return {
      gapToNext: diff > 0 ? diff : 1,
      nextRankName: above.name,
    };
  }

  const thresholdIdx = Math.min(allSorted.length, 10) - 1;
  const threshold = allSorted[thresholdIdx]!;
  const diff = threshold.xp - myXp;
  return {
    gapToNext: diff > 0 ? diff : 1,
    nextRankName: threshold.name,
  };
}

const VARIANT_TO_PLAYABLE = new Map<string, PlayableGameKey>();
for (const item of PLAYABLE_GAME_CATALOG) {
  for (const variant of buildCategoryVariants(item.key)) {
    VARIANT_TO_PLAYABLE.set(variant.toLowerCase(), item.key);
  }
}

/** نگاشت نام‌های قدیمی و فعلی category در Attempt به کلید استاندارد ۱۶ بازی واقعی */
export function canonicalizePlayableGameCategory(raw: string | null | undefined): PlayableGameKey | null {
  const key = (raw ?? "").trim().toLowerCase();
  if (!key) return null;
  return VARIANT_TO_PLAYABLE.get(key) ?? null;
}

/**
 * یکتاسازی کلید نام بازیکن در رده‌بندی با نرمال‌سازی کامل فارسی/عربی (`ي←ی`، `ك←ک`، حذف تطویل و یکسان‌سازی فاصله/نیم‌فاصله).
 */
export function normalizeLeaderboardNameKey(raw: string | null | undefined): string {
  return normalizeSearchText(raw ?? "");
}

/**
 * شمارش تعداد بازیکنان یکتای فعال در هفتهٔ جاری برای هر یک از ۱۶ بازی قابل‌اجرا.
 * سبک و بدون واکشی detail برای تغذیهٔ نشان عددی در انتخابگر رده‌بندی بازی‌ها.
 */
export async function queryActiveGameCounts(
  book: string,
  weekStart: Date,
): Promise<Record<string, number>> {
  const allVariants = [...VARIANT_TO_PLAYABLE.keys()];
  const rows = await db.attempt.findMany({
    where: {
      book,
      category: { in: allVariants },
      createdAt: { gte: weekStart },
    },
    select: {
      category: true,
      name: true,
      userId: true,
    },
    take: 2500,
  });

  const userIds = [...new Set(rows.map((r) => r.userId).filter((u): u is string => !!u))];
  const users = userIds.length
    ? await db.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, username: true },
      })
    : [];
  const userMap = new Map(users.map((u) => [u.id, u.username]));

  const sets = new Map<PlayableGameKey, Set<string>>();
  for (const r of rows) {
    const canonical = canonicalizePlayableGameCategory(r.category);
    if (!canonical) continue;
    const display = (r.userId ? userMap.get(r.userId) : null) ?? r.name;
    const playerKey = normalizeLeaderboardNameKey(display);
    if (!playerKey) continue;
    let bucket = sets.get(canonical);
    if (!bucket) {
      bucket = new Set<string>();
      sets.set(canonical, bucket);
    }
    bucket.add(playerKey);
  }

  const counts: Record<string, number> = {};
  for (const [gameKey, players] of sets.entries()) {
    counts[gameKey] = players.size;
  }
  return counts;
}
