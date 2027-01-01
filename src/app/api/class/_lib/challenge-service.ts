/**
 * سرویس محاسبات رده‌بندی و اعتبارسنجی «چالش بازی کلاس» (G4-03 — بهینه‌سازی‌شده در فاز ۳).
 * تفکیک‌شده از `src/app/api/class/[code]/challenge/route.ts` برای رعایت سقف خطوط و تفکیک لایه‌ها،
 * و استفاده از `db.attempt.groupBy` به‌جای واکشی رکوردهای خام `Attempt`.
 */

import { db } from "@/lib/db";
import { normalizeBookId } from "../../_lib/book";
import { buildMemberNameVariants, normalizeMemberNameKey } from "./teacher-analytics";

export interface ChallengeLeaderboardRow {
  name: string;
  plays: number;
  bestScore: number;
  reachedGoal: boolean;
}

export const VALID_CHALLENGE_CATEGORIES = [
  "memory",
  "scramble",
  "cloze",
  "word-search",
  "speed-quiz",
  "flappy-quiz",
  "snakes-ladders",
  "crossword",
  "wordle",
  "hangman",
  "sentence-builder",
  "duel",
  "duel-online",
  "listening-hunt",
  "adventure-map",
  "fps-shooter",
  "spelling-bee",
  "20-questions",
  "odd-one-out",
  "riddles",
  "proverbs",
  "connections",
] as const;

const VALID_CHALLENGE_SET = new Set<string>(VALID_CHALLENGE_CATEGORIES);
const CHALLENGE_CATEGORY_SYNONYMS: Readonly<Record<string, string>> = {
  match: "memory",
};

/** نرمال‌سازی کلید بازی چالش کلاس (نگاشت هم‌معنی `match` به `memory`) */
export function normalizeChallengeCategory(cat: unknown): string {
  if (typeof cat !== "string") return "";
  const lower = cat.trim().toLowerCase();
  return CHALLENGE_CATEGORY_SYNONYMS[lower] ?? lower;
}

/** نرمال‌سازی نام بازیکن برای تطبیق غیرحساس به فاصله و حروف بزرگ/کوچک لاتین */
export function normalizeChallengeNameKey(name: string | null | undefined): string {
  return (name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

/** امتیاز هر Attempt — فرمول XP رده‌بندی سراسری (۱۰×پاسخ درست + ۲۵ پاداش کامل‌کردن) */
export function attemptScore(correct: number): number {
  return correct * 10 + 25;
}

/** کلید بازی معتبر: یکی از ۲۲ بازی کاتالوگ چالش کلاس (یا مترادف `match`) */
export function isValidCategory(cat: unknown): cat is string {
  const norm = normalizeChallengeCategory(cat);
  return Boolean(norm) && VALID_CHALLENGE_SET.has(norm);
}

/** حداقل امتیاز معتبر: عدد صحیح ۱ تا ۱۰۰۰۰ */
export function isValidMinScore(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 10000;
}

function buildSingleCategoryVariants(rawCategory: string): string[] {
  const trimmed = rawCategory.trim();
  const lower = trimmed.toLowerCase();
  if (!lower) return [];
  const upper = lower.toUpperCase();
  const hyphenTitle = lower
    .split(/([-_\s]+)/)
    .map((part) => (/^[-_\s]+$/.test(part) ? part : part ? part[0]!.toUpperCase() + part.slice(1) : ""))
    .join("");
  const firstCap = lower[0]!.toUpperCase() + lower.slice(1);
  return [lower, upper, hyphenTitle, firstCap, trimmed].filter(Boolean);
}

/** تولید واریانت‌های حروف کوچک، بزرگ، Title-Case و هم‌معنی (`memory`/`match`) برای کوئری در SQLite */
export function buildCategoryVariants(rawCategory: string | null | undefined): string[] {
  const trimmed = (rawCategory ?? "").trim();
  const lower = trimmed.toLowerCase();
  if (!lower) return [];
  const base = buildSingleCategoryVariants(trimmed);
  if (lower === "memory" || lower === "match") {
    const syn = lower === "memory" ? "match" : "memory";
    return [...new Set([...base, ...buildSingleCategoryVariants(syn)])];
  }
  return [...new Set(base)];
}

export function buildChallengeMemberScope(
  memberDisplayNames: readonly string[],
  users: ReadonlyArray<{ id: string; username: string }>,
) {
  const memberKeySet = new Set<string>();
  const queryNameSet = new Set<string>();
  const canonicalByKey = new Map<string, string>();
  for (const raw of memberDisplayNames) {
    const clean = raw.trim().replace(/\s+/g, " ");
    const norm = normalizeMemberNameKey(clean);
    if (!norm) continue;
    memberKeySet.add(norm);
    if (!canonicalByKey.has(norm)) canonicalByKey.set(norm, clean);
    for (const v of buildMemberNameVariants(raw)) queryNameSet.add(v);
  }
  const keyByUserId = new Map<string, string>();
  for (const u of users) {
    const k = normalizeMemberNameKey(u.username);
    if (k && memberKeySet.has(k)) keyByUserId.set(u.id, k);
  }
  return { memberKeySet, canonicalByKey, queryNames: [...queryNameSet], keyByUserId };
}

/** ساخت جدول رده‌بندی چالش فعال کلاس با کوئری تجمیعی `groupBy` محدود به اعضای همان کلاس */
export async function buildChallengeLeaderboard(params: {
  classroomId: string;
  book: string;
  category: string;
  createdAt: Date;
  minScore: number;
}): Promise<ChallengeLeaderboardRow[]> {
  const memberRows = await db.classMember.findMany({
    where: { classroomId: params.classroomId },
    select: { displayName: true },
  });
  if (memberRows.length === 0) return [];

  const preScope = buildChallengeMemberScope(
    memberRows.map((m) => m.displayName),
    [],
  );
  if (preScope.queryNames.length === 0) return [];

  const matchedUsers = await db.user.findMany({
    where: { username: { in: preScope.queryNames } },
    select: { id: true, username: true },
  });
  const scope = buildChallengeMemberScope(
    memberRows.map((m) => m.displayName),
    matchedUsers,
  );
  const userIds = [...scope.keyByUserId.keys()];
  const safeBook = normalizeBookId(params.book);
  const catVariants = buildCategoryVariants(params.category);

  const grouped = await db.attempt.groupBy({
    by: ["name", "userId"],
    where: {
      book: safeBook,
      category: catVariants.length === 1 ? catVariants[0]! : { in: catVariants },
      createdAt: { gte: params.createdAt },
      OR: [{ name: { in: scope.queryNames } }, ...(userIds.length > 0 ? [{ userId: { in: userIds } }] : [])],
    },
    _count: { _all: true },
    _max: { correct: true },
  });

  const groups = new Map<string, { name: string; plays: number; bestScore: number }>();
  for (const r of grouped) {
    const userKey = r.userId ? scope.keyByUserId.get(r.userId) : undefined;
    const nameKey = normalizeMemberNameKey(r.name);
    const normKey = userKey ?? (scope.memberKeySet.has(nameKey) ? nameKey : "");
    if (!normKey || !scope.memberKeySet.has(normKey)) continue;
    const displayName = scope.canonicalByKey.get(normKey) ?? (r.name ?? "").trim().replace(/\s+/g, " ");
    if (!displayName) continue;
    const plays = r._count._all;
    const score = attemptScore(r._max.correct ?? 0);
    const g = groups.get(normKey);
    if (g) {
      g.plays += plays;
      if (score > g.bestScore) g.bestScore = score;
    } else {
      groups.set(normKey, { name: displayName, plays, bestScore: score });
    }
  }

  return [...groups.values()]
    .map((g) => ({ name: g.name, plays: g.plays, bestScore: g.bestScore, reachedGoal: g.bestScore >= params.minScore }))
    .sort((a, b) => b.bestScore - a.bestScore || b.plays - a.plays)
    .slice(0, 50);
}
