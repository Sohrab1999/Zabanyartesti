import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { mergeProgressValue } from "@/lib/account-sync-merge";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import { mergeSrsReviewState } from "../srs/route";
import {
  attemptSignature, CHUNK, dedupeAttemptRows, parseAttemptRows,
  parseProgressRows, parseReviewStateRows, parseWordNoteRows,
} from "./import-parsers";

export const dynamic = "force-dynamic";

type ImportedReviewStateRow = ReturnType<typeof parseReviewStateRows>[number];
const TX_OPTS = { timeout: 60000, maxWait: 10000 };

export function mergeImportedProgressRows(
  existingRows: ReadonlyArray<{ key: string; value: string }>,
  incomingRows: ReadonlyArray<{ key: string; value: string }>,
): Array<{ key: string; value: string }> {
  const existingMap = new Map(existingRows.map((r) => [r.key, r.value]));
  const resultMap = new Map<string, string>();
  for (const row of incomingRows) {
    const prev = resultMap.get(row.key) ?? existingMap.get(row.key);
    resultMap.set(row.key, prev !== undefined ? mergeProgressValue(row.key, prev, row.value) : row.value);
  }
  return Array.from(resultMap.entries()).map(([key, value]) => ({ key, value }));
}

export function mergeImportedReviewStateRows(
  existingRows: ReadonlyArray<ImportedReviewStateRow>,
  incomingRows: ReadonlyArray<ImportedReviewStateRow>,
): ImportedReviewStateRow[] {
  const existingMap = new Map(existingRows.map((r) => [`${r.book}:${r.cardKey}`, r]));
  const resultMap = new Map<string, ImportedReviewStateRow>();
  for (const row of incomingRows) {
    const k = `${row.book}:${row.cardKey}`;
    resultMap.set(k, mergeSrsReviewState(resultMap.get(k) ?? existingMap.get(k), row));
  }
  return Array.from(resultMap.values());
}

export async function POST(req: NextRequest) {
  const rl = checkRate(req, "import:post", 30, 60_000);
  if (!rl.ok) {
    logEvent("import", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ابتدا وارد شو" }, { status: 401 });
    }
    const userId = session.user.id;

    let body: { server?: unknown };
    try {
      body = (await req.json()) as { server?: unknown };
    } catch {
      return NextResponse.json({ error: "فایل پشتیبان معتبر نیست" }, { status: 400 });
    }
    const rawServer = body?.server;
    if (!rawServer || typeof rawServer !== "object" || Array.isArray(rawServer)) {
      return NextResponse.json({ error: "فایل پشتیبان معتبر نیست" }, { status: 400 });
    }
    const server = rawServer as {
      progress?: unknown; attempts?: unknown; reviewStates?: unknown; wordNotes?: unknown;
    };

    const imported = { progress: 0, attempts: 0, reviewStates: 0, wordNotes: 0 };

    if (Array.isArray(server.progress)) {
      const rows = parseProgressRows(server.progress);
      if (rows.length) {
        await db.$transaction(async (tx) => {
          const existingRows = await tx.progress.findMany({
            where: { userId, key: { in: rows.map((r) => r.key) } },
            select: { key: true, value: true },
          });
          const merged = mergeImportedProgressRows(existingRows, rows);
          for (const row of merged) {
            await tx.progress.upsert({
              where: { userId_key: { userId, key: row.key } },
              update: { value: row.value },
              create: { userId, key: row.key, value: row.value },
            });
          }
          imported.progress = merged.length;
        }, TX_OPTS);
      }
    }

    if (Array.isArray(server.reviewStates)) {
      const rows = parseReviewStateRows(server.reviewStates);
      if (rows.length) {
        await db.$transaction(async (tx) => {
          const existingStates = await tx.reviewState.findMany({
            where: { userId, book: { in: [...new Set(rows.map((r) => r.book))] } },
            select: {
              book: true, cardKey: true, cardType: true, chapter: true, ease: true,
              interval: true, reps: true, lapses: true, streak: true, dueAt: true, lastGrade: true,
            },
          });
          const mergedStates = mergeImportedReviewStateRows(existingStates, rows);
          for (let i = 0; i < mergedStates.length; i += CHUNK) {
            for (const st of mergedStates.slice(i, i + CHUNK)) {
              const payload = {
                cardType: st.cardType, chapter: st.chapter, ease: st.ease, interval: st.interval,
                reps: st.reps, lapses: st.lapses, streak: st.streak, dueAt: st.dueAt, lastGrade: st.lastGrade,
              };
              await tx.reviewState.upsert({
                where: { userId_book_cardKey: { userId, book: st.book, cardKey: st.cardKey } },
                update: payload,
                create: { userId, book: st.book, cardKey: st.cardKey, ...payload },
              });
            }
          }
          imported.reviewStates = mergedStates.length;
        }, TX_OPTS);
      }
    }

    if (Array.isArray(server.wordNotes)) {
      const rows = parseWordNoteRows(server.wordNotes);
      if (rows.length) {
        await db.$transaction(async (tx) => {
          const keptIds = new Set<string>();
          const importedKeys = new Set<string>();
          for (const row of rows) {
            const up = await tx.wordNote.upsert({
              where: { userId_book_word: { userId, book: row.book, word: row.word } },
              update: { note: row.note },
              create: { userId, book: row.book, word: row.word, note: row.note },
              select: { id: true },
            });
            keptIds.add(up.id);
            importedKeys.add(`${row.book}:${row.word}`);
          }
          const existing = await tx.wordNote.findMany({
            where: { userId, id: { notIn: [...keptIds] } },
            select: { id: true, book: true, word: true },
          });
          const staleIds = existing
            .filter((r) => importedKeys.has(`${r.book.trim().toLowerCase()}:${r.word.trim().replace(/\s+/g, " ").toLowerCase()}`))
            .map((r) => r.id);
          if (staleIds.length) await tx.wordNote.deleteMany({ where: { id: { in: staleIds } } });
        }, TX_OPTS);
      }
      imported.wordNotes = rows.length;
    }

    if (Array.isArray(server.attempts)) {
      const sessionUsername =
        typeof session.user.username === "string"
          ? session.user.username.trim().replace(/\s+/g, " ").slice(0, 40)
          : null;
      const parsed = parseAttemptRows(server.attempts, sessionUsername);
      if (parsed.length) {
        const existing = await db.attempt.findMany({
          where: { userId },
          select: {
            book: true, category: true, lesson: true, total: true,
            correct: true, duration: true, createdAt: true,
          },
        });
        const rows = dedupeAttemptRows(parsed, existing.map(attemptSignature));
        if (rows.length) {
          await db.$transaction(async (tx) => {
            for (let i = 0; i < rows.length; i += CHUNK) {
              await tx.attempt.createMany({
                data: rows.slice(i, i + CHUNK).map((row) => ({ ...row, userId })),
              });
            }
          }, TX_OPTS);
        }
        imported.attempts = rows.length;
      }
    }

    logEvent("import", "completed", {
      progress: imported.progress, attempts: imported.attempts,
      states: imported.reviewStates, notes: imported.wordNotes,
    });
    return NextResponse.json({ ok: true, imported });
  } catch (e) {
    console.error("POST /api/import error:", e);
    return NextResponse.json({ error: "ایمپورت داده ممکن نشد" }, { status: 500 });
  }
}
