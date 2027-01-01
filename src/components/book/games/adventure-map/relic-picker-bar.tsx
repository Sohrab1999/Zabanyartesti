"use client";

/**
 * relic-picker-bar — نوار انتخاب یادگارهای تقویتی (`Relic Picker`) در نمای نقشه ماجراجویی.
 * به بازیکن اجازه می‌دهد بر اساس تعداد مراحل فتح‌شده (۱ تا ۳ اسلات)، یادگارهای کمکی را فعال کند.
 */

import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import {
  RELICS_CATALOG,
  unlockedRelicSlots,
  type RelicId,
} from "./relics";

export interface RelicPickerBarProps {
  activeRelics: readonly RelicId[];
  doneCount: number;
  onToggleRelic: (id: RelicId) => void;
}

export function RelicPickerBar({
  activeRelics,
  doneCount,
  onToggleRelic,
}: RelicPickerBarProps) {
  const maxSlots = unlockedRelicSlots(doneCount);

  return (
    <div className="space-y-2.5 rounded-2xl border bg-card/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12px] font-black">
          <Sparkles size={14} className="text-amber-500" />
          <span>یادگارهای کمکی سفر (Relics)</span>
        </div>
        <Badge variant="secondary" className="text-[10px] font-bold">
          ظرفیت فعال: {faNum(activeRelics.length)} از {faNum(maxSlots)}
        </Badge>
      </div>

      <p className="text-[11px] text-muted-foreground">
        قبل از ورود به مرحله، یادگار دلخواهت را روشن کن (با فتح مراحل ۳ و ۶ ظرفیت یادگارها بیشتر می‌شود):
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {RELICS_CATALOG.map((relic) => {
          const selected = activeRelics.includes(relic.id);
          return (
            <button
              key={relic.id}
              type="button"
              onClick={() => {
                playSound("click");
                buzz("light");
                onToggleRelic(relic.id);
              }}
              aria-pressed={selected}
              className={cn(
                "flex items-start gap-2.5 rounded-xl border-2 p-2.5 text-right transition-all",
                selected
                  ? cn("shadow-xs", relic.badgeClass)
                  : "border-border/70 bg-background/60 hover:border-primary/40 hover:bg-muted/40",
              )}
            >
              <span className="mt-0.5 text-lg leading-none" aria-hidden>
                {relic.emoji}
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[12px] font-black">{relic.nameFa}</span>
                  {selected && (
                    <span className="rounded-full bg-current/15 px-1.5 py-0.5 text-[9px] font-extrabold">
                      فعال
                    </span>
                  )}
                </div>
                <p className="text-[10px] leading-4 text-muted-foreground">
                  {relic.descFa}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
