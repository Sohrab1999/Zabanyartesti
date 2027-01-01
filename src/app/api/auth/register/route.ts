import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  hashPin,
  USERNAME_RE,
  PIN_RE,
  rateLimit,
  clientIp,
  findUserByUsernameCaseInsensitive,
} from "@/lib/auth";
import { backfillGuestAttemptsForUser, parseGuestAttemptIds } from "@/lib/guest-attempts-backfill";
import { normalizeProfileAvatar, normalizeProfileGrade } from "../../profile/route";

export const dynamic = "force-dynamic";

/** ساخت حساب: نام کاربری + کد ۴ رقمی (+ پایه هفتم تا دوازدهم یا "آزاد"، آواتار و اتصال خودکار تاریخچهٔ آزمون‌های مهمان) */
export async function POST(req: NextRequest) {
  try {
    if (!rateLimit(`register:${clientIp(req)}`, 6, 60_000)) {
      return NextResponse.json({ error: "تلاش‌های زیاد — کمی صبر کن" }, { status: 429 });
    }

    let body: {
      username?: string;
      pin?: string;
      grade?: string;
      avatar?: string;
      guestName?: string;
      guestAttemptIds?: unknown;
    };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return NextResponse.json({ error: "داده نامعتبر" }, { status: 400 });
    }

    const username = body.username?.trim() ?? "";
    const pin = typeof body.pin === "string" ? body.pin.trim() : "";

    if (!USERNAME_RE.test(username)) {
      return NextResponse.json(
        { error: "نام کاربری باید ۳ تا ۲۰ نویسه باشد (حروف، عدد یا _)" },
        { status: 400 },
      );
    }
    if (!PIN_RE.test(pin)) {
      return NextResponse.json({ error: "کد باید دقیقاً ۴ رقم باشد" }, { status: 400 });
    }

    const exists = await findUserByUsernameCaseInsensitive(username);
    if (exists) {
      return NextResponse.json({ error: "این نام کاربری قبلاً گرفته شده" }, { status: 409 });
    }

    const grade = normalizeProfileGrade(body.grade);
    const avatar = normalizeProfileAvatar(body.avatar);

    const user = await db.user.create({
      data: { username, pinHash: hashPin(pin), grade, avatar },
    });

    const backfilledAttempts = await backfillGuestAttemptsForUser({
      userId: user.id,
      username,
      guestName: body.guestName,
      attemptIds: parseGuestAttemptIds(body.guestAttemptIds),
    });

    return NextResponse.json({ ok: true, id: user.id, backfilledAttempts });
  } catch (e) {
    console.error("POST /api/auth/register error:", e);
    return NextResponse.json({ error: "ساخت حساب ممکن نشد" }, { status: 500 });
  }
}
