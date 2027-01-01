import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeBookId } from "../_lib/book";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { buildCategoryVariants } from "../class/_lib/challenge-service";
import { queryActiveGameCounts } from "./leaderboard-meta";
import {
  buildLeaderboardSnapshot,
  getIranianWeekStart,
  normalizeLeaderboardNameKey,
} from "./leaderboard-service";

export const dynamic = "force-dynamic";
export { normalizeLeaderboardNameKey };

/**
 * رده‌بندی هفتگی دوستانه (از شنبهٔ آغازین هفتهٔ ایرانی) + رده‌بندی تفکیکی هر بازی.
 * - `gapToNext` و `nextRankName` همیشه در O(1) همراه `me` محاسبه می‌شوند.
 * - `activeCounts` (شمارش بازیکنان فعال ۱۶ بازی) فقط هنگام `includeCounts=1` یا `includeMeta=1` کوئری می‌شود.
 */
export async function GET(req: NextRequest) {
  const rl = checkRate(req, "leaderboard:get", 90, 60_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);

  try {
    const { searchParams } = new URL(req.url);
    const book = normalizeBookId(searchParams.get("book"));
    const category = (searchParams.get("category") ?? "").trim().toLowerCase();
    const gameMode = category.length > 0;
    const includeCounts =
      searchParams.get("includeCounts") === "1" || searchParams.get("includeMeta") === "1";
    const guestNameParam = (
      searchParams.get("name") ??
      req.headers.get("x-visionone-name") ??
      ""
    ).trim();

    const weekStart = getIranianWeekStart();
    const session = await getServerSession(authOptions).catch(() => null);
    const userId = session?.user?.id ?? null;
    const sessionUsername =
      typeof (session?.user as { username?: unknown } | undefined)?.username === "string"
        ? (session!.user as { username: string }).username.trim()
        : "";

    const catVariants = gameMode ? buildCategoryVariants(category) : [];
    const rows = await db.attempt.findMany({
      where: {
        book,
        ...(gameMode ? { category: { in: catVariants } } : {}),
        createdAt: { gte: weekStart },
      },
      select: {
        name: true,
        userId: true,
        total: true,
        correct: true,
        ...(gameMode ? { detail: true } : {}),
      },
      take: 2000,
    });

    const userIds = [...new Set(rows.map((r) => r.userId).filter((u): u is string => !!u))];
    const users = userIds.length
      ? await db.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, username: true, avatar: true },
        })
      : [];
    const userMap = new Map(users.map((u) => [u.id, u]));

    const snapshot = buildLeaderboardSnapshot({
      rows,
      userMap,
      gameMode,
      userId,
      sessionUsername,
      guestNameParam,
    });

    const activeCounts = includeCounts ? await queryActiveGameCounts(book, weekStart) : undefined;

    return NextResponse.json({
      weekStart: weekStart.toISOString(),
      rows: snapshot.rows,
      me: snapshot.me,
      ...(includeCounts ? { activeCounts } : {}),
    });
  } catch (e) {
    console.error("GET /api/leaderboard error:", e);
    return NextResponse.json({ error: "خطا در دریافت رده‌بندی" }, { status: 500 });
  }
}
