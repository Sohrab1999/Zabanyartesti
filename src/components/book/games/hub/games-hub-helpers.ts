/**
 * لایه منطق خالص استودیو آزمایشگاه ۱۵ بازی آموزشی و آرکید هوشمند:
 *  • مصرف مستقیم متادیتای مهارتی و دسته‌بندی از منبع حقیقت واحد (`@/lib/games-catalog`)
 *  • تحلیل میزان کشف آزمایشگاه، شمارش پویا برای تب‌ها و تفکیک بازی‌های شاخص
 *  • فیلتر و جست‌وجوی بازی‌ها بر اساس دسته‌بندی مهارتی، وضعیت کشف و عبارت متنی
 */

import { PLAYABLE_GAME_MAP, type GameCategory } from "@/lib/games-catalog";
import { ALL_GAMES, type GameInfo, type GameKey } from "./catalog";

export type GameCategoryFilter = "all" | GameCategory | "unplayed";

export interface GameCategoryMeta {
  category: GameCategory;
  skillLabel: string;
}

export interface GamesHubInsights {
  totalGames: number;
  exploredCount: number;
  unplayedCount: number;
  discoveryPct: number;
  favoriteGame: GameInfo | null;
  recommendedGame: GameInfo;
}

export const GAME_CATEGORY_TABS: readonly { id: GameCategoryFilter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "vocab-puzzle", label: "پازل و املا" },
  { id: "arcade-action", label: "سرعتی و اکشن" },
  { id: "grammar-audio", label: "جمله و شنیداری" },
  { id: "multiplayer-adventure", label: "رقابتی و ماجراجویی" },
  { id: "unplayed", label: "کشف‌نشده‌ها" },
];

export function getGameCategoryMeta(key: GameKey): GameCategoryMeta {
  const entry = PLAYABLE_GAME_MAP[key];
  if (!entry) return { category: "vocab-puzzle", skillLabel: "واژگان" };
  return { category: entry.category, skillLabel: entry.skill };
}

/**
 * محاسبهٔ شمارندهٔ پویا برای تمام تب‌های دسته‌بندی آزمایشگاه
 */
export function countGamesByCategory(
  plays: Readonly<Record<string, number>>,
  games: readonly GameInfo[] = ALL_GAMES,
): Record<GameCategoryFilter, number> {
  const counts: Record<GameCategoryFilter, number> = {
    all: games.length,
    "vocab-puzzle": 0,
    "arcade-action": 0,
    "grammar-audio": 0,
    "multiplayer-adventure": 0,
    unplayed: 0,
  };

  for (const g of games) {
    const meta = getGameCategoryMeta(g.key);
    counts[meta.category] += 1;
    if (Math.max(0, plays[g.key] ?? 0) === 0) {
      counts.unplayed += 1;
    }
  }

  return counts;
}

/**
 * استخراج بازی‌های شاخص (`tier === "featured"`) برای نمایش در ردیف Bento بالای ویترین
 */
export function getFeaturedHubGames(games: readonly GameInfo[] = ALL_GAMES): GameInfo[] {
  return games.filter((g) => g.tier === "featured");
}

/**
 * استخراج آمار کشف آزمایشگاه، محبوب‌ترین بازی و پیشنهاد هوشمند بعدی
 */
export function deriveGamesHubInsights(
  plays: Readonly<Record<string, number>>,
  games: readonly GameInfo[] = ALL_GAMES,
): GamesHubInsights {
  const totalGames = games.length;
  let exploredCount = 0;
  let favoriteGame: GameInfo | null = null;
  let maxPlays = 0;
  let firstUnplayed: GameInfo | null = null;
  let leastPlayed: GameInfo = games[0]!;
  let minPlays = Infinity;

  for (const g of games) {
    const count = Math.max(0, plays[g.key] ?? 0);
    if (count > 0) {
      exploredCount += 1;
      if (count > maxPlays) {
        maxPlays = count;
        favoriteGame = g;
      }
    } else if (!firstUnplayed) {
      firstUnplayed = g;
    }
    if (count < minPlays) {
      minPlays = count;
      leastPlayed = g;
    }
  }

  const unplayedCount = Math.max(0, totalGames - exploredCount);
  const discoveryPct =
    totalGames > 0 ? Math.min(100, Math.round((exploredCount / totalGames) * 100)) : 0;

  return {
    totalGames,
    exploredCount,
    unplayedCount,
    discoveryPct,
    favoriteGame,
    recommendedGame: firstUnplayed ?? leastPlayed,
  };
}

/**
 * فیلتر فهرست بازی‌های آزمایشگاه بر اساس دسته‌بندی مهارتی و جست‌وجوی متنی
 */
export function filterHubGames(
  plays: Readonly<Record<string, number>>,
  category: GameCategoryFilter,
  query: string,
  games: readonly GameInfo[] = ALL_GAMES,
): GameInfo[] {
  const q = query.trim().toLowerCase();

  return games.filter((g) => {
    const meta = getGameCategoryMeta(g.key);
    const count = Math.max(0, plays[g.key] ?? 0);

    if (category === "unplayed" && count > 0) return false;
    if (category !== "all" && category !== "unplayed" && meta.category !== category) {
      return false;
    }

    if (q.length > 0) {
      const hay = `${g.name} ${g.desc} ${meta.skillLabel} ${g.key}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

/**
 * انتخاب بازی بعدی در چرخه آزمایشگاه برای جابه‌جایی سریع از داخل بازی فعال
 */
export function getNextGameKey(
  current: GameKey,
  games: readonly GameInfo[] = ALL_GAMES,
): GameKey {
  const idx = games.findIndex((g) => g.key === current);
  if (idx < 0 || games.length === 0) return current;
  return games[(idx + 1) % games.length]!.key;
}
