"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useVoiceAccent, useVoiceEngine, useVoiceSpeed, VOICE_SPEED_OPTIONS } from "@/lib/voice-store";
import { useBrowserVoiceCapabilities } from "../audio/use-voice-settings-state";
import { formatVoiceTriggerLabel } from "../audio/voice-settings-helpers";
import { VoiceSettingsPanel } from "../audio/voice-settings-panel";

export interface VoiceSpeedPopoverProps {
  /** حالت فشرده برای نوارهای کم‌عرض مثل فلش‌کارت، مرور SRS و دیکشنری (`۰.۹× · UK`) */
  compact?: boolean;
  className?: string;
}

/**
 * تریگر هوشمند تنظیمات صدا، لهجه و سرعت تلفظ (نسل دوم — فاز ۲).
 * برچسب تریگر همیشه بر پایهٔ موتور مؤثر واقعی (`effectiveEngine`) نمایش داده می‌شود.
 */
export function VoiceSpeedPopover({ compact = false, className }: VoiceSpeedPopoverProps) {
  const { speed } = useVoiceSpeed();
  const { engine } = useVoiceEngine();
  const { accent } = useVoiceAccent();
  const caps = useBrowserVoiceCapabilities();
  const [open, setOpen] = useState(false);

  const summary = formatVoiceTriggerLabel({
    preferredEngine: engine,
    nativeAvailable: caps ? caps.hasAny : null,
    accent,
    speed,
  });
  const speedWord = VOICE_SPEED_OPTIONS.find((o) => o.value === speed)?.label ?? summary.speedWord;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-expanded={open}
          aria-label={summary.ariaLabel}
          className={cn(
            "inline-flex shrink-0 items-center whitespace-nowrap rounded-lg border font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
            compact ? "h-8 gap-1 px-2.5 text-[11px]" : "min-h-10 gap-1.5 px-3 text-xs",
            open
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border bg-card text-foreground hover:bg-muted/70",
            className,
          )}
        >
          <SlidersHorizontal size={compact ? 13 : 14} className="shrink-0 text-primary" aria-hidden />
          {compact ? (
            <>
              <span>{summary.speedBadge}</span>
              <span aria-hidden className="text-muted-foreground">·</span>
              <span dir="ltr" className="font-en text-primary">{summary.accentCode}</span>
            </>
          ) : (
            <>
              <span>صدا: {summary.engineLabel}</span>
              <span aria-hidden className="text-muted-foreground">·</span>
              <span dir="ltr" className="font-en text-primary">{summary.accentCode}</span>
              <span aria-hidden className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{speedWord}</span>
            </>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={12}
        className="max-h-[min(var(--radix-popover-content-available-height),78dvh)] w-72 overflow-y-auto overscroll-contain rounded-xl p-3 text-right sm:w-80 sm:p-3.5"
      >
        <VoiceSettingsPanel active={open} />
      </PopoverContent>
    </Popover>
  );
}
