/**
 * GET /api/kpi/sessions?days=7[&rotate=1] — داشبورد KPI بازی‌ها (docs/games-kpi.md).
 *
 * تجمیع K1 (بازگشت روزانه) / K2 (تکمیل جلسه) / K3 (حلقهٔ یادگیری) از رویدادهای
 * client-log در dev.log و آرشیوهای چرخش. بدون PII — فقط شمارش و مدت رُند.
 *
 * - `days` (۱..۹۰، پیش‌فرض ۷): پنجرهٔ تجمیع
 * - `rotate=1`: پیش از تجمیع، تنها در صورت احراز هویت/Loopback مجاز (`canRotateKpiLog`)،
 *   اگر dev.log از آستانهٔ ۸MB گذشت چرخش copytruncate انجام می‌شود.
 */

import { NextRequest, NextResponse } from "next/server";
import { aggregateKpi, rotateLogIfNeeded } from "@/lib/kpi-log";
import { logEvent } from "../../_lib/logger";
import { checkRate, rateLimited } from "../../_lib/rate-limit";
import { withApiGuard } from "../../_lib/with-guard";
import { canRotateKpiLog } from "./rotate-guard";

export const dynamic = "force-dynamic";

/** محدودیت نرم نوسازی دستی کش (حداکثر ۱ بار در ۵ ثانیه به ازای هر کلاینت) */
const REFRESH_COOLDOWN_MS = 5_000;

export const GET = withApiGuard(
  {
    key: "kpi:sessions:get",
    limit: 30,
    windowMs: 60_000,
    burst: { limit: 6, windowMs: 10_000 },
    logRoute: "kpi-sessions",
  },
  async (req: NextRequest): Promise<NextResponse> => {
    try {
      const url = new URL(req.url);
      const daysParam = Number(url.searchParams.get("days") ?? "7");
      const bookParam = url.searchParams.get("book") ?? undefined;
      const refreshRequested = url.searchParams.get("refresh") === "1";

      let rotated: string | null = null;
      if (url.searchParams.get("rotate") === "1") {
        const rotateGuard = canRotateKpiLog(req);
        if (!rotateGuard.allowed) {
          logEvent(
            "kpi-sessions",
            rotateGuard.status === 429 ? "rotate-rate-limited" : "rotate-forbidden",
          );
          if (rotateGuard.status === 429) {
            return rateLimited(rotateGuard.retryAfter ?? 60);
          }
          return NextResponse.json(
            { error: rotateGuard.error },
            { status: 403 },
          );
        }
        rotated = rotateLogIfNeeded();
      }

      const bypassCache =
        refreshRequested && checkRate(req, "kpi:sessions:refresh", 1, REFRESH_COOLDOWN_MS).ok;

      const data = aggregateKpi(Number.isFinite(daysParam) ? daysParam : 7, {
        book: bookParam,
        bypassCache,
      });
      return NextResponse.json({ ...data, rotated });
    } catch (err) {
      return NextResponse.json(
        {
          error: "kpi-aggregate-failed",
          message: err instanceof Error ? err.message : "unknown",
        },
        { status: 500 },
      );
    }
  },
);
