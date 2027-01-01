"use client";

import { Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MAX_VOICE_SPEED,
  MIN_VOICE_SPEED,
  VOICE_SPEED_OPTIONS,
  VOICE_SPEED_STEP,
  type VoiceSpeed,
} from "@/lib/voice-store";
import { describeSpeedWordFa, formatSpeedBadgeFa } from "./voice-settings-helpers";

interface VoiceSpeedSliderProps {
  speed: VoiceSpeed;
  onChange: (next: VoiceSpeed) => void;
}

/** اهرم پیوستهٔ تنظیم سرعت روخوانی (۰٫۵× تا ۲× با گام ۰٫۰۵×) + ۴ سرعت پیشنهادی سریع */
export function VoiceSpeedSlider({ speed, onChange }: VoiceSpeedSliderProps) {
  return (
    <section className="space-y-2 border-t pt-2" aria-label="سرعت روخوانی">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Gauge size={13} className="shrink-0 text-primary" aria-hidden />
          <span>سرعت روخوانی</span>
        </p>
        <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary tabular-nums">
          {describeSpeedWordFa(speed)} · {formatSpeedBadgeFa(speed)}
        </span>
      </div>

      <div className="space-y-1 rounded-lg bg-muted/50 px-2.5 py-2">
        <input
          type="range"
          dir="ltr"
          aria-label="اهرم تنظیم سرعت روخوانی"
          min={MIN_VOICE_SPEED}
          max={MAX_VOICE_SPEED}
          step={VOICE_SPEED_STEP}
          value={speed}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-6 w-full cursor-pointer accent-primary"
        />
        <div dir="ltr" className="flex justify-between text-[11px] font-medium text-muted-foreground tabular-nums">
          <span>۰.۵×</span>
          <span>۱×</span>
          <span>۱.۵×</span>
          <span>۲×</span>
        </div>
      </div>

      <div role="group" aria-label="سرعت‌های پیشنهادی" className="grid grid-cols-4 gap-1 rounded-lg bg-muted/60 p-1">
        {VOICE_SPEED_OPTIONS.map((o) => {
          const active = Math.abs(speed - o.value) < 0.001;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.value)}
              className={cn(
                "min-h-8 rounded-md px-1 text-[11px] font-bold whitespace-nowrap transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                active ? "bg-background text-primary shadow-xs ring-1 ring-primary/20" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
