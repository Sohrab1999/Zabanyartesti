"use client";

import { Flame, Shield, ShieldCheck } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import type { StreakStatus } from "@/lib/streak-store";

/**
 * نوار وضعیت زنجیرهٔ روزانه در بالای «مرکز فرماندهی امروز».
 * همواره از `streak.effectiveCount` استفاده می‌کند و وضعیت نجات با محافظ یخ یا شروع دوباره را نشان می‌دهد.
 */
export function StreakStatusStrip({ streak }: { streak: StreakStatus }) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-bold text-foreground">برنامهٔ امروز</span>
          <span className="text-muted-foreground" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-bold text-orange-600 dark:text-orange-400 tabular-nums">
            <Flame size={13} className={streak.effectiveCount > 0 ? "streak-flame" : "opacity-50"} aria-hidden="true" />
            {streak.effectiveCount > 0 ? `زنجیره ${faNum(streak.effectiveCount)} روزه` : "شروع زنجیرهٔ روزانه"}
          </span>
          {streak.freezes > 0 && (
            <>
              <span className="text-muted-foreground" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
                <Shield size={12} className="text-sky-500" aria-hidden="true" />
                {faNum(streak.freezes)} محافظ یخ
              </span>
            </>
          )}
        </div>
        {streak.isAtRisk && (
          <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400">
            امروز هنوز ثبت نشده
          </span>
        )}
      </div>

      {(streak.savedByFreezeToday || streak.wasBroken) && (
        <div
          role="status"
          className={cn(
            "flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-xs",
            streak.savedByFreezeToday
              ? "border-sky-500/35 bg-sky-500/8 text-sky-900 dark:text-sky-200"
              : "border-amber-500/35 bg-amber-500/8 text-foreground",
          )}
        >
          {streak.savedByFreezeToday ? (
            <>
              <ShieldCheck size={15} className="shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span>
                محافظ یخ ({faNum(streak.lastFreezeConsumed ?? 1)} عدد) زنجیرهٔ {faNum(streak.effectiveCount)} روزه‌ات را امروز نجات داد.
              </span>
            </>
          ) : (
            <>
              <Flame size={15} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>
                زنجیرهٔ قبلی ({faNum(streak.brokenPreviousCount)} روز) متوقف شد — با یک تمرین کوتاه امروز زنجیرهٔ تازه بساز
                {streak.best > 1 ? ` (رکوردت: ${faNum(streak.best)} روز)` : ""}.
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
