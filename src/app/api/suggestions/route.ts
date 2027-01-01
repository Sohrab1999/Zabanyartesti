import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import {
  TOP_LIMIT,
  badRequest,
  cleanKey,
  cleanSuggestionId,
  normalizeSuggestionText,
  readJsonBody,
  toSuggestionItem,
} from "./_helpers";

export { normalizeSuggestionText };
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "suggestions:get", 60, 60_000);
  if (!rl.ok) { logEvent("suggestions", "rate-limited"); return rateLimited(rl.retryAfter); }
  try {
    const voterKey = cleanKey(new URL(req.url).searchParams.get("voterKey"));
    const rows = await db.suggestion.findMany({
      orderBy: [{ votes: "desc" }, { createdAt: "desc" }],
      take: TOP_LIMIT,
      select: { id: true, text: true, votes: true, createdAt: true, ownerKey: true },
    });
    let myVotes: string[] = [];
    if (voterKey && rows.length > 0) {
      const voteRows = await db.suggestionVote.findMany({
        where: { voterKey, suggestionId: { in: rows.map((r) => r.id) } },
        select: { suggestionId: true },
      });
      const votedSet = new Set(voteRows.map((v) => v.suggestionId));
      for (const r of rows) if (r.ownerKey === voterKey) votedSet.add(r.id);
      myVotes = Array.from(votedSet);
    }
    return NextResponse.json({
      ok: true,
      items: rows.map((r) => toSuggestionItem(r, voterKey)),
      myVotes,
    });
  } catch (e) {
    console.error("GET /api/suggestions error:", e);
    return NextResponse.json({ error: "دریافت پیشنهادها ممکن نشد" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const rl = checkRate(req, "suggestions:post", 3, 3_600_000);
  if (!rl.ok) { logEvent("suggestions", "rate-limited"); return rateLimited(rl.retryAfter); }
  try {
    const body = await readJsonBody<{ text?: unknown; voterKey?: unknown }>(req);
    if (!body) return badRequest("داده ارسالی نامعتبر است");
    const voterKey = cleanKey(body.voterKey);
    if (!voterKey) return badRequest("کلید دستگاه نامعتبر است");
    const text = normalizeSuggestionText(body.text);
    if (!text) return badRequest("متن پیشنهاد باید بین ۳ تا ۱۴۰ نویسه باشد");

    const needle = text.toLowerCase();
    const { row, deduplicated } = await db.$transaction(async (tx) => {
      const recent = await tx.suggestion.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
      const dup = recent.find((r) => r.text.trim().replace(/\s+/g, " ").toLowerCase() === needle);
      if (dup) {
        const existingVote = await tx.suggestionVote.findUnique({
          where: { suggestionId_voterKey: { suggestionId: dup.id, voterKey } },
        });
        if (dup.ownerKey === voterKey || existingVote) {
          if (!existingVote) await tx.suggestionVote.create({ data: { suggestionId: dup.id, voterKey } });
          return { row: dup, deduplicated: true };
        }
        await tx.suggestionVote.create({ data: { suggestionId: dup.id, voterKey } });
        const updated = await tx.suggestion.update({
          where: { id: dup.id },
          data: { votes: { increment: 1 } },
        });
        return { row: updated, deduplicated: true };
      }
      const created = await tx.suggestion.create({ data: { text, ownerKey: voterKey, votes: 1 } });
      await tx.suggestionVote.create({ data: { suggestionId: created.id, voterKey } });
      return { row: created, deduplicated: false };
    });

    logEvent("suggestions", deduplicated ? "deduplicated" : "created", { len: text.length });
    return NextResponse.json(
      { ok: true, item: toSuggestionItem(row, voterKey), deduplicated },
      { status: deduplicated ? 200 : 201 },
    );
  } catch (e) {
    console.error("POST /api/suggestions error:", e);
    return NextResponse.json({ error: "ثبت پیشنهاد ممکن نشد" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const rl = checkRate(req, "suggestions:put", 30, 60_000);
  if (!rl.ok) { logEvent("suggestions", "rate-limited"); return rateLimited(rl.retryAfter); }
  try {
    const body = await readJsonBody<{ id?: unknown; voterKey?: unknown }>(req);
    if (!body) return badRequest("داده ارسالی نامعتبر است");
    const id = cleanSuggestionId(body.id);
    if (!id) return badRequest("شناسه پیشنهاد نامعتبر است");
    const voterKey = cleanKey(body.voterKey);
    if (!voterKey) return badRequest("کلید دستگاه نامعتبر است");

    const suggestion = await db.suggestion.findUnique({ where: { id } });
    if (!suggestion) return NextResponse.json({ error: "پیشنهاد پیدا نشد" }, { status: 404 });

    const existing = await db.suggestionVote.findUnique({
      where: { suggestionId_voterKey: { suggestionId: id, voterKey } },
    });
    if (existing || suggestion.ownerKey === voterKey) {
      if (!existing && suggestion.ownerKey === voterKey) {
        await db.suggestionVote.upsert({
          where: { suggestionId_voterKey: { suggestionId: id, voterKey } },
          update: {},
          create: { suggestionId: id, voterKey },
        });
      }
      return NextResponse.json({ ok: true, votes: suggestion.votes, voted: true });
    }

    try {
      const [, updated] = await db.$transaction([
        db.suggestionVote.create({ data: { suggestionId: id, voterKey } }),
        db.suggestion.update({ where: { id }, data: { votes: { increment: 1 } } }),
      ]);
      return NextResponse.json({ ok: true, votes: updated.votes, voted: true });
    } catch (err) {
      if (typeof err === "object" && err !== null && "code" in err && (err as { code?: unknown }).code === "P2002") {
        const fresh = await db.suggestion.findUnique({ where: { id }, select: { votes: true } });
        return NextResponse.json({ ok: true, votes: fresh?.votes ?? suggestion.votes, voted: true });
      }
      throw err;
    }
  } catch (e) {
    console.error("PUT /api/suggestions error:", e);
    return NextResponse.json({ error: "ثبت رأی ممکن نشد" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const rl = checkRate(req, "suggestions:delete", 30, 60_000);
  if (!rl.ok) { logEvent("suggestions", "rate-limited"); return rateLimited(rl.retryAfter); }
  try {
    const body = await readJsonBody<{ id?: unknown; voterKey?: unknown }>(req);
    if (!body) return badRequest("داده ارسالی نامعتبر است");
    const id = cleanSuggestionId(body.id);
    if (!id) return badRequest("شناسه پیشنهاد نامعتبر است");
    const voterKey = cleanKey(body.voterKey);
    if (!voterKey) return badRequest("کلید دستگاه نامعتبر است");

    const suggestion = await db.suggestion.findUnique({ where: { id } });
    if (!suggestion) return NextResponse.json({ error: "پیشنهاد پیدا نشد" }, { status: 404 });
    if (suggestion.ownerKey === voterKey) {
      return NextResponse.json({ ok: true, votes: suggestion.votes, voted: true, lockedOwner: true });
    }

    const votes = await db.$transaction(async (tx) => {
      const removed = await tx.suggestionVote.deleteMany({
        where: { suggestionId: id, voterKey },
      });
      if (removed.count === 0) return suggestion.votes;
      const fresh = await tx.suggestion.findUnique({ where: { id }, select: { votes: true } });
      const nextVotes = Math.max(0, (fresh?.votes ?? suggestion.votes) - 1);
      const updated = await tx.suggestion.update({ where: { id }, data: { votes: nextVotes } });
      return updated.votes;
    });
    return NextResponse.json({ ok: true, votes, voted: false });
  } catch (e) {
    console.error("DELETE /api/suggestions error:", e);
    return NextResponse.json({ error: "لغو رأی ممکن نشد" }, { status: 500 });
  }
}
