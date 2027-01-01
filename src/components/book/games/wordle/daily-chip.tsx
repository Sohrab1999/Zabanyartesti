"use client";

/**
 * نوار وضعیت «وردل ویژن — واژهٔ امروز» در هاب بازی‌ها (TASK-004 — ARCH-001).
 *
 * مصرف‌کنندهٔ اسنپ‌شات‌های کَش‌شدهٔ daily-store.ts و resolveActiveStreak —
 * بدون کلید localStorage جدید و بدون بازساخت JSON در هر رندر.
 */

import { useSyncExternalStore } from "react";
import { CalendarCheck2, Check, Flame, Hourglass, PartyPopper, SpellCheck2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { faNum, subscribeGameData } from "../shared";
import { useBook } from "@/lib/book-context";
import { EMPTY_META_SNAPSHOT, getDailyStateSnapshot, getWordleMetaSnapshot } from "./daily-store";
import { resolveActiveStreak, todayKey } from "./helpers";
import { MAX_ROWS } from "./constants";

interface WordleDailyChipProps {
  /** باز کردن بازی وردل از هاب */
  onOpen: () => void;
}

export function WordleDailyChip({ onOpen }: WordleDailyChipProps) {
  const { bookId } = useBook();
  const activeBookId = bookId ?? "";

  const daily = useSyncExternalStore(
    subscribeGameData,
    () => getDailyStateSnapshot(activeBookId),
    () => null,
  );
  const meta = useSyncExternalStore(
    subscribeGameData,
    () => getWordleMetaSnapshot(activeBookId),
    () => EMPTY_META_SNAPSHOT,
  );

  const today = todayKey();
  const isToday = daily?.date === today;
  const status = isToday ? daily.status : null;
  const rows = isToday ? daily.guesses.length : 0;
  const streak = resolveActiveStreak(meta.streak, today, status);

  // ── حل‌شدهٔ امروز (برد یا باخت) — نوار اطلاعیِ غیرکلیک‌پذیر ──
  if (status === "won" || status === "lost") {
    return (
      <div
        className="rise-in flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-gradient-to-bl from-emerald-500/10 via-card to-card p-4"
        role="status"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          {status === "won" ? <PartyPopper size={20} /> : <CalendarCheck2 size={20} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15px] font-black">وردل ویژن — واژهٔ امروز</h3>
            {streak > 0 && (
              <Badge className="gap-1 bg-amber-500/15 text-xs font-bold text-amber-700 dark:text-amber-400">
                <Flame size={12} aria-hidden />
                زنجیرهٔ {faNum(streak)} روزه
              </Badge>
            )}
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {status === "won"
              ? "واژهٔ امروز پیدا شد — آفرین! واژهٔ بعدی فردا آماده می‌شود."
              : "فرصت‌های امروز تمام شد — فردا با واژه‌ای تازه برگرد."}
          </p>
        </div>
        <Check size={16} aria-hidden className="shrink-0 text-emerald-600 dark:text-emerald-400" />
      </div>
    );
  }

  // ── نیمه‌کاره یا شروع‌نشده — کلیک = رفتن به وردل ──
  const rowsLeft = MAX_ROWS - rows;
  const inProgress = status === "playing";
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={
        inProgress
          ? `ادامهٔ وردل امروز — ${faNum(rowsLeft)} فرصت باقی مانده`
          : "شروع وردل امروز — حدس واژهٔ روز در شش فرصت"
      }
      className={cn(
        "group rise-in relative w-full overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-bl from-emerald-500/15 via-amber-500/5 to-card p-4 text-right transition-all",
        "hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 transition-transform group-hover:scale-110 dark:text-emerald-400">
          <SpellCheck2 size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15px] font-black">وردل ویژن — واژهٔ امروز</h3>
            <Badge
              variant="outline"
              className="gap-1 border-emerald-500/40 text-xs font-bold text-emerald-600 dark:text-emerald-400"
            >
              {inProgress ? (
                <>
                  <Hourglass size={12} aria-hidden />
                  نیمه‌کاره
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" aria-hidden />
                  آماده است
                </>
              )}
            </Badge>
            {streak > 0 && (
              <Badge className="gap-1 bg-amber-500/15 text-xs font-bold text-amber-700 dark:text-amber-400">
                <Flame size={12} aria-hidden />
                زنجیرهٔ {faNum(streak)} روزه
              </Badge>
            )}
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {inProgress
              ? `${faNum(rowsLeft)} فرصت از ${faNum(MAX_ROWS)} فرصت باقی مانده — ادامه بده!`
              : "هر روز یک واژهٔ ۵حرفی از همین کتاب — در شش فرصت حدسش بزن و زنجیرهٔ بردت را بساز."}
          </p>
        </div>
      </div>
    </button>
  );
}
