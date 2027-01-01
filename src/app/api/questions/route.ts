import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { shuffle } from "@/lib/utils";
import {
  getStaticBookQuestionsMeta,
  hashSeed,
  loadStaticBookQuestions,
  type RawQuestionRecord,
  seededShuffle,
  todayKey,
  weekIndexOf,
  weekKeyOf,
} from "@/lib/questions-fallback";
import { normalizeBookId } from "../_lib/book";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";

export const dynamic = "force-dynamic";

export interface QuizQuestionDto {
  id: string;
  category: string;
  lesson: number;
  scope: string;
  text: string;
  options: string[];
  answer: number;
  level: string;
  explanation: string | null;
}

const LEVEL_KEYS = ["آموزشی", "متوسط", "استاندارد", "کنکوری"] as const;

export function parseLessonParam(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === "all") return undefined;
  const n = Number(trimmed);
  if (!Number.isInteger(n) || n < 0 || n > 50) return undefined;
  return n;
}

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "questions:get", 90, 60_000);
  if (!rl.ok) {
    logEvent("questions", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    const { searchParams } = new URL(req.url);
    const book = normalizeBookId(searchParams.get("book"));
    const rawCat = (searchParams.get("category") ?? "all").trim().toLowerCase() || "all";
    const category = rawCat === "vocab" ? "vocabulary" : rawCat;
    const parsedLesson = parseLessonParam(searchParams.get("lesson"));
    const level = (searchParams.get("level") ?? "all").trim() || "all";
    const count = Math.min(
      Math.max(parseInt(searchParams.get("count") ?? "10", 10) || 10, 1),
      100,
    );
    const idsParam = searchParams.get("ids");
    const daily = searchParams.get("daily") === "1";
    const weekly = searchParams.get("weekly") === "1";
    const meta = searchParams.get("meta") === "1";

    if (meta) {
      const [byLevel, byCategory, total] = await Promise.all([
        db.question.groupBy({ by: ["level"], _count: true, where: { book } }),
        db.question.groupBy({ by: ["category"], _count: true, where: { book } }),
        db.question.count({ where: { book } }),
      ]);
      if (total === 0) {
        const fallbackMeta = await getStaticBookQuestionsMeta(book);
        return NextResponse.json(fallbackMeta);
      }
      return NextResponse.json({
        total,
        byLevel: Object.fromEntries(byLevel.map((l) => [l.level, l._count])),
        byCategory: Object.fromEntries(byCategory.map((c) => [c.category, c._count])),
      });
    }

    const where: { book: string; category?: string; lesson?: number; level?: string } = { book };
    if (category !== "all") where.category = category;
    if (parsedLesson !== undefined) where.lesson = parsedLesson;
    if (!daily && !weekly && level !== "all" && (LEVEL_KEYS as readonly string[]).includes(level)) {
      where.level = level;
    }

    const ids = idsParam
      ? idsParam
          .split(",")
          .map((s) => s.trim())
          .filter((s) => /^[a-z0-9_-]{6,64}$/i.test(s))
          .slice(0, 100)
      : [];

    let pool: RawQuestionRecord[] = ids.length
      ? await db.question.findMany({ where: { id: { in: ids }, book } })
      : await db.question.findMany({ where });

    if (ids.length > 0) {
      const foundIds = new Set(pool.map((q) => q.id));
      const missingIds = ids.filter((id) => !foundIds.has(id));
      if (missingIds.length > 0) {
        const staticMissing = await loadStaticBookQuestions({
          book,
          category: where.category,
          lesson: where.lesson,
          level: where.level,
          ids: missingIds,
        });
        pool = [...pool, ...staticMissing];
      }
    } else if (pool.length === 0) {
      pool = await loadStaticBookQuestions({
        book,
        category: where.category,
        lesson: where.lesson,
        level: where.level,
      });
    }

    if (pool.length === 0) {
      return NextResponse.json({ questions: [], pool: 0 });
    }

    let picked;
    if (daily) {
      const seed = hashSeed(`${book}:${todayKey()}`);
      picked = seededShuffle(pool, seed).slice(0, Math.min(count, pool.length));
    } else if (weekly) {
      const seed = hashSeed(`${book}:${weekKeyOf()}`);
      picked = seededShuffle(pool, seed).slice(0, Math.min(count, pool.length));
    } else {
      picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    }

    if (ids.length > 0) {
      picked.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    }

    const questions: QuizQuestionDto[] = picked.map((q) => {
      let options: string[] = [];
      try {
        options = JSON.parse(q.options) as string[];
      } catch {
        options = [];
      }
      return {
        id: q.id,
        category: q.category,
        lesson: q.lesson,
        scope: q.scope,
        text: q.text,
        options,
        answer: q.answer,
        level: q.level,
        explanation: q.explanation,
      };
    });

    return NextResponse.json({
      questions,
      pool: pool.length,
      daily: daily ? todayKey() : undefined,
      weekly: weekly ? { week: weekKeyOf(), index: weekIndexOf() } : undefined,
    });
  } catch (e) {
    console.error("GET /api/questions error:", e);
    return NextResponse.json({ error: "خطا در دریافت سؤالات" }, { status: 500 });
  }
}
