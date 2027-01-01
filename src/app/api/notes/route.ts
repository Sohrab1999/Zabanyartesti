import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import { BOOK_IDS, isValidBookId, normalizeBookId } from "../_lib/book";

export const dynamic = "force-dynamic";

const BOOKS = BOOK_IDS;
const WORD_MIN = 1;
const WORD_MAX = 40;
const NOTE_MIN = 1;
const NOTE_MAX = 500;
export const MAX_NOTES_TAKE = 1500;

function cleanText(v: unknown, min: number, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= min && t.length <= max ? t : null;
}

export function normalizeNoteWord(v: unknown): string | null {
  const cleaned = cleanText(v, WORD_MIN, WORD_MAX);
  return cleaned ? cleaned.replace(/\s+/g, " ").toLowerCase() : null;
}

function buildBookVariants(book: string, rawBook?: unknown): string[] {
  const set = new Set<string>([book, book.toUpperCase()]);
  if (typeof rawBook === "string" && rawBook.trim()) set.add(rawBook.trim());
  return Array.from(set);
}

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "notes:get", 90, 60_000);
  if (!rl.ok) { logEvent("notes", "rate-limited"); return rateLimited(rl.retryAfter); }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ابتدا وارد شو" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const rawBook = searchParams.get("book") ?? "";
    if (!isValidBookId(rawBook) || !(BOOKS as readonly string[]).includes(normalizeBookId(rawBook))) {
      return NextResponse.json({ error: "شناسه کتاب نامعتبر است" }, { status: 400 });
    }
    const book = normalizeBookId(rawBook);

    const rows = await db.wordNote.findMany({
      where: { userId: session.user.id, book: { in: buildBookVariants(book, rawBook) } },
      orderBy: { updatedAt: "desc" },
      take: MAX_NOTES_TAKE,
      select: { id: true, book: true, word: true, note: true, updatedAt: true },
    });

    const seenWords = new Set<string>();
    const normalizedNotes: Array<{
      id: string;
      book: string;
      word: string;
      note: string;
      updatedAt: string;
    }> = [];

    for (const r of rows) {
      const normalizedWord = normalizeNoteWord(r.word) ?? r.word.trim().toLowerCase();
      if (!normalizedWord || seenWords.has(normalizedWord)) continue;
      seenWords.add(normalizedWord);
      normalizedNotes.push({
        ...r,
        book,
        word: normalizedWord,
        updatedAt: r.updatedAt.toISOString(),
      });
    }

    return NextResponse.json({ ok: true, notes: normalizedNotes });
  } catch (e) {
    console.error("GET /api/notes error:", e);
    logEvent("notes", "get-error");
    return NextResponse.json({ error: "بارگیری یادداشت‌ها ممکن نشد" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const rl = checkRate(req, "notes:put", 30, 60_000);
  if (!rl.ok) { logEvent("notes", "rate-limited"); return rateLimited(rl.retryAfter); }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ابتدا وارد شو" }, { status: 401 });
    }
    const userId = session.user.id;

    let body: { book?: unknown; word?: unknown; note?: unknown };
    try {
      body = (await req.json()) as { book?: unknown; word?: unknown; note?: unknown };
    } catch {
      return NextResponse.json({ error: "داده نامعتبر" }, { status: 400 });
    }

    if (!isValidBookId(body.book)) {
      return NextResponse.json({ error: "شناسه کتاب نامعتبر است" }, { status: 400 });
    }
    const book = normalizeBookId(body.book);

    const word = normalizeNoteWord(body.word);
    if (!word) {
      return NextResponse.json({ error: "واژه نامعتبر است" }, { status: 400 });
    }

    if (typeof body.note !== "string" || body.note.trim().length === 0) {
      return NextResponse.json({ error: "یادداشت خالی است" }, { status: 400 });
    }
    const note = cleanText(body.note, NOTE_MIN, NOTE_MAX);
    if (!note) {
      return NextResponse.json({ error: "یادداشت نامعتبر است (سقف ۵۰۰ نویسه)" }, { status: 400 });
    }

    const row = await db.$transaction(async (tx) => {
      const upserted = await tx.wordNote.upsert({
        where: { userId_book_word: { userId, book, word } },
        update: { note },
        create: { userId, book, word, note },
      });
      const existing = await tx.wordNote.findMany({
        where: { userId, book: { in: buildBookVariants(book, body.book) }, id: { not: upserted.id } },
        select: { id: true, word: true },
      });
      const staleIds = existing
        .filter((r) => (normalizeNoteWord(r.word) ?? r.word.trim().toLowerCase()) === word)
        .map((r) => r.id);
      if (staleIds.length > 0) {
        await tx.wordNote.deleteMany({ where: { id: { in: staleIds } } });
      }
      return upserted;
    });

    return NextResponse.json({
      ok: true,
      note: { ...row, book, word, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() },
    });
  } catch (e) {
    console.error("PUT /api/notes error:", e);
    return NextResponse.json({ error: "ذخیره یادداشت ممکن نشد" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const rl = checkRate(req, "notes:delete", 30, 60_000);
  if (!rl.ok) { logEvent("notes", "rate-limited"); return rateLimited(rl.retryAfter); }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ابتدا وارد شو" }, { status: 401 });
    }
    const userId = session.user.id;

    const { searchParams } = new URL(req.url);
    const id = (searchParams.get("id") ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "شناسه یادداشت نامعتبر است" }, { status: 400 });
    }

    const existing = await db.wordNote.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      return NextResponse.json({ error: "یادداشت پیدا نشد" }, { status: 404 });
    }

    const normBook = normalizeBookId(existing.book) ?? existing.book;
    const normWord = normalizeNoteWord(existing.word) ?? existing.word.trim().toLowerCase();
    const candidates = await db.wordNote.findMany({
      where: { userId, book: { in: buildBookVariants(normBook, existing.book) } },
      select: { id: true, word: true },
    });
    const idsToDelete = candidates
      .filter((r) => r.id === id || (normalizeNoteWord(r.word) ?? r.word.trim().toLowerCase()) === normWord)
      .map((r) => r.id);

    await db.wordNote.deleteMany({ where: { id: { in: idsToDelete } } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/notes error:", e);
    return NextResponse.json({ error: "حذف یادداشت ممکن نشد" }, { status: 500 });
  }
}
