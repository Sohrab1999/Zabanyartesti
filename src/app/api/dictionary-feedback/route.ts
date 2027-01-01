import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import {
  cleanFeedbackHeadword,
  cleanFeedbackText,
  cleanOptionalBookId,
  cleanOptionalText,
  cleanReporterKey,
  parseFeedbackCategory,
  parseFeedbackSurface,
  verifyDictAdminToken,
} from "@/lib/dictionary/feedback-helpers";

export const dynamic = "force-dynamic";

const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });

/** دریافت وضعیت گزارش برای یک واژه یا صف بازبینی مدیریتی (فقط با توکن امن) */
export async function GET(req: NextRequest) {
  const rl = checkRate(req, "dict-feedback:get", 60, 60_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);

  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.get("admin") === "1") {
      if (!verifyDictAdminToken(req)) {
        return NextResponse.json({ error: "دسترسی مدیریتی معتبر نیست" }, { status: 401 });
      }
      const status = searchParams.get("status")?.trim() || "open";
      const items = await db.dictionaryFeedback.findMany({
        where: { status },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true,
          headword: true,
          category: true,
          currentMeaning: true,
          suggestedText: true,
          note: true,
          bookId: true,
          surface: true,
          status: true,
          createdAt: true,
        },
      });
      return NextResponse.json({ ok: true, items });
    }

    const headword = cleanFeedbackHeadword(searchParams.get("headword"));
    if (!headword) return badRequest("واژه معتبر نیست");
    const reporterKey = cleanReporterKey(searchParams.get("reporterKey"));

    const [count, mine] = await Promise.all([
      db.dictionaryFeedback.count({ where: { headword, status: "open" } }),
      reporterKey
        ? db.dictionaryFeedback.findFirst({
            where: { headword, reporterKey, status: "open" },
            select: { id: true },
          })
        : Promise.resolve(null),
    ]);

    return NextResponse.json({ ok: true, headword, count, hasReported: Boolean(mine) });
  } catch (e) {
    console.error("GET /api/dictionary-feedback error:", e);
    return NextResponse.json({ error: "دریافت اطلاعات گزارش ممکن نشد" }, { status: 500 });
  }
}

/** ثبت گزارش خطای ترجمه یا پیشنهاد معنی بهتر از پاپ‌آپ یا دیکشنری جامع */
export async function POST(req: NextRequest) {
  const rl = checkRate(req, "dict-feedback:post", 15, 600_000);
  if (!rl.ok) {
    logEvent("dictionary-feedback", "rate-limited");
    return rateLimited(rl.retryAfter);
  }

  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") return badRequest("دادهٔ ارسالی نامعتبر است");

    const headword = cleanFeedbackHeadword(body.headword);
    if (!headword) return badRequest("واژهٔ انتخاب‌شده معتبر نیست");

    const category = parseFeedbackCategory(body.category);
    if (!category) return badRequest("نوع گزارش معتبر نیست");

    const suggestedText = cleanFeedbackText(body.suggestedText, 2, 280);
    if (!suggestedText) return badRequest("پیشنهاد یا اصلاح باید بین ۲ تا ۲۸۰ نویسه باشد");

    const reporterKey = cleanReporterKey(body.reporterKey);
    if (!reporterKey) return badRequest("شناسهٔ دستگاه نامعتبر است");

    const currentMeaning = cleanOptionalText(body.currentMeaning, 180);
    const note = cleanOptionalText(body.note, 400);
    const bookId = cleanOptionalBookId(body.bookId);
    const surface = parseFeedbackSurface(body.surface);

    const existing = await db.dictionaryFeedback.findFirst({
      where: { headword, reporterKey, category, status: "open" },
      select: { id: true },
    });

    if (existing) {
      await db.dictionaryFeedback.update({
        where: { id: existing.id },
        data: { suggestedText, note, currentMeaning, bookId, surface },
      });
      logEvent("dictionary-feedback", "updated", { category, surface });
      return NextResponse.json({ ok: true, id: existing.id, deduplicated: true }, { status: 200 });
    }

    const created = await db.dictionaryFeedback.create({
      data: {
        headword,
        category,
        currentMeaning,
        suggestedText,
        note,
        bookId,
        surface,
        reporterKey,
      },
      select: { id: true },
    });

    logEvent("dictionary-feedback", "created", { category, surface });
    return NextResponse.json({ ok: true, id: created.id, deduplicated: false }, { status: 201 });
  } catch (e) {
    console.error("POST /api/dictionary-feedback error:", e);
    return NextResponse.json({ error: "ثبت گزارش ممکن نشد — کمی بعد دوباره امتحان کن" }, { status: 500 });
  }
}
