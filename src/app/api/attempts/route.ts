import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { normalizeBookId } from "../_lib/book";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import { buildPulse, buildTopMisses, resolveLeaderboardWithUsers } from "./attempts-analytics";

export const dynamic = "force-dynamic";

const DETAIL_MAX = 64 * 1024;

function clampInt(val: unknown, min: number, max: number, fallback = 0): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

export function serializeAttemptDetail(raw: unknown): string | null {
  if (raw === undefined || raw === null) return null;
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw.trim()) : raw;
    if (parsed === null || typeof parsed !== "object") return null;
    const serialized = JSON.stringify(parsed);
    return serialized.length <= DETAIL_MAX ? serialized : null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const rl = checkRate(req, "attempts:post", 30, 60_000);
  if (!rl.ok) {
    logEvent("attempts", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    let body: {
      book?: string; category?: string; lesson?: number;
      total?: number; correct?: number; duration?: number;
      name?: string; detail?: unknown;
    };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
    }
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "داده نامعتبر" }, { status: 400 });
    }

    const book = normalizeBookId(body.book);
    const total = clampInt(body.total, 0, 500, 0);
    if (total <= 0) return NextResponse.json({ error: "داده نامعتبر" }, { status: 400 });
    const correct = clampInt(body.correct, 0, total, 0);
    const lesson = clampInt(body.lesson, 0, 50, 0);
    const duration = clampInt(body.duration, 0, 14400, 0);

    const session = await getServerSession(authOptions).catch(() => null);
    const userId = session?.user?.id ?? null;
    const sessionUsername =
      typeof session?.user?.username === "string"
        ? session.user.username.trim().replace(/\s+/g, " ").slice(0, 40)
        : "";
    const cleanCategory =
      typeof body.category === "string" && body.category.trim()
        ? body.category.trim().toLowerCase().slice(0, 40)
        : "all";
    const cleanName =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim().replace(/\s+/g, " ").slice(0, 40)
        : sessionUsername;

    const attempt = await db.attempt.create({
      data: {
        book,
        category: cleanCategory,
        lesson,
        total,
        correct,
        duration,
        name: cleanName || null,
        detail: serializeAttemptDetail(body.detail),
        userId,
      },
    });

    return NextResponse.json({ ok: true, id: attempt.id });
  } catch (e) {
    console.error("POST /api/attempts error:", e);
    return NextResponse.json({ error: "خطا در ذخیره نتیجه" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "attempts:get", 90, 60_000);
  if (!rl.ok) {
    logEvent("attempts", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    const { searchParams } = new URL(req.url);
    const book = normalizeBookId(searchParams.get("book"));

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 1) % 7));

    const [last150, agg, dailyToday, weeklyThisWeek, namedRows] = await Promise.all([
      db.attempt.findMany({
        where: { book },
        orderBy: { createdAt: "desc" },
        take: 150,
        select: {
          id: true,
          category: true,
          lesson: true,
          total: true,
          correct: true,
          duration: true,
          name: true,
          detail: true,
          createdAt: true,
        },
      }),
      db.attempt.aggregate({
        where: { book },
        _count: { _all: true },
        _sum: { total: true, correct: true, duration: true },
      }),
      db.attempt.findMany({
        where: { book, category: "daily", createdAt: { gte: startOfToday } },
        select: { correct: true, total: true },
        orderBy: { createdAt: "desc" },
        take: 300,
      }),
      db.attempt.findMany({
        where: { book, category: "weekly", createdAt: { gte: weekStart } },
        select: { correct: true, total: true },
        orderBy: { createdAt: "desc" },
        take: 300,
      }),
      db.attempt.findMany({
        where: { book, OR: [{ name: { not: null } }, { userId: { not: null } }] },
        orderBy: { createdAt: "desc" },
        take: 500,
        select: { name: true, userId: true, total: true, correct: true, createdAt: true },
      }),
    ]);

    const recent = last150.slice(0, 8);
    const chart = last150.slice(0, 20);
    const sumTotal = agg._sum.total ?? 0;
    const sumCorrect = agg._sum.correct ?? 0;
    const sumDuration = agg._sum.duration ?? 0;
    const bestPercent = last150.slice(0, 60).reduce(
      (max, a) => Math.max(max, a.total > 0 ? (a.correct / a.total) * 100 : 0),
      0,
    );

    const [leaderboard, topMisses] = await Promise.all([
      resolveLeaderboardWithUsers(namedRows),
      buildTopMisses(book, last150),
    ]);

    return NextResponse.json({
      recent: recent.map((a) => ({
        id: a.id, category: a.category, lesson: a.lesson, total: a.total,
        correct: a.correct, duration: a.duration, name: a.name, createdAt: a.createdAt,
      })),
      chart: chart
        .map((a) => ({
          id: a.id,
          accuracy: a.total > 0 ? Math.round((a.correct / a.total) * 100) : 0,
          category: a.category,
          createdAt: a.createdAt,
        }))
        .reverse(),
      leaderboard,
      topMisses,
      dailyPulse: buildPulse(dailyToday),
      weeklyPulse: buildPulse(weeklyThisWeek),
      stats: {
        attempts: agg._count._all,
        sumTotal,
        sumCorrect,
        sumDuration,
        accuracy: sumTotal > 0 ? Math.round((sumCorrect / sumTotal) * 100) : 0,
        best: Math.round(bestPercent),
      },
    });
  } catch (e) {
    console.error("GET /api/attempts error:", e);
    return NextResponse.json({ error: "خطا در دریافت نتایج" }, { status: 500 });
  }
}
