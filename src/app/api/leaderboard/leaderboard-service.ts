/**
 * سرویس خالص تجمیع رده‌بندی هفتگی و محاسبهٔ جایگاه کاربر (`me` + `gapToNext`).
 * مستقل از لایهٔ HTTP و Prisma؛ محاسبهٔ `gapToNext` همیشه در O(1) انجام می‌شود و به `includeCounts` وابسته نیست.
 */

import { computeNextRankGap, normalizeLeaderboardNameKey } from "./leaderboard-meta";

export { normalizeLeaderboardNameKey };

export interface LeaderboardRow {
  name: string;
  avatar: string | null;
  xp: number;
  quizzes: number;
  answered: number;
  accuracy: number;
  bestScore?: number;
}

export interface LeaderboardMe {
  xp: number;
  rank: number;
  gapToNext: number;
  nextRankName: string | null;
}

export interface AttemptLeaderboardRecord {
  name: string | null;
  userId: string | null;
  total: number;
  correct: number;
  detail?: string | null;
}

export interface UserLeaderboardRecord {
  id: string;
  username: string;
  avatar: string | null;
}

/** آغاز هفتهٔ ایرانی (شنبه ساعت ۰۰:۰۰ به وقت محلی سرور) */
export function getIranianWeekStart(now = new Date()): Date {
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 1) % 7));
  return weekStart;
}

/** استخراج امن score عددی از detail (رشتهٔ JSON ذخیره‌شده در Attempt) */
export function extractBestScore(detail: string | null | undefined): number {
  if (!detail) return 0;
  try {
    const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
    const parsed: unknown = JSON.parse(detail);
    if (Array.isArray(parsed)) {
      let best = 0;
      for (const item of parsed) {
        const s = (item as { score?: unknown } | null)?.score;
        if (num(s)) best = Math.max(best, s);
      }
      return best;
    }
    if (parsed && typeof parsed === "object") {
      const s = (parsed as { score?: unknown }).score;
      return num(s) ? s : 0;
    }
    return 0;
  } catch {
    return 0;
  }
}

interface BuildLeaderboardInput {
  rows: ReadonlyArray<AttemptLeaderboardRecord>;
  userMap: ReadonlyMap<string, UserLeaderboardRecord>;
  gameMode: boolean;
  userId: string | null;
  sessionUsername: string;
  guestNameParam: string;
}

export interface BuildLeaderboardOutput {
  rows: LeaderboardRow[];
  me: LeaderboardMe | null;
}

/** تجمیع رکوردهای هفته، رتبه‌بندی و محاسبهٔ همیشه-فعال `gapToNext` برای کاربر جاری */
export function buildLeaderboardSnapshot(input: BuildLeaderboardInput): BuildLeaderboardOutput {
  const { rows, userMap, gameMode, userId, sessionUsername, guestNameParam } = input;

  interface Agg {
    name: string;
    avatar: string | null;
    xp: number;
    quizzes: number;
    answered: number;
    correct: number;
    best: number;
  }

  const groups = new Map<string, Agg>();
  for (const r of rows) {
    const u = r.userId ? userMap.get(r.userId) : undefined;
    const displayName = (u?.username ?? r.name ?? "").trim().replace(/\s+/g, " ");
    const key = normalizeLeaderboardNameKey(displayName);
    if (!key) continue;

    const g =
      groups.get(key) ?? {
        name: displayName,
        avatar: u?.avatar ?? null,
        xp: 0,
        quizzes: 0,
        answered: 0,
        correct: 0,
        best: 0,
      };
    if (!g.avatar && u?.avatar) g.avatar = u.avatar;
    if (u?.username) g.name = u.username.trim().replace(/\s+/g, " ");
    g.quizzes += 1;
    g.answered += r.total;
    g.correct += r.correct;
    g.xp += r.correct * 10 + 25;
    if (gameMode) {
      g.best = Math.max(g.best, extractBestScore(r.detail));
    }
    groups.set(key, g);
  }

  const allSorted: LeaderboardRow[] = [...groups.values()]
    .map((g) => ({
      name: g.name,
      avatar: g.avatar,
      xp: g.xp,
      quizzes: g.quizzes,
      answered: g.answered,
      accuracy: g.answered > 0 ? Math.round((g.correct / g.answered) * 100) : 0,
      ...(gameMode ? { bestScore: g.best } : {}),
    }))
    .sort((a, b) => b.xp - a.xp || b.accuracy - a.accuracy);

  const leaderboard = allSorted.slice(0, gameMode ? 10 : 20);

  let meBase: { xp: number; rank: number } | null = null;
  let myFullIdx = -1;
  const myRawName =
    (userId && userMap.get(userId)?.username) || sessionUsername || guestNameParam;
  const myKey = normalizeLeaderboardNameKey(myRawName);

  if (myKey) {
    const fullIdx = allSorted.findIndex((r) => normalizeLeaderboardNameKey(r.name) === myKey);
    if (fullIdx >= 0) {
      myFullIdx = fullIdx;
      meBase = { xp: allSorted[fullIdx]!.xp, rank: fullIdx + 1 };
    } else if (userId) {
      const mine = rows
        .filter((r) => r.userId === userId)
        .reduce((s, r) => s + r.correct * 10 + 25, 0);
      meBase = { xp: mine, rank: 0 };
    }
  } else if (userId) {
    const mine = rows
      .filter((r) => r.userId === userId)
      .reduce((s, r) => s + r.correct * 10 + 25, 0);
    meBase = { xp: mine, rank: 0 };
  }

  const me: LeaderboardMe | null = meBase
    ? { ...meBase, ...computeNextRankGap(allSorted, myFullIdx, meBase.xp) }
    : null;

  return { rows: leaderboard, me };
}
