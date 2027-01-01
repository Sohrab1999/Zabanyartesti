/**
 * خط لوله و متادیتای سمت کلاینت برای تشخیص وضعیت موتور هوش مصنوعی
 * (پاسخ ابری در برابر موتور آموزشی محلی آفلاین/بدون کلید) و سهمیهٔ روزانه.
 */

export const AI_FALLBACK_HEADER = "X-AI-Fallback";
export const AI_FALLBACK_ENGINE_VALUE = "pedagogical-local";
export const AI_FALLBACK_LABEL = "موتور آموزشی محلی";
export const AI_ONLINE_LABEL = "AI";

export const AI_QUOTA_REMAINING_HEADER = "X-AI-Quota-Remaining";
export const AI_QUOTA_LIMIT_HEADER = "X-AI-Quota-Limit";

export interface AiFallbackBodyLike {
  fallback?: unknown;
  cached?: unknown;
}

export interface AiQuotaInfo {
  remaining: number;
  limit: number;
}

export interface ResponseHeadersLike {
  headers?: { get(name: string): string | null };
}

/**
 * بررسی می‌کند آیا پاسخ دریافتی از سرور توسط موتور آموزشی محلی (Fallback) تولید شده است یا خیر.
 * اولویت با هدر استاندارد `X-AI-Fallback` و سپس فیلد `fallback: true` در بدنهٔ JSON است.
 */
export function isAiFallbackResponse(
  res?: ResponseHeadersLike | null,
  body?: AiFallbackBodyLike | null,
): boolean {
  const headerVal = res?.headers?.get(AI_FALLBACK_HEADER)?.trim().toLowerCase();
  if (headerVal && headerVal !== "0" && headerVal !== "false") {
    return true;
  }
  return body?.fallback === true;
}

/**
 * سهمیهٔ باقی‌مانده و سقف روزانه را از هدرهای استاندارد سرور استخراج می‌کند.
 */
export function readAiQuota(res?: ResponseHeadersLike | null): AiQuotaInfo | null {
  const rawRemaining = res?.headers?.get(AI_QUOTA_REMAINING_HEADER);
  const rawLimit = res?.headers?.get(AI_QUOTA_LIMIT_HEADER);
  if (rawRemaining === null || rawRemaining === undefined || rawLimit === null || rawLimit === undefined) {
    return null;
  }
  const remaining = Number.parseInt(rawRemaining.trim(), 10);
  const limit = Number.parseInt(rawLimit.trim(), 10);
  if (!Number.isFinite(remaining) || !Number.isFinite(limit) || limit <= 0 || remaining < 0) {
    return null;
  }
  return { remaining: Math.min(remaining, limit), limit };
}

/**
 * برچسب نمایشی وضعیت موتور پاسخ‌گو برای نمایش محترمانه و شفاف در رابط کاربری
 */
export function resolveAiEngineBadgeLabel(isFallback?: boolean): string {
  return isFallback ? AI_FALLBACK_LABEL : AI_ONLINE_LABEL;
}
