import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { localDateKey } from "@/lib/local-day-math";
import { BOOK_IDS, isValidBookId, normalizeBookId } from "../_lib/book";
import { withApiGuard } from "../_lib/with-guard";

export const dynamic = "force-dynamic";

export const VALID_BOOKS = BOOK_IDS;
export type ValidBook = (typeof VALID_BOOKS)[number];

const RANGE_DAYS = 90;
const TREND_DAYS = 30;

export const isValidCompareBook = isValidBookId;

interface BookSummary {
  book: ValidBook;
  attempts: number;
  answered: number;
  correct: number;
  accuracy: number | null;
  best: number | null;
  lastActivity: string | null;
}

interface TrendPoint {
  date: string;
  accuracy: number;
}

export const GET = withApiGuard(
  { key: "compare:get", limit: 60, windowMs: 60_000, logRoute: "compare" },
  async (_req: NextRequest) => {
    try {
      const now = new Date();
      const ninetyDaysAgo = new Date(now);
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - RANGE_DAYS);
      const thirtyDaysAgo = new Date(now);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - TREND_DAYS);

      const [grouped, recent] = await Promise.all([
        db.attempt.groupBy({
          by: ["book"],
          _count: { _all: true },
          _sum: { total: true, correct: true },
          _max: { createdAt: true },
        }),
        db.attempt.findMany({
          where: { createdAt: { gte: ninetyDaysAgo } },
          select: { book: true, correct: true, total: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 5000,
        }),
      ]);

      const aggByBook = new Map<
        ValidBook,
        { attempts: number; answered: number; correct: number; lastCreatedAt: Date | null }
      >();
      for (const g of grouped) {
        if (!isValidCompareBook(g.book)) continue;
        const book = normalizeBookId(g.book);
        const prev = aggByBook.get(book);
        const gLast = g._max?.createdAt ?? null;
        const lastCreatedAt =
          prev?.lastCreatedAt && gLast
            ? (prev.lastCreatedAt > gLast ? prev.lastCreatedAt : gLast)
            : (prev?.lastCreatedAt ?? gLast);
        aggByBook.set(book, {
          attempts: (prev?.attempts ?? 0) + g._count._all,
          answered: (prev?.answered ?? 0) + (g._sum.total ?? 0),
          correct: (prev?.correct ?? 0) + (g._sum.correct ?? 0),
          lastCreatedAt,
        });
      }

      const bestByBook = new Map<ValidBook, number>();
      const lastByBook = new Map<ValidBook, string>();
      for (const r of recent) {
        if (!isValidCompareBook(r.book)) continue;
        const book = normalizeBookId(r.book);
        const pct = r.total > 0 ? Math.round((r.correct / r.total) * 100) : 0;
        const prevBest = bestByBook.get(book) ?? -1;
        if (pct > prevBest) bestByBook.set(book, pct);
        if (!lastByBook.has(book)) {
          lastByBook.set(book, r.createdAt.toISOString());
        }
      }

      const books: BookSummary[] = VALID_BOOKS.map((book) => {
        const agg = aggByBook.get(book);
        const attempts = agg?.attempts ?? 0;
        const answered = agg?.answered ?? 0;
        const correct = agg?.correct ?? 0;
        const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : null;
        return {
          book,
          attempts,
          answered,
          correct,
          accuracy,
          best: bestByBook.get(book) ?? (attempts > 0 ? (accuracy ?? 0) : null),
          lastActivity:
            lastByBook.get(book) ?? (agg?.lastCreatedAt ? agg.lastCreatedAt.toISOString() : null),
        };
      });

      const heatByBook = new Map<ValidBook, Map<string, number>>();
      const trendByBook = new Map<ValidBook, Map<string, { correct: number; total: number }>>();
      for (const a of recent) {
        if (!isValidCompareBook(a.book)) continue;
        const book = normalizeBookId(a.book);
        const key = localDateKey(a.createdAt);

        const heat = heatByBook.get(book) ?? new Map<string, number>();
        heat.set(key, (heat.get(key) ?? 0) + 1);
        heatByBook.set(book, heat);

        if (a.createdAt >= thirtyDaysAgo) {
          const tr = trendByBook.get(book) ?? new Map<string, { correct: number; total: number }>();
          const cell = tr.get(key) ?? { correct: 0, total: 0 };
          cell.correct += a.correct;
          cell.total += a.total;
          tr.set(key, cell);
          trendByBook.set(book, tr);
        }
      }

      const heatmap: Record<string, Record<string, number>> = {};
      for (const [book, days] of heatByBook) {
        heatmap[book] = Object.fromEntries(days);
      }

      const trend: Record<string, TrendPoint[]> = {};
      for (const [book, days] of trendByBook) {
        trend[book] = [...days.entries()]
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
          .map(([date, s]) => ({
            date,
            accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
          }));
      }

      return NextResponse.json({ books, heatmap, trend, rangeDays: RANGE_DAYS });
    } catch (e) {
      console.error("GET /api/compare error:", e);
      return NextResponse.json({ error: "خطا در دریافت آمار مقایسه‌ای" }, { status: 500 });
    }
  },
);
