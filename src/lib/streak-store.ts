"use client";

import { toast } from "sonner";
import { localDayNumber, useLocalDay } from "./local-day";
import { createPersistedStore } from "./persisted-store";
import {
  EMPTY_STREAK,
  MAX_STREAK_FREEZES,
  applyStreakTouch,
  computeStreakStatus,
  type StreakData,
  type StreakStatus,
} from "./streak-logic";

export type { StreakData, StreakStatus };

/**
 * استور زنجیرهٔ روزانه (Streak) — پایدار در `visionone:streak`.
 * هماهنگ با تقویم محلی کاربر (`localDayNumber`) و دارای محافظ `Streak Freeze`.
 */

const streakStore = createPersistedStore<StreakData>({
  key: "visionone:streak",
  initial: EMPTY_STREAK,
  parse: (raw) => ({ ...EMPTY_STREAK, ...(JSON.parse(raw) as Partial<StreakData>) }),
});

/** ثبت فعالیت برای امروز؛ روزهای متوالی زنجیره را افزایش می‌دهند و غیبت فقط با یخ کافی حفظ می‌شود */
export function touchStreak(today: number = localDayNumber()): StreakData {
  const cur = streakStore.get();
  const next = applyStreakTouch(cur, today);
  if (next !== cur) {
    streakStore.set(next);
    if (
      typeof window !== "undefined" &&
      next.lastFreezeSavedDay === today &&
      (next.lastFreezeConsumed ?? 0) > 0
    ) {
      const used = next.lastFreezeConsumed!.toLocaleString("fa-IR");
      const days = next.count.toLocaleString("fa-IR");
      toast.success(`محافظ یخ (${used} عدد) زنجیرهٔ ${days} روزه‌ات را نجات داد`);
    }
  }
  return next;
}

/** افزودن یخ به انبار (خرید از فروشگاه جایزه‌ها — سقف ۷ عدد) */
export function grantFreeze(): StreakData {
  const cur = streakStore.get();
  return streakStore.set({
    ...cur,
    freezes: Math.min(MAX_STREAK_FREEZES, cur.freezes + 1),
  });
}

/** خواندن همگام برای موتور نشان‌ها و سرویس‌ها */
export function readStreak(): StreakData {
  return streakStore.get();
}

/** خواندن همگام وضعیت کامل زنجیره شامل isDoneToday و isAtRisk */
export function readStreakStatus(today: number = localDayNumber()): StreakStatus {
  return computeStreakStatus(streakStore.get(), today);
}

/** هوک واکنشی وضعیت زنجیره (به‌روزرسانی خودکار هنگام عبور از نیمه‌شب محلی) */
export function useStreak(): StreakStatus {
  const data = streakStore.useValue();
  const today = useLocalDay();
  return computeStreakStatus(data, today);
}

