import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import {
  deduplicateIncomingSrsStates,
  MAX_STATES,
  mergeSrsReviewState,
  parseIncomingSrsStates,
  type SanitizedState,
} from "./srs-helpers";

export {
  deduplicateIncomingSrsStates,
  MAX_STATES,
  mergeSrsReviewState,
  type SanitizedState,
};

export const dynamic = "force-dynamic";
const CHUNK = 60;

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "srs:get", 90, 60_000);
  if (!rl.ok) {
    logEvent("srs", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ابتدا وارد شو" }, { status: 401 });
    }
    const rows = await db.reviewState.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
      take: MAX_STATES,
      select: {
        book: true, cardKey: true, cardType: true, chapter: true, ease: true,
        interval: true, reps: true, lapses: true, streak: true, dueAt: true, lastGrade: true,
      },
    });
    const states = rows.map((r) => ({ ...r, dueAt: r.dueAt.toISOString() }));
    return NextResponse.json({ ok: true, states, count: states.length });
  } catch (e) {
    console.error("GET /api/srs error:", e);
    logEvent("srs", "get-error");
    return NextResponse.json({ error: "بارگیری وضعیت مرور ممکن نشد" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const rl = checkRate(req, "srs:put", 30, 60_000);
  if (!rl.ok) {
    logEvent("srs", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ابتدا وارد شو" }, { status: 401 });
    }
    const userId = session.user.id;

    let body: { states?: unknown };
    try {
      body = (await req.json()) as { states?: unknown };
    } catch {
      return NextResponse.json({ error: "داده نامعتبر" }, { status: 400 });
    }
    const raw = body?.states;
    if (!Array.isArray(raw)) {
      return NextResponse.json({ error: "داده نامعتبر" }, { status: 400 });
    }
    if (raw.length > MAX_STATES) {
      return NextResponse.json({ error: "تعداد وضعیت‌ها بیش از حد مجاز (سقف ۶۰۰۰)" }, { status: 413 });
    }

    const states = parseIncomingSrsStates(raw);

    await db.$transaction(async (tx) => {
      const booksInBatch = [...new Set(states.map((s) => s.book))];
      const existingRows = booksInBatch.length
        ? await tx.reviewState.findMany({
            where: { userId, book: { in: booksInBatch } },
            select: {
              book: true, cardKey: true, cardType: true, chapter: true, ease: true,
              interval: true, reps: true, lapses: true, streak: true, dueAt: true, lastGrade: true,
            },
          })
        : [];
      const existingMap = new Map<string, SanitizedState>(
        existingRows.map((r) => [`${r.book}:${r.cardKey}`, r]),
      );

      for (let i = 0; i < states.length; i += CHUNK) {
        for (const rawSt of states.slice(i, i + CHUNK)) {
          const composite = `${rawSt.book}:${rawSt.cardKey}`;
          const st = mergeSrsReviewState(existingMap.get(composite), rawSt);
          existingMap.set(composite, st);
          await tx.reviewState.upsert({
            where: { userId_book_cardKey: { userId, book: st.book, cardKey: st.cardKey } },
            update: {
              cardType: st.cardType, chapter: st.chapter, ease: st.ease, interval: st.interval,
              reps: st.reps, lapses: st.lapses, streak: st.streak, dueAt: st.dueAt, lastGrade: st.lastGrade,
            },
            create: {
              userId, book: st.book, cardKey: st.cardKey, cardType: st.cardType, chapter: st.chapter,
              ease: st.ease, interval: st.interval, reps: st.reps, lapses: st.lapses, streak: st.streak,
              dueAt: st.dueAt, lastGrade: st.lastGrade,
            },
          });
        }
      }
    });

    return NextResponse.json({ ok: true, count: states.length });
  } catch (e) {
    console.error("PUT /api/srs error:", e);
    return NextResponse.json({ error: "ذخیره وضعیت مرور ممکن نشد" }, { status: 500 });
  }
}
