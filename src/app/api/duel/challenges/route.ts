import { NextRequest, NextResponse } from "next/server";
import { checkRate, rateLimited } from "@/app/api/_lib/rate-limit";
import { normalizeBookId } from "@/app/api/_lib/book";
import { normalizeCategory, normalizeLesson } from "@/lib/duel/pack-generator";
import { createGhostChallenge, lookupGhostChallenge } from "@/lib/duel/challenge-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "duel-challenge-get", 60, 60_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);

  const url = new URL(req.url);
  const id = url.searchParams.get("id")?.trim() ?? "";
  if (!id || id.length > 12) {
    return NextResponse.json({ error: "شناسهٔ چالش نامعتبر است" }, { status: 400 });
  }

  const found = lookupGhostChallenge(id);
  if (!found) {
    return NextResponse.json({ error: "چالش پیدا نشد یا منقضی شده است" }, { status: 404 });
  }

  return NextResponse.json({ challenge: found });
}

export async function POST(req: NextRequest) {
  const rl = checkRate(req, "duel-challenge-post", 25, 60_000);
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
  const questions = Array.isArray(body.questions)
    ? (body.questions as Array<{
        id: string;
        text: string;
        options: string[];
        answer: number;
        lesson?: number;
        category?: string;
      }>)
    : [];
  const questionDeltas = Array.isArray(body.questionDeltas)
    ? (body.questionDeltas as number[])
    : undefined;

  const res = createGhostChallenge({
    book,
    lesson,
    category,
    rounds: questions.length,
    creatorName: typeof body.creatorName === "string" ? body.creatorName : "",
    creatorScore: Number(body.creatorScore ?? 0),
    creatorCorrect: Number(body.creatorCorrect ?? 0),
    duration: Number(body.duration ?? 1),
    questionDeltas,
    questions,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json({ challenge: res.data }, { status: 201 });
}
