"use client";

import { Bot, Hash, Loader2, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ONLINE_ROUNDS } from "@/lib/duel/room-types";
import { cn } from "@/lib/utils";
import { DUEL_BOT_PERSONAS } from "./duel-bot-ai";
import { DuelConfigChips } from "./duel-config-chips";
import { formatDuelRoomCodeFa, toEnDigits, type ArenaSetupTab } from "./engine";
import type { useDuelTransport } from "./use-duel-transport";

const TABS: ReadonlyArray<{ id: ArenaSetupTab; label: string; icon: typeof Swords }> = [
  { id: "live", label: "اتاق زنده", icon: Swords },
  { id: "bot", label: "ربات هوشمند", icon: Bot },
  { id: "join", label: "پیوستن با کد", icon: Hash },
];

export function ArenaSetupTabs({
  s, tab, onTabChange,
}: {
  s: ReturnType<typeof useDuelTransport>;
  tab: ArenaSetupTab;
  onTabChange: (next: ArenaSetupTab) => void;
}) {
  const hasName = s.name.trim().length > 0;
  const hasInviteCode = s.initialJoinCode.length === 4 && s.joinCode === s.initialJoinCode;

  return (
    <div className="min-w-0 space-y-3">
      <div role="tablist" aria-label="روش بازی در آرنای دوئل" className="grid min-w-0 grid-cols-3 gap-1 rounded-xl border border-border/70 bg-muted/40 p-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(id)}
              className={cn(
                "flex min-h-10 min-w-0 items-center justify-center gap-1 rounded-lg px-2 text-[11.5px] font-bold transition-all",
                active ? "bg-background text-emerald-700 shadow-xs dark:text-emerald-300" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon size={14} className="shrink-0" aria-hidden />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {tab !== "join" && (
        <div className="min-w-0 rounded-xl border border-border/70 bg-muted/20 p-2.5">
          <p className="mb-1.5 text-[11px] font-bold text-muted-foreground">محدوده و تعداد سؤالات:</p>
          <DuelConfigChips
            compact lesson={s.lesson} onLessonChange={s.setLesson} lessons={s.lessons}
            countFor={s.countFor} cat={s.cat} onCatChange={s.setCat}
            rounds={s.rounds} onRoundsChange={s.setRounds} roundOptions={ONLINE_ROUNDS} roundUnit="سؤال"
          />
        </div>
      )}

      {tab === "live" && (
        <Button type="button" onClick={s.handleCreate} disabled={s.busy || !hasName} className="h-11 w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-700">
          {s.busy ? <Loader2 size={16} className="animate-spin" /> : <Swords size={16} />}
          ساخت اتاق زنده و دریافت کد دعوت
        </Button>
      )}

      {tab === "bot" && (
        <div className="min-w-0 space-y-2.5">
          <div className="grid min-w-0 grid-cols-1 gap-1.5 sm:grid-cols-3" role="radiogroup" aria-label="انتخاب شخصیت ربات">
            {DUEL_BOT_PERSONAS.map((p) => {
              const active = s.botPersona === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => s.setBotPersona(p.id)}
                  className={cn(
                    "min-h-11 min-w-0 rounded-xl border p-2.5 text-right transition-all",
                    active ? "border-emerald-500/60 bg-emerald-500/10 text-foreground shadow-xs" : "border-border/60 bg-card text-muted-foreground hover:bg-muted/40",
                  )}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-bold">
                    <span className="truncate">{p.nameFa}</span>
                    <span className="shrink-0 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">{p.badgeFa}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-muted-foreground">{p.subtitleFa}</p>
                </button>
              );
            })}
          </div>
          <Button type="button" onClick={s.handlePlayBot} disabled={s.busy || !hasName} className="h-11 w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-700">
            <Bot size={16} /> شروع تمرین فوری با ربات
          </Button>
        </div>
      )}

      {tab === "join" && (
        <div className="min-w-0 space-y-2.5">
          {hasInviteCode && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-center">
              <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">دعوت‌نامهٔ دوئل آنلاین دریافت شد</p>
              <p dir="ltr" className="mt-1 text-2xl font-black tracking-[0.3em] tabular-nums text-emerald-700 dark:text-emerald-200">
                {formatDuelRoomCodeFa(s.joinCode)}
              </p>
            </div>
          )}
          <div className="flex min-w-0 gap-2">
            <Input
              value={s.joinCode}
              onChange={(e) => s.setJoinCode(toEnDigits(e.target.value).replace(/\D/g, "").slice(0, 4))}
              placeholder="کد ۴ رقمی"
              inputMode="numeric"
              maxLength={4}
              dir={s.joinCode ? "ltr" : "rtl"}
              aria-label="کد اتاق حریف"
              className={cn(
                "h-11 min-w-0 flex-1 text-center tabular-nums",
                s.joinCode ? "text-lg font-black tracking-[0.35em]" : "text-sm font-medium tracking-normal",
              )}
            />
            <Button type="button" onClick={s.handleJoin} disabled={s.busy || s.joinCode.length < 4 || !hasName} className="h-11 shrink-0 gap-2 bg-amber-600 px-4 text-white hover:bg-amber-700">
              {s.busy && s.joinCode.length === 4 ? <Loader2 size={16} className="animate-spin" /> : null}
              ورود به اتاق
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
