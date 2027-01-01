import type { MissionView } from "@/lib/mission-store";
import type { SrsItem } from "@/lib/srs-store";
import { faNum } from "../shared";
import { ALL_GAMES, type GameInfo, type GameKey } from "./catalog";
import { deriveGamesHubInsights } from "./games-hub-helpers";

export type SmartPickSource = "mission" | "srs" | "unplayed" | "fallback";

export interface ActiveGameMission {
  id: string;
  title: string;
  progress: number;
  target: number;
  remaining: number;
  xp: number;
  pct: number;
}

export interface HubSmartPick {
  game: GameInfo;
  source: SmartPickSource;
  reason: string;
  activeMission: ActiveGameMission | null;
  /** حداکثر ۱ کارت برای هایلایت مأموریت امروز */
  missionGameKey: GameKey | null;
  weakSrsCount: number;
}

/** نگاشت مأموریت‌های روزانهٔ مرتبط با آزمایشگاه به بازی هدف (یا null برای مأموریت عمومی آزمایشگاه) */
const MISSION_GAME_MAP: Readonly<Record<string, GameKey | "any">> = {
  "flappy-1": "flappy-quiz",
  "wordle-win-2": "wordle",
  "memory-pairs-10": "memory",
  "match-1": "memory",
  "game-2": "any",
  "answers-20": "speed-quiz",
};

/** بازی‌های بهینه برای تقویت واژگان ضعیف SRS */
const SRS_PRACTICE_GAMES: readonly GameKey[] = [
  "cloze",
  "memory",
  "listening-hunt",
  "scramble",
];

function findGame(key: GameKey, games: readonly GameInfo[]): GameInfo | null {
  return games.find((g) => g.key === key) ?? null;
}

function countWeakSrsItems(
  srsItems: Readonly<Record<string, SrsItem>>,
  now: number,
): number {
  let count = 0;
  for (const item of Object.values(srsItems)) {
    if (!item) continue;
    const isDue = item.reps > 0 && item.dueAt <= now;
    if (item.wrong > 0 || (item.box <= 1 && isDue)) {
      count += 1;
    }
  }
  return count;
}

function pickLeastPlayedFrom(
  keys: readonly GameKey[],
  plays: Readonly<Record<string, number>>,
  games: readonly GameInfo[],
): GameInfo | null {
  let best: GameInfo | null = null;
  let minPlays = Infinity;
  for (const key of keys) {
    const info = findGame(key, games);
    if (!info) continue;
    const count = Math.max(0, plays[key] ?? 0);
    if (count < minPlays) {
      minPlays = count;
      best = info;
    }
  }
  return best;
}

export function computeHubSmartPick(params: {
  quests: readonly MissionView[];
  srsItems: Readonly<Record<string, SrsItem>>;
  plays: Readonly<Record<string, number>>;
  games?: readonly GameInfo[];
  now?: number;
}): HubSmartPick {
  const { quests, srsItems, plays, games = ALL_GAMES, now = Date.now() } = params;
  const insights = deriveGamesHubInsights(plays, games);
  const weakSrsCount = countWeakSrsItems(srsItems, now);

  // اولویت ۱: مأموریت روزانهٔ ناتمام مرتبط با بازی (اولویت با مأموریت بازی مشخص)
  const pendingGameMissions = quests.filter(
    (q) => !q.done && Object.prototype.hasOwnProperty.call(MISSION_GAME_MAP, q.id),
  );
  const prioritizedMission =
    pendingGameMissions.find((q) => MISSION_GAME_MAP[q.id] !== "any") ??
    pendingGameMissions[0] ??
    null;

  if (prioritizedMission) {
    const mapped = MISSION_GAME_MAP[prioritizedMission.id]!;
    const targetGame =
      mapped === "any"
        ? insights.recommendedGame
        : (findGame(mapped, games) ?? insights.recommendedGame);
    const target = Math.max(1, prioritizedMission.def.target);
    const progress = Math.min(target, Math.max(0, prioritizedMission.progress));
    const remaining = Math.max(1, target - progress);
    const pct = Math.min(100, Math.round((progress / target) * 100));

    return {
      game: targetGame,
      source: "mission",
      reason: `برای تکمیل مأموریت امروز · ${faNum(remaining)} مانده`,
      activeMission: {
        id: prioritizedMission.id,
        title: prioritizedMission.def.title,
        progress,
        target,
        remaining,
        xp: prioritizedMission.def.xp,
        pct,
      },
      missionGameKey: targetGame.key,
      weakSrsCount,
    };
  }

  // اولویت ۲: بازی مناسب برای تقویت واژگان ضعیف SRS
  if (weakSrsCount > 0) {
    const srsGame =
      pickLeastPlayedFrom(SRS_PRACTICE_GAMES, plays, games) ?? insights.recommendedGame;
    return {
      game: srsGame,
      source: "srs",
      reason: `برای تقویت ${faNum(weakSrsCount)} واژهٔ نیازمند مرور`,
      activeMission: null,
      missionGameKey: null,
      weakSrsCount,
    };
  }

  // اولویت ۳: اولین بازی کشف‌نشده
  if (insights.unplayedCount > 0) {
    return {
      game: insights.recommendedGame,
      source: "unplayed",
      reason: `کشف بازی تازه (${faNum(insights.unplayedCount)} بازی کشف‌نشده)`,
      activeMission: null,
      missionGameKey: null,
      weakSrsCount: 0,
    };
  }

  // اولویت ۴: کم‌تکرارترین / محبوب‌ترین بازی
  return {
    game: insights.recommendedGame,
    source: "fallback",
    reason: "پیشنهاد تمرین امروز بر اساس تاریخچهٔ تو",
    activeMission: null,
    missionGameKey: null,
    weakSrsCount: 0,
  };
}
