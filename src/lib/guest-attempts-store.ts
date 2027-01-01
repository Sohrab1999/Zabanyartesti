/**
 * کلید همگام‌سازی شناسه‌های آزمون ثبت‌شده در حالت مهمان (پیش از ورود یا ثبت‌نام).
 * این ماژول کاملاً ایزوله و قابل‌استفاده در کلاینت و سرور است.
 */
export const GUEST_ATTEMPT_IDS_KEY = "visionone:guest-attempt-ids";
export const MAX_GUEST_ATTEMPT_IDS = 200;
export const ATTEMPT_ID_RE = /^[a-zA-Z0-9_-]{6,64}$/;

/**
 * استخراج و اعتبارسنجی آرایهٔ شناسه‌های Attempt مهمان از رشتهٔ JSON یا آرایهٔ ورودی.
 */
export function parseGuestAttemptIds(raw: unknown): string[] {
  let items: unknown[] = [];
  if (Array.isArray(raw)) {
    items = raw;
  } else if (typeof raw === "string" && raw.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(raw.trim());
      if (Array.isArray(parsed)) items = parsed;
    } catch {
      return [];
    }
  }
  const unique = new Set<string>();
  for (const item of items) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (ATTEMPT_ID_RE.test(trimmed)) {
      unique.add(trimmed);
      if (unique.size >= MAX_GUEST_ATTEMPT_IDS) break;
    }
  }
  return Array.from(unique);
}

/**
 * ذخیرهٔ شناسهٔ رکورد Attempt مهمان در localStorage دستگاه تا هنگام ورود/ثبت‌نام به حساب متصل شود.
 */
export function recordGuestAttemptIdLocal(attemptId: string | undefined | null): void {
  if (typeof window === "undefined" || !attemptId) return;
  const cleanId = attemptId.trim();
  if (!ATTEMPT_ID_RE.test(cleanId)) return;
  try {
    const existing = parseGuestAttemptIds(window.localStorage.getItem(GUEST_ATTEMPT_IDS_KEY));
    if (existing.includes(cleanId)) return;
    const updated = [...existing.slice(-(MAX_GUEST_ATTEMPT_IDS - 1)), cleanId];
    window.localStorage.setItem(GUEST_ATTEMPT_IDS_KEY, JSON.stringify(updated));
  } catch {
    /* noop */
  }
}
