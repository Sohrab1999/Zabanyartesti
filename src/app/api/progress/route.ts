import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { mergeProgressValue } from "@/lib/account-sync-merge";
import {
  backfillGuestAttemptsForUser,
  GUEST_ATTEMPT_IDS_KEY,
  parseGuestAttemptIds,
} from "@/lib/guest-attempts-backfill";
import { OFFLINE_QUEUE_KEY } from "@/lib/offline-queue";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";

export const dynamic = "force-dynamic";

/**
 * همگام‌سازی پیشرفت (فاز ۱، ۴، ۳۳ و ۷۸) — اسنپ‌شات کامل کلیدهای visionone:* کاربر
 * با حفظ کلیدهای غایب سرور، حذف OFFLINE_QUEUE_KEY و ادغام بی‌اتلاف تمام کلیدهای مشترک.
 */

const MAX_TOTAL = 4 * 1024 * 1024;
const MAX_VALUE = 512 * 1024;
const MAX_KEYS = 3000;

export function mergeServerAndIncomingProgress(
  existingRows: ReadonlyArray<{ key: string; value: string }>,
  incomingEntries: ReadonlyArray<[string, string]>,
): Array<[string, string]> {
  const mergedMap = new Map<string, string>();
  for (const [k, v] of incomingEntries) {
    if (k.startsWith("visionone:") && k !== OFFLINE_QUEUE_KEY) mergedMap.set(k, v);
  }
  for (const prev of existingRows) {
    if (!prev.key.startsWith("visionone:") || prev.key === OFFLINE_QUEUE_KEY) continue;
    const incoming = mergedMap.get(prev.key);
    if (incoming !== undefined) {
      mergedMap.set(prev.key, mergeProgressValue(prev.key, prev.value, incoming));
    } else {
      mergedMap.set(prev.key, prev.value);
    }
  }
  return Array.from(mergedMap.entries());
}

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "progress:get", 90, 60_000);
  if (!rl.ok) {
    logEvent("progress", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ابتدا وارد شو" }, { status: 401 });
    }
    const rows = await db.progress.findMany({
      where: { userId: session.user.id },
      select: { key: true, value: true },
    });
    const data: Record<string, string> = {};
    for (const r of rows) {
      if (r.key === OFFLINE_QUEUE_KEY) continue;
      data[r.key] = r.value;
    }

    await backfillGuestAttemptsForUser({
      userId: session.user.id,
      username: session.user.username,
      guestName: data["visionone:name"],
      attemptIds: parseGuestAttemptIds(data[GUEST_ATTEMPT_IDS_KEY]),
    });

    return NextResponse.json({ ok: true, data, count: Object.keys(data).length });
  } catch (e) {
    console.error("GET /api/progress error:", e);
    logEvent("progress", "get-error");
    return NextResponse.json({ error: "بارگیری پیشرفت ممکن نشد" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const rl = checkRate(req, "progress:put", 30, 60_000);
  if (!rl.ok) {
    logEvent("progress", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ابتدا وارد شو" }, { status: 401 });
    }
    const userId = session.user.id;

    let body: { data?: Record<string, string> };
    try {
      body = (await req.json()) as { data?: Record<string, string> };
    } catch {
      return NextResponse.json({ error: "داده ارسالی نامعتبر است" }, { status: 400 });
    }
    const raw = body?.data;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "داده نامعتبر" }, { status: 400 });
    }

    const entries = Object.entries(raw).filter(
      ([k, v]) =>
        k.startsWith("visionone:") &&
        k !== OFFLINE_QUEUE_KEY &&
        typeof v === "string" &&
        v.length <= MAX_VALUE,
    );
    if (entries.length > MAX_KEYS) {
      return NextResponse.json({ error: "تعداد کلیدها بیش از حد مجاز" }, { status: 413 });
    }
    if (entries.reduce((s, [, v]) => s + v.length, 0) > MAX_TOTAL) {
      return NextResponse.json({ error: "حجم داده بیش از حد مجاز" }, { status: 413 });
    }

    await db.$transaction(async (tx) => {
      const existingRows = await tx.progress.findMany({
        where: { userId },
        select: { key: true, value: true },
      });
      const finalEntries = mergeServerAndIncomingProgress(existingRows, entries);
      await tx.progress.deleteMany({ where: { userId } });
      if (finalEntries.length) {
        const CHUNK = 80;
        for (let i = 0; i < finalEntries.length; i += CHUNK) {
          await tx.progress.createMany({
            data: finalEntries.slice(i, i + CHUNK).map(([key, value]) => ({ userId, key, value })),
          });
        }
      }
    });

    const backfilledAttempts = await backfillGuestAttemptsForUser({
      userId,
      username: session.user.username,
      guestName: raw["visionone:name"],
      attemptIds: parseGuestAttemptIds(raw[GUEST_ATTEMPT_IDS_KEY]),
    });

    return NextResponse.json({ ok: true, count: entries.length, backfilledAttempts });
  } catch (e) {
    console.error("PUT /api/progress error:", e);
    return NextResponse.json({ error: "ذخیره پیشرفت ممکن نشد" }, { status: 500 });
  }
}
