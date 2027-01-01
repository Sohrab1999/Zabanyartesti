"use client";

import { Check, Copy, Loader2, LogOut, RefreshCw, Share2, Swords, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDuelConfigSummary } from "./duel-config-chips";
import { formatDuelRoomCodeFa } from "./engine";
import type { DuelConnectionState } from "./duel-transport-helpers";
import type { useDuelTransport } from "./use-duel-transport";

export function ArenaStatusDot({ state }: { state: DuelConnectionState }) {
  const label = state === "connected" ? "متصل" : state === "reconnecting" ? "تلاش برای اتصال مجدد…" : state === "offline-fallback" ? "قطع ارتباط" : "در حال اتصال…";
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground" aria-live="polite">
      <span className={cn("h-2 w-2 rounded-full", state === "connected" ? "bg-emerald-500 shadow-[0_0_6px] shadow-emerald-500/60" : state === "offline-fallback" ? "bg-rose-500" : "animate-pulse bg-amber-500")} />
      {label}
    </span>
  );
}

export function ArenaLobbyView({ s }: { s: ReturnType<typeof useDuelTransport> }) {
  const formattedCode = formatDuelRoomCodeFa(s.roomCode);

  return (
    <div className="min-w-0 space-y-3.5">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-sm font-black">اتاق آماده است</h2>
          <ArenaStatusDot state={s.connectionState} />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => (s.onRequestClose ? s.onRequestClose() : s.handleExit())}
          aria-label="خروج از اتاق"
          className="h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
        >
          <X size={18} />
        </Button>
      </div>

      {s.roomConfig && (
        <p className="text-center text-[11.5px] font-bold tabular-nums text-muted-foreground">
          {formatDuelConfigSummary(s.roomConfig)}
        </p>
      )}

      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
        <p className="text-[11px] text-muted-foreground">کد اتاق — به حریفت بگو یا لینک دعوت را بفرست</p>
        <p
          dir="ltr"
          className="my-1.5 text-4xl font-black tracking-[0.35em] tabular-nums text-emerald-700 dark:text-emerald-300"
        >
          {formattedCode}
        </p>
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={s.handleCopy}
            className="min-h-10 gap-1.5 px-3 text-[12px] text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
            aria-label="کپی کد اتاق"
          >
            {s.copied ? <Check size={14} /> : <Copy size={14} />}
            {s.copied ? "کد کپی شد" : "کپی کد"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={s.handleShareInvite}
            className="min-h-10 gap-1.5 border-emerald-500/40 bg-background/70 px-3 text-[12px] text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
            aria-label="اشتراک‌گذاری لینک دعوت"
          >
            {s.sharedInvite !== "idle" ? <Check size={14} /> : <Share2 size={14} />}
            {s.sharedInvite === "shared"
              ? "ارسال شد"
              : s.sharedInvite === "copied"
                ? "لینک دعوت کپی شد"
                : "اشتراک‌گذاری لینک دعوت"}
          </Button>
        </div>
      </div>

      <div className="space-y-2" aria-label="بازیکنان اتاق">
        {s.players.map((p) => (
          <div key={p.id} className="flex min-w-0 items-center gap-2 rounded-xl border bg-card p-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[12px] font-black text-emerald-700 dark:text-emerald-300">
              {p.name.slice(0, 2)}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] font-bold">
              {p.name}
              {p.id === s.meId ? " (تو)" : ""}
            </span>
            {p.id === s.hostId && (
              <span className="shrink-0 text-[11px] font-bold text-amber-800 dark:text-amber-300">میزبان</span>
            )}
            {!p.connected && (
              <span className="shrink-0 text-[11px] font-bold text-rose-700 dark:text-rose-400">
                قطع
              </span>
            )}
          </div>
        ))}
      </div>

      {s.connectionState === "offline-fallback" && (
        <Button type="button" variant="outline" onClick={s.handleRetryConnection} className="min-h-10 w-full gap-1.5 text-xs">
          <RefreshCw size={13} />
          اتصال مجدد به اتاق
        </Button>
      )}

      {s.players.length < 2 && (
        <p className="flex items-center justify-center gap-2 text-[12px] text-muted-foreground" role="status">
          <Loader2 size={14} className="animate-spin" />
          منتظر پیوستن حریف… لینک دعوت را برایش بفرست
        </p>
      )}

      {s.isHost ? (
        <Button
          type="button"
          onClick={s.handleStart}
          disabled={s.players.length < 2 || !s.connected || s.busy}
          className="h-11 w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <Swords size={16} />
          شروع دوئل
        </Button>
      ) : (
        <p className="text-center text-[12px] text-muted-foreground">وقتی میزبان شروع کند، دوئل می‌آید…</p>
      )}

      <Button type="button" variant="ghost" onClick={s.handleExit} className="min-h-10 w-full gap-1.5 text-[12px] text-muted-foreground">
        <LogOut size={14} />
        خروج از اتاق
      </Button>
    </div>
  );
}
