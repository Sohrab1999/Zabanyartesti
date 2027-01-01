"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useLocalDay } from "@/lib/local-day";
import {
  hasReadTextToday,
  markDailyTextRead,
  subscribeDailyTextRead,
} from "../home/daily-mission-logic";

/** حداقل زمان حضور فعال روی متن برای ثبت خودکار مطالعهٔ واقعی (۱۵ ثانیه) */
export const REAL_TEXT_READ_DWELL_MS = 15_000;

/**
 * هوک ثبت مطالعهٔ واقعی متن در گام ۲ برنامهٔ روزانه:
 * - هنگام صرفِ باز شدن صفحه (mount) تیک نمی‌زند.
 * - تنها پس از ۱۵ ثانیه حضور فعال (زمانی که تب visible باشد) یا تعامل مستقیم کاربر
 *   (پخش صوت، نمایش ترجمه یا کلیک دکمهٔ «خواندم») مطالعهٔ امروز را ثبت می‌کند.
 */
export function useRealTextRead(
  bookId: string | null | undefined,
  contentKey: string,
): { isReadToday: boolean; markReadNow: () => void } {
  useLocalDay();
  const isReadToday = useSyncExternalStore(
    subscribeDailyTextRead,
    () => hasReadTextToday(bookId),
    () => false,
  );

  const markReadNow = useCallback(() => {
    markDailyTextRead(bookId);
  }, [bookId]);

  useEffect(() => {
    if (isReadToday) return;
    let remaining = REAL_TEXT_READ_DWELL_MS;
    let startedAt = document.visibilityState === "visible" ? Date.now() : null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const arm = () => {
      if (timer) clearTimeout(timer);
      if (document.visibilityState !== "visible") return;
      startedAt = Date.now();
      timer = setTimeout(() => {
        markDailyTextRead(bookId);
      }, Math.max(250, remaining));
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (timer) clearTimeout(timer);
        timer = null;
        if (startedAt !== null) {
          remaining = Math.max(0, remaining - (Date.now() - startedAt));
          startedAt = null;
        }
      } else {
        arm();
      }
    };

    arm();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [bookId, contentKey, isReadToday]);

  return { isReadToday, markReadNow };
}
