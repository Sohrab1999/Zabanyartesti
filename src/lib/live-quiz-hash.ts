/**
 * محاسبهٔ هش سبک و قطعی وضعیت آزمون زندهٔ کلاسی (`stateHash` / `ETag`) — فاز ۸.
 *
 * هدف:
 * در یک کلاس ۳۰ نفره که هر ۲.۵ ثانیه `/api/class/[code]/live` را Poll می‌کنند،
 * تا زمانی که وضعیت سؤال، شمارهٔ سؤال، پاسخ دانش‌آموز یا جدول امتیازات تغییر نکرده،
 * سرور به‌جای ارسال مجدد کل JSON سؤال و لیدربورد، پاسخ سبک `{ unchanged: true, stateHash }`
 * را برمی‌گرداند و بیش از ۸۰٪ مصرف پهنای باند را کاهش می‌دهد.
 */

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** محاسبهٔ `stateHash` یکتا از روی محتوای وضعیت آزمون زنده */
export function computeLiveStateHash(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "lh_00000000";
  const rec = payload as Record<string, unknown>;
  const canonical = JSON.stringify({
    live: rec.live ?? null,
    question: rec.question ?? null,
    answered: rec.answered ?? null,
    answeredCount: rec.answeredCount ?? null,
    leaderboard: rec.leaderboard ?? null,
    me: rec.me ?? null,
  });
  return `lh_${fnv1aHex(canonical)}`;
}

/** نرمال‌سازی مقدار هدر ETag یا پارامتر hash کلاینت */
export function normalizeStateHash(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") return "";
  return raw
    .trim()
    .replace(/^W\//i, "")
    .replace(/^"+|"+$/g, "")
    .trim();
}

/** بررسی یکسان بودن هش کلاینت با هش فعلی سرور */
export function isLiveStateUnchanged(
  clientHash: string | null | undefined,
  serverHash: string,
): boolean {
  const cleanClient = normalizeStateHash(clientHash);
  const cleanServer = normalizeStateHash(serverHash);
  return cleanClient.length > 0 && cleanClient === cleanServer;
}
