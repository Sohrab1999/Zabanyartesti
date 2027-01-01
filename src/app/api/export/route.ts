import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { OFFLINE_QUEUE_KEY } from "@/lib/offline-queue";
import { normalizeBookId } from "../_lib/book";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import { normalizeNoteWord } from "../notes/route";

export const dynamic = "force-dynamic";

/**
 * اکسپورت کامل دادهٔ کاربر لاگین‌شده — فاز ۱۰، ۲۱ و ۷۸ نقشه راه جامع.
 * بدون پارامتر؛ خروجی همان چیزی است که مسیر ایمپورت می‌پذیرد (version: 2).
 * سقف‌ها: progress ۳۰۰۰ · attempts ۵۰۰ (آخر) · reviewStates ۶۰۰۰ · wordNotes ۱۵۰۰
 */

export const MAX_PROGRESS = 3000;
export const MAX_ATTEMPTS = 500;
export const MAX_STATES = 6000;
export const MAX_NOTES = 1500;

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "export:get", 90, 60_000);
  if (!rl.ok) { logEvent("export", "rate-limited"); return rateLimited(rl.retryAfter); }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "برای دریافت خروجی کامل ابتدا وارد شو" },
        { status: 401 },
      );
    }
    const userId = session.user.id;

    const [user, progressRows, attemptRows, stateRows, noteRows] = await Promise.all([
      db.user.findUnique({
        where: { id: userId },
        select: { username: true, avatar: true, grade: true, createdAt: true },
      }),
      db.progress.findMany({
        where: { userId },
        select: { key: true, value: true },
        orderBy: { key: "asc" },
        take: MAX_PROGRESS,
      }),
      db.attempt.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: MAX_ATTEMPTS,
        select: {
          book: true,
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
      db.reviewState.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: MAX_STATES,
        select: {
          book: true,
          cardKey: true,
          cardType: true,
          chapter: true,
          ease: true,
          interval: true,
          reps: true,
          lapses: true,
          streak: true,
          dueAt: true,
          lastGrade: true,
          updatedAt: true,
        },
      }),
      db.wordNote.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: MAX_NOTES,
        select: { book: true, word: true, note: true, createdAt: true, updatedAt: true },
      }),
    ]);

    const seenNotes = new Set<string>();
    const cleanWordNotes = [];
    for (const n of noteRows) {
      const book = normalizeBookId(n.book);
      const word = normalizeNoteWord(n.word) ?? n.word.trim().toLowerCase();
      const key = `${book}:${word}`;
      if (!word || seenNotes.has(key)) continue;
      seenNotes.add(key);
      cleanWordNotes.push({
        ...n,
        book,
        word,
        createdAt: n.createdAt.toISOString(),
        updatedAt: n.updatedAt.toISOString(),
      });
    }

    return NextResponse.json({
      ok: true,
      exportedAt: new Date().toISOString(),
      version: 2,
      server: {
        profile: user
          ? { ...user, createdAt: user.createdAt.toISOString() }
          : null,
        progress: progressRows
          .filter((r) => r.key.startsWith("visionone:") && r.key !== OFFLINE_QUEUE_KEY)
          .map((r) => ({ key: r.key, value: r.value }))
          .slice(0, MAX_PROGRESS),
        attempts: attemptRows
          .map((a) => ({
            ...a,
            book: normalizeBookId(a.book),
            createdAt: a.createdAt.toISOString(),
          }))
          .slice(0, MAX_ATTEMPTS),
        reviewStates: stateRows
          .map((s) => ({
            ...s,
            book: normalizeBookId(s.book),
            cardKey: s.cardKey.trim().replace(/\s+/g, " "),
            dueAt: s.dueAt.toISOString(),
            updatedAt: s.updatedAt.toISOString(),
          }))
          .slice(0, MAX_STATES),
        wordNotes: cleanWordNotes.slice(0, MAX_NOTES),
      },
    });
  } catch (e) {
    console.error("GET /api/export error:", e);
    return NextResponse.json({ error: "ساخت خروجی ممکن نشد" }, { status: 500 });
  }
}
