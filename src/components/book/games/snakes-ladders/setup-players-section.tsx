"use client";

/**
 * setup-players-section — بخش تنظیم نام بازیکن‌ها یا شخصیت ربات در نمای راه‌اندازی (فاز ۳.۲ و ۳.۳).
 */

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { BOT_PERSONAS } from "./bot-ai";
import { TOKEN_BG, type BotPersona, type Mode } from "./types";

export interface SetupPlayersSectionProps {
  mode: Mode;
  count: number;
  names: readonly string[];
  botPersona: BotPersona;
  chipCls: (active: boolean) => string;
  onSelectCount: (count: number) => void;
  onUpdateName: (idx: number, val: string) => void;
  onSelectBotPersona: (persona: BotPersona) => void;
}

export function SetupPlayersSection({
  mode,
  count,
  names,
  botPersona,
  chipCls,
  onSelectCount,
  onUpdateName,
  onSelectBotPersona,
}: SetupPlayersSectionProps) {
  if (mode === "hotseat") {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold">تعداد بازیکن‌ها:</span>
          {[2, 3, 4].map((n) => (
            <button key={n} type="button" onClick={() => onSelectCount(n)} aria-pressed={count === n} className={chipCls(count === n)}>
              {faNum(n)} بازیکن
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {Array.from({ length: count }, (_, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className={cn("inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black text-white", TOKEN_BG[i])} aria-hidden>
                {faNum(i + 1)}
              </span>
              <Input
                value={names[i] ?? ""}
                onChange={(e) => onUpdateName(i, e.target.value)}
                placeholder={`بازیکن ${faNum(i + 1)}`}
                maxLength={18}
                aria-label={`نام بازیکن ${faNum(i + 1)}`}
                className="h-10 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-black text-white" aria-hidden>
          ۱
        </span>
        <Input
          value={names[0] ?? ""}
          onChange={(e) => onUpdateName(0, e.target.value)}
          placeholder="نام تو (اختیاری)"
          maxLength={18}
          aria-label="نام تو"
          className="h-10 text-xs"
        />
      </div>
      <div>
        <p className="mb-2 text-xs font-bold text-foreground">شخصیت هوش مصنوعی ربات</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {BOT_PERSONAS.map((persona) => (
            <button
              key={persona.id}
              type="button"
              onClick={() => onSelectBotPersona(persona.id)}
              aria-pressed={botPersona === persona.id}
              className={cn(
                "min-h-20 rounded-xl border p-3 text-right transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                botPersona === persona.id ? "border-amber-500 bg-amber-500/10" : "border-border bg-muted/30 hover:bg-muted/60",
              )}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-black text-foreground">{persona.title}</span>
                <span className="text-xs font-bold text-muted-foreground">{persona.badge}</span>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{persona.subtitle}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
