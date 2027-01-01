/**
 * محافظ امنیتی پارامتر `?rotate=1` در مسیر `/api/kpi/sessions` (فاز ۲ نقشهٔ راه ممیزی معماری).
 *
 * سیاست امنیتی:
 * ۱. اگر متغیر محیطی `KPI_ROTATE_TOKEN` (حداقل ۸ نویسه) تنظیم شده باشد، درخواست چرخش لاگ
 *    الزاماً باید هدر `x-kpi-rotate-token` یا `Authorization: Bearer <token>` معتبر داشته باشد
 *    که با `crypto.timingSafeEqual` مقایسه می‌شود.
 * ۲. اگر `KPI_ROTATE_TOKEN` تنظیم نشده باشد، چرخش لاگ صرفاً برای درخواست‌های محلی/Loopback
 *    (`127.0.0.1`، `::1`، `localhost` یا بدون هدر فوروارد خارجی) مجاز است و هر درخواست عمومی
 *    با وضعیت `403` مسدود می‌شود.
 * ۳. حتی برای درخواست‌های مجاز، سقف سخت حداکثر ۲ درخواست چرخش در هر ۵ دقیقه اعمال می‌شود.
 */

import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { checkRate } from "../../_lib/rate-limit";

const ROTATE_LIMIT = 2;
const ROTATE_WINDOW_MS = 5 * 60_000;

export type RotateGuardResult =
  | { allowed: true }
  | { allowed: false; status: 403 | 429; error: string; retryAfter?: number };

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** مقایسهٔ زمان‌ثابت توکن چرخش لاگ */
export function verifyRotateToken(
  provided: unknown,
  expected: unknown,
): boolean {
  const cleanProvided = typeof provided === "string" ? provided.trim() : "";
  const cleanExpected = typeof expected === "string" ? expected.trim() : "";

  const validProvided = cleanProvided.length >= 8 && cleanProvided.length <= 128;
  const validExpected = cleanExpected.length >= 8 && cleanExpected.length <= 128;

  const hashProvided = sha256Buffer(cleanProvided);
  const hashExpected = sha256Buffer(cleanExpected);
  const hashesMatch = timingSafeEqual(hashProvided, hashExpected);

  if (!validProvided || !validExpected) {
    return false;
  }

  return (
    hashesMatch &&
    Buffer.byteLength(cleanProvided, "utf8") ===
      Buffer.byteLength(cleanExpected, "utf8")
  );
}

/** تشخیص اینکه آیا IP کلاینت محلی (Loopback) است یا خیر */
export function isLoopbackRequest(req: NextRequest): boolean {
  const forwarded = req.headers.get("x-forwarded-for");
  const firstForwarded = forwarded ? forwarded.split(",")[0]?.trim() ?? "" : "";
  const realIp = req.headers.get("x-real-ip")?.trim() ?? "";
  const ip = (firstForwarded || realIp || "local").toLowerCase();

  return (
    ip === "local" ||
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip === "::ffff:127.0.0.1" ||
    ip === "localhost"
  );
}

function extractProvidedToken(req: NextRequest): string {
  const headerToken = req.headers.get("x-kpi-rotate-token")?.trim();
  if (headerToken) return headerToken;
  const auth = req.headers.get("authorization")?.trim() ?? "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return "";
}

/** بررسی مجاز بودن عملیات `?rotate=1` روی فایل لاگ سرور */
export function canRotateKpiLog(
  req: NextRequest,
  configuredToken = process.env.KPI_ROTATE_TOKEN,
): RotateGuardResult {
  const hasConfiguredToken =
    typeof configuredToken === "string" && configuredToken.trim().length >= 8;

  if (hasConfiguredToken) {
    const provided = extractProvidedToken(req);
    if (!verifyRotateToken(provided, configuredToken)) {
      return {
        allowed: false,
        status: 403,
        error: "دسترسی چرخش لاگ تأیید نشد",
      };
    }
  } else if (!isLoopbackRequest(req)) {
    return {
      allowed: false,
      status: 403,
      error: "چرخش لاگ از شبکهٔ عمومی مجاز نیست",
    };
  }

  const rl = checkRate(req, "kpi:rotate", ROTATE_LIMIT, ROTATE_WINDOW_MS);
  if (!rl.ok) {
    return {
      allowed: false,
      status: 429,
      error: "درخواست چرخش لاگ بیش از حد مجاز است",
      retryAfter: rl.retryAfter,
    };
  }

  return { allowed: true };
}
