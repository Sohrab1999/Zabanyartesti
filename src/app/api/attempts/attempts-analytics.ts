import type { BookId } from "@/data/books/types";
import { db } from "@/lib/db";
import { loadStaticBookQuestions, type RawQuestionRecord } from "@/lib/questions-fallback";
import { normalizeBookId } from "../_lib/book";
import { normalizeLeaderboardNameKey } from "../leaderboard/route";

export interface LeaderRow {
  name: string;
  quizzes: number;
  answered: number;
  accuracy: number;
  best: number;
  lastPlayed: string;
}

export interface RawLeaderAttemptRow {
  name: string | null;
  userId?: string | null;
  total: number;
  correct: number;
  createdAt: Date;
}

export function buildLeaderboard(
  namedRows: RawLeaderAttemptRow[],
  userMap?: ReadonlyMap<string, string>,
): LeaderRow[] {
  const groups = new Map<
    string,
    { name: string; quizzes: number; answered: number; correct: number; best: number; last: Date }
  >();
  for (const row of namedRows) {
    const rawName =
      row.name && row.name.trim()
        ? row.name
        : row.userId
          ? (userMap?.get(row.userId) ?? "")
          : "";
    const displayName = rawName.trim().replace(/\s+/g, " ");
    const key = normalizeLeaderboardNameKey(displayName);
    if (!key) continue;
    const g = groups.get(key) ?? {
      name: displayName,
      quizzes: 0,
      answered: 0,
      correct: 0,
      best: 0,
      last: row.createdAt,
    };
    g.quizzes += 1;
    g.answered += row.total;
    g.correct += row.correct;
    g.best = Math.max(g.best, row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0);
    if (row.createdAt > g.last) {
      g.last = row.createdAt;
      g.name = displayName;
    }
    groups.set(key, g);
  }
  return [...groups.values()]
    .map((g) => ({
      name: g.name,
      quizzes: g.quizzes,
      answered: g.answered,
      accuracy: g.answered > 0 ? Math.round((g.correct / g.answered) * 100) : 0,
      best: g.best,
      lastPlayed: g.last.toISOString(),
    }))
    .sort((a, b) => b.best - a.best || b.accuracy - a.accuracy || b.quizzes - a.quizzes)
    .slice(0, 20);
}

export async function resolveLeaderboardWithUsers(
  rows: RawLeaderAttemptRow[],
): Promise<LeaderRow[]> {
  const missingUserIds = [
    ...new Set(
      rows
        .filter((r) => (!r.name || !r.name.trim()) && r.userId)
        .map((r) => r.userId as string),
    ),
  ];
  if (missingUserIds.length === 0) {
    return buildLeaderboard(rows);
  }
  const users = await db.user.findMany({
    where: { id: { in: missingUserIds } },
    select: { id: true, username: true },
  });
  const userMap = new Map(users.map((u) => [u.id, u.username]));
  return buildLeaderboard(rows, userMap);
}

export async function buildTopMisses(
  book: string,
  detailRows: Array<{ detail: string | null }>,
) {
  const missCount = new Map<string, number>();
  for (const row of detailRows) {
    if (!row.detail) continue;
    try {
      const parsed = JSON.parse(row.detail) as unknown;
      if (!Array.isArray(parsed)) continue;
      for (const item of parsed) {
        const it = item as { id?: unknown; chosen?: unknown; answer?: unknown };
        if (
          typeof it.id === "string" &&
          typeof it.chosen === "number" &&
          typeof it.answer === "number" &&
          it.chosen !== it.answer
        ) {
          missCount.set(it.id, (missCount.get(it.id) ?? 0) + 1);
        }
      }
    } catch {
      /* skip malformed detail */
    }
  }
  const topIds = [...missCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  if (!topIds.length) return [];

  const targetIds = topIds.map(([id]) => id);
  const qRows = await db.question.findMany({
    where: { id: { in: targetIds }, book },
  });
  const qMap = new Map<string, RawQuestionRecord>(qRows.map((q) => [q.id, q]));

  const missingIds = targetIds.filter((id) => !qMap.has(id));
  if (missingIds.length > 0) {
    const bookId: BookId = normalizeBookId(book);
    const staticRows = await loadStaticBookQuestions({ book: bookId, ids: missingIds });
    for (const sq of staticRows) {
      qMap.set(sq.id, sq);
    }
  }

  return topIds
    .filter(([id]) => qMap.has(id))
    .map(([id, misses]) => {
      const q = qMap.get(id)!;
      let options: string[] = [];
      try {
        options = JSON.parse(q.options) as string[];
      } catch {
        options = [];
      }
      return {
        id: q.id,
        text: q.text,
        options,
        answer: q.answer,
        category: q.category,
        misses,
      };
    });
}

export function buildPulse(rows: Array<{ correct: number; total: number }>) {
  return {
    players: rows.length,
    avg:
      rows.length > 0
        ? Math.round(
            rows.reduce((s, a) => s + (a.total > 0 ? (a.correct / a.total) * 100 : 0), 0) /
              rows.length,
          )
        : null,
    best:
      rows.length > 0
        ? Math.round(
            rows.reduce((m, a) => Math.max(m, a.total > 0 ? (a.correct / a.total) * 100 : 0), 0),
          )
        : null,
  };
}
