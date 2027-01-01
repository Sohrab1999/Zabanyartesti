import { NextRequest, NextResponse } from "next/server";
import { checkRate, rateLimited } from "@/app/api/_lib/rate-limit";
import { normalizeBookId } from "@/app/api/_lib/book";
import {
  generateDuelPack,
  normalizeCategory,
  normalizeLesson,
  normalizeRounds,
} from "@/lib/duel/pack-generator";
import { createRoom } from "@/lib/duel/room-engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rl = checkRate(req, "duel-create", 20, 60_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است" }, { status: 400 });
  }

  const book = normalizeBookId(typeof body.book === "string" ? body.book : null);
  const lesson = normalizeLesson(body.lesson);
  const category = normalizeCategory(body.category);
  const rounds = normalizeRounds(body.rounds);
  const name = typeof body.name === "string" ? body.name : "";

  const pack = await generateDuelPack(book, { lesson, category, rounds });
  if (pack.length === 0) {
    return NextResponse.json({ error: "برای این کتاب سؤال کافی پیدا نشد" }, { status: 400 });
  }

  const res = createRoom({
    name,
    config: { book, lesson, category, rounds: pack.length },
    pack,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json(res.data, { status: 201 });
}
