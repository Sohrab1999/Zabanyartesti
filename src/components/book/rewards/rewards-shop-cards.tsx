"use client";

import { useState } from "react";
import { Check, Coins, Eye, Snowflake, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, faNum } from "@/lib/utils";
import type { AccentTheme } from "@/lib/accent-store";
import { deriveShopAffordability } from "./rewards-studio-helpers";

export const FREEZE_PRICE = 30;
export const FREEZE_MAX = 7;

interface ThemeCardProps {
  theme: AccentTheme; active: boolean; owned: boolean; previewing: boolean; coins: number;
  onPreview: () => void; onBuy: () => void; onApply: () => void;
}

export function ThemeCard({ theme, active, owned, previewing, coins, onPreview, onBuy, onApply }: ThemeCardProps) {
  const [confirming, setConfirming] = useState(false);
  const afford = deriveShopAffordability(coins, theme.price);
  const secondary = theme.light["--secondary"] ?? "oklch(0.95 0.025 163)";

  return (
    <div className={cn("flex flex-col gap-2.5 rounded-2xl border bg-background/50 p-3 transition-colors", active && "border-primary/50 bg-primary/5", previewing && !active && "border-primary/40 ring-1 ring-primary/30")}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-foreground/10 shadow-inner" aria-hidden>
          <span className="h-full w-1/2" style={{ backgroundColor: theme.swatch }} />
          <span className="h-full w-1/2" style={{ backgroundColor: secondary }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-foreground">{theme.title}</div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums text-muted-foreground">
            {theme.price === 0 ? (
              <span>رایگان</span>
            ) : (
              <span className="inline-flex items-center gap-1"><Coins className="size-3 text-amber-500" aria-hidden />{faNum(theme.price)} سکه</span>
            )}
            {!owned && !afford.canAfford && <span className="text-amber-700 dark:text-amber-400">کمبود: {faNum(afford.missingCoins)}</span>}
          </div>
        </div>
        {active && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-primary/35 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            <Check className="size-3" aria-hidden /> فعال
          </span>
        )}
      </div>

      {!active && (
        <div className="flex items-center gap-2">
          <Button type="button" size="sm" variant={previewing ? "secondary" : "ghost"} onClick={onPreview} className="min-h-9 gap-1 rounded-xl px-2.5 text-[11px] font-semibold">
            <Eye className="size-3.5" aria-hidden /> {previewing ? "در حال پیش‌نمایش" : "پیش‌نمایش"}
          </Button>
          {owned ? (
            <Button type="button" size="sm" variant="outline" onClick={onApply} className="ms-auto min-h-9 rounded-xl px-3 text-xs font-bold">فعال‌سازی</Button>
          ) : confirming ? (
            <div className="ms-auto flex items-center gap-1.5">
              <Button type="button" size="sm" onClick={() => { setConfirming(false); onBuy(); }} className="min-h-9 rounded-xl bg-amber-500 px-3 text-[11px] font-bold text-amber-950 hover:bg-amber-600">تایید خرید</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setConfirming(false)} aria-label="انصراف از خرید" className="min-h-9 rounded-xl px-2"><X className="size-3.5" aria-hidden /></Button>
            </div>
          ) : (
            <Button type="button" size="sm" disabled={!afford.canAfford} onClick={() => setConfirming(true)} className="ms-auto min-h-9 rounded-xl bg-amber-500 px-3 text-xs font-bold text-amber-950 hover:bg-amber-600 disabled:opacity-50" aria-label={`خرید تم ${theme.title} به قیمت ${faNum(theme.price)} سکه`}>
              {afford.canAfford ? `خرید (${faNum(theme.price)})` : "سکه کافی نیست"}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

interface AvatarCardProps {
  av: { id: string; emoji: string; price: number };
  owned: boolean;
  equipped: boolean;
  coins: number;
  onBuy: () => void;
  onEquip: () => void;
}

export function AvatarCard({ av, owned, equipped, coins, onBuy, onEquip }: AvatarCardProps) {
  const [confirming, setConfirming] = useState(false);
  const afford = deriveShopAffordability(coins, av.price);

  return (
    <div className={cn("flex flex-col items-center gap-2 rounded-2xl border bg-background/50 p-3.5 text-center transition-colors", equipped && "border-primary/50 bg-primary/5")}>
      <div className="text-4xl leading-none" aria-hidden>{av.emoji}</div>
      {equipped ? (
        <span className="inline-flex items-center gap-1 rounded-md border border-primary/35 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
          <Check className="size-3" aria-hidden /> فعال
        </span>
      ) : (
        <div className="space-y-0.5 text-[11px] tabular-nums text-muted-foreground">
          <div className="inline-flex items-center gap-1"><Coins className="size-3 text-amber-500" aria-hidden />{faNum(av.price)} سکه</div>
          {!owned && !afford.canAfford && <div className="text-amber-700 dark:text-amber-400">کمبود: {faNum(afford.missingCoins)}</div>}
        </div>
      )}
      {owned ? (
        <Button type="button" size="sm" variant={equipped ? "outline" : "secondary"} className="min-h-10 w-full rounded-xl text-xs font-bold" disabled={equipped} onClick={onEquip}>
          {equipped ? "انتخاب‌شده" : "انتخاب"}
        </Button>
      ) : confirming ? (
        <div className="flex w-full items-center gap-1.5">
          <Button type="button" size="sm" onClick={() => { setConfirming(false); onBuy(); }} className="min-h-10 flex-1 rounded-xl bg-amber-500 px-2 text-[11px] font-bold text-amber-950 hover:bg-amber-600">تایید خرید</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setConfirming(false)} aria-label="انصراف" className="min-h-10 rounded-xl px-2"><X className="size-3.5" aria-hidden /></Button>
        </div>
      ) : (
        <Button type="button" size="sm" disabled={!afford.canAfford} onClick={() => setConfirming(true)} className="min-h-10 w-full rounded-xl bg-amber-500 text-xs font-bold text-amber-950 hover:bg-amber-600 disabled:opacity-50" aria-label={`خرید آواتار ${faNum(av.price)} سکه‌ای`}>
          {afford.canAfford ? `خرید (${faNum(av.price)})` : "سکه کافی نیست"}
        </Button>
      )}
    </div>
  );
}

export function FreezeShopCard({ freezes, coins, onBuy }: { freezes: number; coins: number; onBuy: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const afford = deriveShopAffordability(coins, FREEZE_PRICE);
  const full = freezes >= FREEZE_MAX;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-teal-500/30 bg-teal-500/5 p-4 sm:flex-row sm:items-center">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400" aria-hidden><Snowflake className="size-5" /></span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-bold text-foreground">یخ محافظ زنجیره</div>
        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">یک روز غیبت را بدون شکستن زنجیره جبران می‌کند (سقف نگهداری: {faNum(FREEZE_MAX)} عدد).</p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5 sm:flex-col sm:items-end sm:gap-2">
        <span className="text-xs font-semibold tabular-nums text-teal-700 dark:text-teal-400" aria-label={`انبار یخ: ${faNum(freezes)} از ${faNum(FREEZE_MAX)}`}>
          انبار: {faNum(freezes)}/{faNum(FREEZE_MAX)}{!full && !afford.canAfford ? ` · کمبود ${faNum(afford.missingCoins)} سکه` : ""}
        </span>
        {confirming && !full && afford.canAfford ? (
          <div className="flex items-center gap-1.5">
            <Button type="button" size="sm" onClick={() => { setConfirming(false); onBuy(); }} className="min-h-10 rounded-xl bg-teal-600 px-3 text-xs font-bold text-white hover:bg-teal-700">تایید خرید ({faNum(FREEZE_PRICE)})</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setConfirming(false)} className="min-h-10 rounded-xl px-2.5 text-xs">انصراف</Button>
          </div>
        ) : (
          <Button type="button" size="sm" disabled={full || !afford.canAfford} onClick={() => setConfirming(true)} className="min-h-10 rounded-xl bg-teal-600 px-4 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-50">
            {full ? "انبار پر است" : afford.canAfford ? `خرید (${faNum(FREEZE_PRICE)} سکه)` : "سکه کافی نیست"}
          </Button>
        )}
      </div>
    </div>
  );
}
