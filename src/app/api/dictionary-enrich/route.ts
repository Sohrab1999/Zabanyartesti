import { NextRequest, NextResponse } from "next/server";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import { getDictionaryCoverageSummary, runBatchEnrichment } from "@/lib/dictionary/batch-enrich";
import { verifyDictAdminToken } from "@/lib/dictionary/feedback-helpers";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** گزارش وضعیت پوشش آفلاین و کش دائمی دیکشنری (بدون نمایش دادهٔ حساس) */
export async function GET(req: NextRequest) {
  const rl = checkRate(req, "dict-enrich:get", 30, 60_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);
  try {
    const summary = await getDictionaryCoverageSummary(12);
    return NextResponse.json({ ok: true, ...summary });
  } catch (e) {
    console.error("GET /api/dictionary-enrich error:", e);
    return NextResponse.json({ error: "خطا در دریافت وضعیت پوشش دیکشنری" }, { status: 500 });
  }
}

/** اجرای غنی‌سازی دسته‌ای و ذخیرهٔ دائمی (فقط با توکن مدیریتی DICT_ADMIN_TOKEN) */
export async function POST(req: NextRequest) {
  const rl = checkRate(req, "dict-enrich:post", 10, 600_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);

  if (!verifyDictAdminToken(req)) {
    return NextResponse.json({ error: "دسترسی مدیریتی معتبر نیست" }, { status: 401 });
  }

  try {
    const body = (await req.json().catch(() => null)) as {
      limit?: unknown;
      words?: unknown;
      dryRun?: unknown;
    } | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "بدنهٔ درخواست نامعتبر است" }, { status: 400 });
    }

    const rawLimit = typeof body.limit === "number" && Number.isFinite(body.limit) ? body.limit : 5;
    const limit = Math.max(1, Math.min(10, Math.floor(rawLimit)));
    const dryRun = Boolean(body.dryRun);
    const words = Array.isArray(body.words)
      ? body.words
          .filter((w): w is string => typeof w === "string" && w.trim().length > 0 && w.trim().length <= 60)
          .slice(0, 10)
      : undefined;

    const result = await runBatchEnrichment({ limit, words, dryRun, persistToDb: true });
    logEvent("dictionary-enrich", dryRun ? "dry-run" : "batch-run", {
      candidates: result.candidates.length,
      enriched: result.enriched.length,
      failed: result.failed.length,
    });

    return NextResponse.json({
      ok: true,
      dryRun: result.dryRun,
      candidates: result.candidates,
      enriched: result.enriched,
      failed: result.failed,
    });
  } catch (e) {
    console.error("POST /api/dictionary-enrich error:", e);
    return NextResponse.json({ error: "اجرای غنی‌سازی دسته‌ای با خطا مواجه شد" }, { status: 500 });
  }
}
