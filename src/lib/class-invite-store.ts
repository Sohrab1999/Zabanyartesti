"use client";

import { toEnDigits } from "./class-store";

/**
 * مخزن سبک پیلود ورود مستقیم به «کلاس مجازی» از لینک دعوت (?class=XXXXXX).
 * این ماژول واسط امن بین DeepLinkGate (ریشهٔ برنامه) و ClassView / StudentForm است.
 */

export const OPEN_CLASS_INVITE_EVENT = "visionone:open-class-invite";

let pendingClassCode: string | null = null;

function normalizeInviteCode(raw: string | null | undefined): string | null {
  const digits = toEnDigits((raw ?? "").trim());
  return /^[0-9]{6}$/.test(digits) ? digits : null;
}

/** ثبت کد ۶رقمی دعوت کلاس پیش از تمیزسازی پارامتر class در URL */
export function setPendingClassInvite(code: string | null | undefined): void {
  const clean = normalizeInviteCode(code);
  if (!clean) return;
  pendingClassCode = clean;
}

/** بررسی کد معلق بدون مصرف آن (مناسب برای مقداردهی اولیهٔ بدون پرش در StrictMode) */
export function peekPendingClassInvite(): string | null {
  return pendingClassCode;
}

/** آیا کد دعوت مصرف‌نشده‌ای در صف وجود دارد؟ */
export function hasPendingClassInvite(): boolean {
  return pendingClassCode !== null;
}

/** مصرف یک‌بارهٔ کد دعوت هنگام مانت شدن ClassView یا دریافت رویداد */
export function consumePendingClassInvite(): string | null {
  const next = pendingClassCode;
  pendingClassCode = null;
  return next;
}

/** اطلاع‌رسانی زنده در صورت باز بودن قبلی ClassView (بدون حذف کد پیش از مصرف واقعی) */
export function dispatchPendingClassInvite(): void {
  if (!pendingClassCode || typeof window === "undefined") return;
  try {
    window.dispatchEvent(
      new CustomEvent<{ code: string }>(OPEN_CLASS_INVITE_EVENT, {
        detail: { code: pendingClassCode },
      }),
    );
  } catch {
    /* noop */
  }
}
