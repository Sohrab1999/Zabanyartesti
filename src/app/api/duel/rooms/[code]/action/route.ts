import { NextRequest, NextResponse } from "next/server";
import { checkRate, rateLimited } from "@/app/api/_lib/rate-limit";
import { generateDuelPack } from "@/lib/duel/pack-generator";
import {
  joinRoom,
  leaveRoom,
  requestRematch,
  startRoom,
  submitAnswer,
  validateRematchRequest,
} from "@/lib/duel/room-engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ code: string }> },
) {
  const rl = checkRate(req, "duel-action", 120, 60_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);

  const { code: rawCode } = await ctx.params;
  const code = String(rawCode ?? "").replace(/\D/g, "").slice(0, 4);
  if (code.length !== 4) {
    return NextResponse.json({ error: "کد اتاق باید ۴ رقمی باشد" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است" }, { status: 400 });
  }

  const action = String(body.action ?? "");
  const playerId = typeof body.playerId === "string" ? body.playerId : "";

  if (action === "join") {
    const res = joinRoom({ code, name: typeof body.name === "string" ? body.name : "" });
    return res.ok
      ? NextResponse.json(res.data)
      : NextResponse.json({ error: res.error }, { status: res.status });
  }

  if (action === "start") {
    const res = startRoom({ code, playerId });
    return res.ok
      ? NextResponse.json({ snapshot: res.data })
      : NextResponse.json({ error: res.error }, { status: res.status });
  }

  if (action === "answer") {
    const choice = Number(body.choice);
    if (!Number.isInteger(choice) || choice < 0 || choice > 3) {
      return NextResponse.json({ error: "گزینه نامعتبر است" }, { status: 400 });
    }
    const res = submitAnswer({ code, playerId, choice });
    return res.ok
      ? NextResponse.json(res.data)
      : NextResponse.json({ error: res.error }, { status: res.status });
  }

  if (action === "rematch") {
    const check = validateRematchRequest(code, playerId);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: check.status });
    }
    const room = check.data;
    const excludeTexts = [...room.previousTexts, ...room.pack.map((q) => q.text)];
    const freshPack = await generateDuelPack(room.config.book, {
      lesson: room.config.lesson,
      category: room.config.category,
      rounds: room.config.rounds,
      excludeTexts,
    });
    const res = requestRematch({ code, playerId, freshPack });
    return res.ok
      ? NextResponse.json({ snapshot: res.data })
      : NextResponse.json({ error: res.error }, { status: res.status });
  }

  if (action === "leave") {
    if (playerId) leaveRoom(code, playerId);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "عملیات ناشناخته است" }, { status: 400 });
}
