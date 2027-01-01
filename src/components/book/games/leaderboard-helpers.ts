import {
  ALL_GAME_CATALOG,
  PLAYABLE_GAME_CATALOG,
  type CatalogGameKey,
  type PlayableGameKey,
} from "@/lib/games-catalog";

/** کلیدهای بازی — دقیقاً همان مقادیری که saveAttempt در Attempt.category می‌نویسد */
export type GameKey = CatalogGameKey;

/** کلیدهای ۱۶ بازی واقعی و قابل‌اجرا در آزمایشگاه بازی‌ها + دوئل آنلاین */
export type ActiveLeaderboardGameKey = PlayableGameKey;

/**
 * فهرست کامل ۲۲ بازی هم‌تراز با `CHALLENGE_GAMES` (سازگاری عقب‌رو با دیتابیس و چالش‌های کلاسی).
 * منبع حقیقت واحد: `src/lib/games-catalog.ts`
 */
export const LEADERBOARD_GAMES: { key: GameKey; name: string }[] = ALL_GAME_CATALOG.map((g) => ({
  key: g.key,
  name: g.name,
}));

/**
 * ۱۶ بازی واقعی و قابل‌اجرا جهت نمایش در رابط کاربری رده‌بندی بازی‌ها
 * (حذف ۶ بازی شبح غیرقابل‌اجرا از نوار انتخابگر).
 */
export const ACTIVE_LEADERBOARD_GAMES: { key: ActiveLeaderboardGameKey; name: string; skill: string }[] =
  PLAYABLE_GAME_CATALOG.map((g) => ({
    key: g.key,
    name: g.name,
    skill: g.skill,
  }));

export interface GameRow {
  name: string;
  avatar: string | null;
  xp: number;
  quizzes: number;
  answered: number;
  accuracy: number;
  bestScore?: number;
}

export interface GameBoardMe {
  xp: number;
  rank: number;
  gapToNext?: number;
  nextRankName?: string | null;
}

export interface GameBoard {
  weekStart: string;
  rows: GameRow[];
  me: GameBoardMe | null;
  activeCounts?: Record<string, number>;
}

export const RANK_MEDALS = ["🥇", "🥈", "🥉"] as const;
