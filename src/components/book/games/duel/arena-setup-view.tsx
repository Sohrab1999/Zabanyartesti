"use client";

import { useState } from "react";
import { Bot, Flame, RefreshCw, Swords, UserRound, Users, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { faNum } from "@/lib/utils";
import { formatDuelConfigSummary } from "./duel-config-chips";
import { resolveInitialSetupTab, type ArenaSetupTab } from "./engine";
import { ArenaSetupTabs } from "./arena-setup-tabs";
import type { useDuelTransport } from "./use-duel-transport";

export function ArenaSetupView({ s }: { s: ReturnType<typeof useDuelTransport> }) {
  const [tab, setTab] = useState<ArenaSetupTab>(() => resolveInitialSetupTab(s.initialJoinCode));
  const isOffline = s.connectionState === "offline-fallback";
  const hasName = s.name.trim().length > 0;

  return (
    <div className="min-w-0 space-y-3">
      <header className="flex min-w-0 items-center gap-2.5 rounded-2xl bg-gradient-to-bl from-emerald-500/15 via-amber-500/10 to-transparent p-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <Swords size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-black">آرنای دوئل</h2>
          <p className="truncate text-[11px] text-muted-foreground">رقابت زنده، ربات هوشمند یا چالش نوبتی</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => (s.onRequestClose ? s.onRequestClose() : s.handleExit())}
          aria-label="بستن آرنای دوئل"
          className="h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
        >
          <X size={18} />
        </Button>
      </header>

      {s.loadedChallenge && (
        <div className="min-w-0 space-y-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-black text-amber-800 dark:text-amber-300">
              <Flame size={15} className="shrink-0" aria-hidden />
              <span className="truncate">چالش نوبتی از {s.loadedChallenge.creatorName}</span>
            </span>
            <span className="shrink-0 text-[11px] font-black tabular-nums text-amber-800 dark:text-amber-300">
              رکورد: {faNum(s.loadedChallenge.creatorScore)} امتیاز
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {formatDuelConfigSummary(s.loadedChallenge)} — به همان سؤالات جواب بده و رکوردش را بزن!
          </p>
          <Button
            type="button"
            onClick={s.handleStartGhostChallenge}
            disabled={!hasName}
            className="min-h-11 w-full gap-2 bg-amber-600 text-white hover:bg-amber-700"
          >
            <Swords size={15} />
            قبول چالش و شروع فوری
          </Button>
        </div>
      )}

      <div className="min-w-0 space-y-1.5">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <label htmlFor="duel-name" className="text-[12px] font-bold">
            اسم تو
          </label>
          {!hasName && (
            <button
              type="button"
              onClick={() => s.persistName("بازیکن")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
            >
              <UserRound size={12} aria-hidden />
              ادامه با نام مهمان
            </button>
          )}
        </div>
        <Input
          id="duel-name"
          value={s.name}
          onChange={(e) => s.persistName(e.target.value)}
          maxLength={24}
          placeholder="مثلاً سارا"
          className="h-10 min-w-0"
          autoComplete="off"
        />
        {!hasName && (
          <p className="text-[11px] text-amber-800 dark:text-amber-300">
            برای فعال شدن دکمه‌های شروع، اسمت را بنویس یا «ادامه با نام مهمان» را بزن.
          </p>
        )}
      </div>

      {s.error && (
        <div
          className="min-w-0 space-y-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-[12px] text-rose-700 dark:text-rose-300"
          role="alert"
        >
          <div className="flex items-start gap-2">
            {isOffline && <WifiOff size={15} className="mt-0.5 shrink-0" />}
            <span className="min-w-0 font-medium">{s.error}</span>
          </div>
          {isOffline && (
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={s.handleRetryConnection} className="h-9 gap-1 text-[11px]">
                <RefreshCw size={12} />
                تلاش مجدد
              </Button>
              <Button type="button" size="sm" onClick={s.handlePlayBot} className="h-9 gap-1 bg-emerald-600 text-[11px] text-white hover:bg-emerald-700">
                <Bot size={12} />
                بازی آفلاین با ربات
              </Button>
            </div>
          )}
        </div>
      )}

      <ArenaSetupTabs s={s} tab={tab} onTabChange={setTab} />

      {s.onOpenLocal2P && (
        <Button
          type="button"
          variant="ghost"
          onClick={s.onOpenLocal2P}
          className="min-h-10 w-full gap-2 text-[11.5px] text-muted-foreground hover:text-foreground"
        >
          <Users size={14} className="shrink-0" />
          <span className="truncate">دونفره روی همین دستگاه؟ رفتن به دوئل دونفره</span>
        </Button>
      )}
    </div>
  );
}
