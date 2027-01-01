/**
 * محدودکنندهٔ نرخ درخواست (فاز ۸ — سخت‌سازی پروداکشن) — پنجرهٔ لغزندهٔ درون‌حافظه‌ای با TTL Pruning.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

interface Bucket {
  hits: number[];
  windowMs: number;
}

const buckets = new Map<string, Bucket>();

const SWEEP_AT = 512;
const HARD_CAP = 4096;
export const RATE_LIMIT_PRUNE_INTERVAL_MS = 60_000;
let lastPruneAt = 0;

function ipOf(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const first = forwarded ? forwarded.split(",")[0]?.trim() : "";
  if (first) return first;
  return req.headers.get("x-real-ip")?.trim() || "local";
}

function extractSessionOrDeviceToken(req: NextRequest): string {
  const headerCandidates = [
    req.headers.get("x-student-key"),
    req.headers.get("x-teacher-key"),
    req.headers.get("x-device-id"),
    req.headers.get("x-visionone-device"),
    req.headers.get("x-session-token"),
  ];
  for (const candidate of headerCandidates) {
    const trimmed = candidate?.trim();
    if (trimmed) return trimmed.slice(0, 48);
  }

  const cookieHeader = req.headers.get("cookie") ?? "";
  if (cookieHeader) {
    const match = cookieHeader.match(
      /(?:__Secure-next-auth\.session-token|next-auth\.session-token|visionone_device)=([^;\s]+)/,
    );
    if (match?.[1]) return match[1].trim().slice(0, 48);
  }

  const nextUrl = (req as { nextUrl?: URL }).nextUrl;
  if (nextUrl?.searchParams) {
    const queryToken =
      nextUrl.searchParams.get("studentKey")?.trim() ||
      nextUrl.searchParams.get("teacherKey")?.trim() ||
      nextUrl.searchParams.get("deviceId")?.trim();
    if (queryToken) return queryToken.slice(0, 48);
  }

  return "";
}

/**
 * کلید ترکیبی شناسایی کلاینت (IP + توکن نشست/دستگاه/کلید دانش‌آموز).
 * در مدارس با IP مشترک (NAT)، هر دانش‌آموز با توکن مجزا سطل مستقل دارد و هم‌کلاسی‌ها را مسدود نمی‌کند.
 */
export function rateLimitClientKeyOf(req: NextRequest): string {
  const ip = ipOf(req);
  const subToken = extractSessionOrDeviceToken(req);
  return subToken ? `${ip}#${subToken}` : ip;
}

/** پاک‌سازی تمام کلیدهای منقضی‌شده و بازگرداندن تعداد کلیدهای حذف‌شده (TTL Pruning) */
export function pruneRateLimitBuckets(now = Date.now()): number {
  let pruned = 0;
  for (const [key, bucket] of buckets) {
    while (bucket.hits.length > 0 && bucket.hits[0] <= now - bucket.windowMs) {
      bucket.hits.shift();
    }
    if (bucket.hits.length === 0) {
      buckets.delete(key);
      pruned += 1;
    }
  }
  lastPruneAt = now;
  return pruned;
}

export function getRateLimitStoreSize(): number {
  return buckets.size;
}

export function resetRateLimitStoreForTests(): void {
  buckets.clear();
  lastPruneAt = 0;
}

export function checkRate(
  req: NextRequest,
  name: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): { ok: boolean; retryAfter: number } {
  if (buckets.size > SWEEP_AT || (buckets.size > 0 && now - lastPruneAt >= RATE_LIMIT_PRUNE_INTERVAL_MS)) {
    pruneRateLimitBuckets(now);
  }

  const key = `${rateLimitClientKeyOf(req)}|${name}`;
  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { hits: [], windowMs };
    buckets.set(key, bucket);
  }

  while (bucket.hits.length > 0 && bucket.hits[0] <= now - bucket.windowMs) {
    bucket.hits.shift();
  }

  if (bucket.hits.length >= limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.hits[0] + bucket.windowMs - now) / 1000));
    return { ok: false, retryAfter };
  }

  bucket.hits.push(now);

  while (buckets.size > HARD_CAP) {
    const oldest = buckets.keys().next();
    if (oldest.done) break;
    buckets.delete(oldest.value);
  }

  return { ok: true, retryAfter: 0 };
}

export function rateLimited(retryAfter: number): NextResponse {
  return NextResponse.json(
    { error: "درخواست‌هایت زیاد شد — کمی صبر کن 🙏" },
    {
      status: 429,
      headers: { "Retry-After": String(Math.max(1, Math.ceil(retryAfter))) },
    },
  );
}
