"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, Crown, Gamepad2, Info, Library, RefreshCw, TrendingUp, Trophy, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { faNum } from "@/lib/utils";
import { useBook } from "@/lib/book-context";
import { readUserName } from "@/lib/name-store";
import { requestView } from "@/lib/nav-store";
import { safeReadJson } from "@/lib/safe-json";
import { resolveEquippedAvatarEmoji, useAccent } from "@/lib/accent-store";
import { buildGapMotivationBanner, formatPersianWeekRange, formatSaturdayResetCountdown } from "../games/leaderboard-week";
import { LeaderboardRowItem, type LeaderRow } from "./rewards-leaderboard-list";

interface BoardData {
  weekStart: string;
  rows: LeaderRow[];
  me: { xp: number; rank: number; gapToNext?: number; nextRankName?: string | null } | null;
}

export function LeaderboardSection() {
  const { bookId } = useBook();
  const { shop } = useAccent();
  const [loaded, setLoaded] = useState<{ bookId: string; data: BoardData } | null>(null);
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const equippedAvatarEmoji = resolveEquippedAvatarEmoji(shop);

  useEffect(() => {
    const bump = () => { if (!document.hidden) setReloadTick((t) => t + 1); };
    window.addEventListener("visionone:attempt-saved", bump);
    window.addEventListener("visionone:game-data", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("visionone:attempt-saved", bump);
      window.removeEventListener("visionone:game-data", bump);
      window.removeEventListener("storage", bump);
    };
  }, []);

  useEffect(() => {
    if (!bookId) return;
    let cancelled = false;
    const ctrl = new AbortController();
    const guestName = readUserName().trim();
    const nameQuery = guestName ? `&name=${encodeURIComponent(guestName)}` : "";
    fetch(`/api/leaderboard?book=${encodeURIComponent(bookId)}&includeMeta=1${nameQuery}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? safeReadJson<Partial<BoardData>>(r) : null))
      .then((d) => {
        if (cancelled) return;
        if (!d) { setFailedFor(bookId); return; }
        setLoaded({ bookId, data: { weekStart: typeof d.weekStart === "string" ? d.weekStart : "", rows: Array.isArray(d.rows) ? d.rows : [], me: d.me ?? null } });
        setFailedFor(null);
      })
      .catch(() => { if (!cancelled) setFailedFor(bookId); });
    return () => { cancelled = true; ctrl.abort(); };
  }, [bookId, reloadTick]);

  const board = loaded && loaded.bookId === bookId ? loaded.data : null;
  const isFailed = bookId !== null && failedFor === bookId;
  const retry = () => { setFailedFor(null); setReloadTick((t) => t + 1); };

  if (!bookId) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/40 p-8 text-center text-sm text-muted-foreground">
        <Library className="size-7 text-muted-foreground/70" aria-hidden />
        <p>برای دیدن رده‌بندی هفتگی، یک کتاب را از قفسه باز کن.</p>
        <Button type="button" variant="outline" size="sm" onClick={() => requestView("shelf")} className="min-h-10 gap-1.5 rounded-xl font-bold"><Library className="size-4" aria-hidden /> باز کردن قفسه کتاب</Button>
      </div>
    );
  }

  if (!board) {
    if (isFailed) {
      return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/40 p-8 text-center text-sm text-muted-foreground">
          <WifiOff className="size-7 text-muted-foreground/70" aria-hidden />
          <p>رده‌بندی همین حالا در دسترس نیست — اتصال را بررسی کن و دوباره امتحان کن.</p>
          <Button type="button" variant="outline" size="sm" onClick={retry} className="min-h-10 gap-1.5 rounded-xl font-bold"><RefreshCw className="size-4" aria-hidden /> تلاش مجدد</Button>
        </div>
      );
    }
    return (
      <div className="space-y-3" aria-label="در حال بارگذاری رده‌بندی" aria-busy="true">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-2xl" />)}
      </div>
    );
  }

  const weekRange = formatPersianWeekRange(board.weekStart);
  const resetInfo = formatSaturdayResetCountdown(board.weekStart);
  const gapBanner = buildGapMotivationBanner(board);

  if (board.rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/40 p-8 text-center">
        <Trophy className="size-7 text-amber-500/80" aria-hidden />
        <p className="text-sm font-bold text-foreground">هنوز این هفته کسی امتیاز نگرفته — تو اولین باش!</p>
        <p className="text-xs text-muted-foreground">هفتهٔ {weekRange} ({resetInfo.label}) — با آزمون و بازی بالای جدول بایست.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" size="sm" onClick={() => requestView("quiz")} className="min-h-10 rounded-xl font-bold">شروع آزمون</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => requestView("games")} className="min-h-10 gap-1.5 rounded-xl font-bold"><Gamepad2 className="size-4" aria-hidden /> ورود به بازی‌ها</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card/50 px-3 py-2 text-[11px] tabular-nums text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground"><Calendar className="size-3.5 text-primary" aria-hidden /> هفتهٔ {weekRange}</span>
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden /> {resetInfo.label}</span>
      </div>
      {board.me && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs font-bold text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <Trophy className="size-4 shrink-0" aria-hidden />
            <span className="tabular-nums">
              {board.me.rank > 0 ? `جای تو در این هفته: ردهٔ ${faNum(board.me.rank)} با ${faNum(board.me.xp)} XP` : "هنوز این هفته امتیازی ثبت نکرده‌ای — با اولین آزمون یا بازی وارد جدول شو!"}
            </span>
          </div>
          {board.me.rank === 0 && <Button type="button" size="sm" variant="outline" onClick={() => requestView("quiz")} className="min-h-8 rounded-lg border-amber-500/40 bg-background/60 px-2.5 text-[11px] font-bold">شروع آزمون</Button>}
        </div>
      )}
      {gapBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-xs font-semibold tabular-nums text-foreground">
          {gapBanner.tone === "leader" ? <Crown className="size-4 shrink-0 text-amber-500" aria-hidden /> : <TrendingUp className="size-4 shrink-0 text-primary" aria-hidden />}
          <span>{gapBanner.text}</span>
        </div>
      )}
      <ul className="space-y-2.5" aria-label="جدول رده‌بندی هفتگی">
        {board.rows.map((row, i) => {
          const rank = i + 1;
          return <LeaderboardRowItem key={`${row.name}-${rank}`} row={row} rank={rank} isMe={!!board.me && board.me.rank === rank} equippedAvatarEmoji={equippedAvatarEmoji} />;
        })}
      </ul>
      <p className="flex items-start gap-1.5 pt-1 text-[11px] leading-5 text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden /> رده‌بندی دوستانهٔ هفتهٔ جاری (از شنبه) — XP از آزمون‌ها و بازی‌های همین کتاب.
      </p>
    </div>
  );
}
