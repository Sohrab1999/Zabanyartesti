/**
 * لاگر ساختاریافتهٔ سرور (فاز ۸ — مشاهده‌پذیری پروداکشن) — یک خط JSON استاندارد به console سرور.
 *
 * ویژگی‌ها:
 * - تولید و انتشار شناسهٔ رهگیری درخواست (`requestId`) برای همبستگی لاگ‌ها.
 * - ثبت زمان اجرای درخواست (`durationMs`) برای پایش گلوگاه‌های کارایی.
 * - حذف خودکار کلیدهای حساس (PII/Secret Redaction) مانند `pin`, `password`, `token`, `secret`.
 */

const SENSITIVE_KEY_RE = /^(pin|password|pass|token|secret|authorization|cookie|teacherkey|studentkey)$/i;
const VALID_REQ_ID_RE = /^[a-zA-Z0-9_-]{4,64}$/;

/** تولید یا نرمال‌سازی شناسهٔ یکتای درخواست */
export function generateRequestId(existingHeader?: string | null): string {
  const trimmed = existingHeader?.trim() ?? "";
  if (trimmed && VALID_REQ_ID_RE.test(trimmed)) {
    return trimmed;
  }
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** پاک‌سازی بازگشتی کلیدهای حساس از متادیتای لاگ */
export function sanitizeLogData(data?: Record<string, unknown>): Record<string, unknown> {
  if (!data || typeof data !== "object") return {};
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (SENSITIVE_KEY_RE.test(k)) {
      clean[k] = "[REDACTED]";
    } else if (typeof v === "number" && !Number.isFinite(v)) {
      clean[k] = null;
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

/** ساخت خط JSON لاگ ساختاریافته (خالص و قابل تست) */
export function formatLogLine(
  route: string,
  event: string,
  data?: Record<string, unknown>,
  now: Date = new Date(),
): string {
  const safeData = sanitizeLogData(data);
  const payload: Record<string, unknown> = {
    t: now.toISOString(),
    route,
    event,
    ...safeData,
  };
  if (typeof payload.requestId !== "string" || !payload.requestId) {
    payload.requestId = generateRequestId();
  }
  if (typeof payload.durationMs === "number") {
    payload.durationMs = Math.max(0, Math.round(payload.durationMs * 100) / 100);
  }
  return JSON.stringify(payload);
}

/** ثبت رویداد ساختاریافته در خروجی استاندارد سرور */
export function logEvent(route: string, event: string, data?: Record<string, unknown>): void {
  try {
    console.log(formatLogLine(route, event, data));
  } catch {
    /* لاگ هرگز نباید جریان درخواست را بشکند */
  }
}

/** تایمر رهگیری درخواست برای محاسبهٔ دقیق `durationMs` و `requestId` */
export function startRequestTimer(route: string, incomingReqId?: string | null) {
  const requestId = generateRequestId(incomingReqId);
  const startedAt = performance.now();
  const elapsedMs = () => Math.max(0, Math.round((performance.now() - startedAt) * 100) / 100);

  return {
    requestId,
    elapsedMs,
    finish(event: string, data?: Record<string, unknown>): void {
      logEvent(route, event, { ...data, requestId, durationMs: elapsedMs() });
    },
  };
}
