"use client";

/**
 * مخزن سبک پیلود ورود مستقیم به «آرنای دوئل» از لینک‌های دعوت (?duel=XXXX) و چالش نوبتی (?challenge=XXXXXX).
 * این ماژول واسط امن بین DeepLinkGate (ریشهٔ برنامه) و GamesHub (useGameLaunch) است.
 */

export interface PendingDuelLaunch {
  joinCode?: string;
  challengeId?: string;
}

export const OPEN_DUEL_LAUNCH_EVENT = "visionone:open-duel-launch";

let pendingLaunch: PendingDuelLaunch | null = null;

/** ثبت پیلود دعوت/چالش پیش از پاک‌سازی URL در DeepLinkGate */
export function setPendingDuelLaunch(payload: PendingDuelLaunch): void {
  const joinCode = payload.joinCode?.trim() || undefined;
  const challengeId = payload.challengeId?.trim().toUpperCase() || undefined;
  if (!joinCode && !challengeId) return;
  pendingLaunch = {
    ...(joinCode ? { joinCode } : {}),
    ...(challengeId ? { challengeId } : {}),
  };
}

/** آیا پیلود مصرف‌نشده‌ای در صف وجود دارد؟ */
export function hasPendingDuelLaunch(): boolean {
  return pendingLaunch !== null;
}

/** مصرف یک‌بارهٔ پیلود دعوت/چالش هنگام mount شدن GamesHub یا دریافت رویداد */
export function consumePendingDuelLaunch(): PendingDuelLaunch | null {
  const next = pendingLaunch;
  pendingLaunch = null;
  return next;
}

/** اطلاع‌رسانی زنده در صورت باز بودن قبلی GamesHub (بدون حذف پیلود پیش از مصرف واقعی) */
export function dispatchPendingDuelLaunch(): void {
  if (!pendingLaunch || typeof window === "undefined") return;
  const payload: PendingDuelLaunch = { ...pendingLaunch };
  try {
    window.dispatchEvent(
      new CustomEvent<PendingDuelLaunch>(OPEN_DUEL_LAUNCH_EVENT, { detail: payload }),
    );
  } catch {
    /* noop */
  }
}
