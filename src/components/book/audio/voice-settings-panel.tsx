"use client";

import { AudioLines, Globe2, HardDrive, Info, Square, Trash2, Volume2 } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import { VOICE_ACCENT_OPTIONS, VOICE_ENGINE_OPTIONS } from "@/lib/voice-store";
import { useVoiceSettingsState } from "./use-voice-settings-state";
import { PhononOfflineSection } from "./phonon-offline-section";
import { VoiceSpeedSlider } from "./voice-speed-slider";
import { describeBrowserVoiceNotesFa } from "./voice-settings-helpers";

export interface VoiceSettingsPanelProps {
  /** وقتی پنل باز است آمار کش آفلاین را تازه می‌کند */
  active?: boolean;
  className?: string;
}

const SEG_BTN =
  "min-h-9 rounded-md px-2 text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50";
const SEG_ACTIVE = "bg-background text-primary shadow-xs ring-1 ring-primary/20";
const SEG_IDLE = "text-muted-foreground hover:text-foreground";

function VoiceNote({ text, tone = "primary" }: { text: string; tone?: "primary" | "amber" }) {
  return (
    <p role="note" className="flex items-start gap-1.5 rounded-lg bg-muted/50 px-2.5 py-1.5 text-[11px] leading-4 text-muted-foreground">
      <Info
        size={13}
        className={cn("mt-0.5 shrink-0", tone === "amber" ? "text-amber-600 dark:text-amber-400" : "text-primary")}
        aria-hidden
      />
      <span>{text}</span>
    </p>
  );
}

/**
 * پنل یکپارچهٔ تنظیمات صدا، لهجهٔ UK/US، سرعت روخوانی، دکمهٔ «تست صدا»
 * و مدیریت کش صوتی آفلاین — مشترک بین Popover و دیالوگ سراسری.
 */
export function VoiceSettingsPanel({ active = true, className }: VoiceSettingsPanelProps) {
  const {
    speed, setSpeed, engine, setEngine, accent, setAccent,
    caps, nativeAvailable, effectiveEngine,
    cacheCount, clearingCache, testing, toggleTestVoice, handleClearCache,
  } = useVoiceSettingsState(active);

  const notes = describeBrowserVoiceNotesFa(caps, effectiveEngine, accent);
  const autoCloud = engine === "browser" && nativeAvailable === false;

  return (
    <div dir="rtl" className={cn("space-y-2.5 text-right", className)}>
      <section className="space-y-1.5">
        <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <AudioLines size={13} className="shrink-0 text-primary" aria-hidden />
          <span>موتور تلفظ صوتی</span>
        </p>
        <div role="group" aria-label="موتور تلفظ صوتی" className="grid grid-cols-2 gap-1 rounded-lg bg-muted/60 p-1">
          {VOICE_ENGINE_OPTIONS.map((o) => {
            const disabled = o.value === "browser" && nativeAvailable === false;
            const isSelected = !disabled && effectiveEngine === o.value;
            return (
              <button
                key={o.value} type="button" aria-pressed={isSelected} disabled={disabled}
                onClick={() => setEngine(o.value)}
                className={cn(SEG_BTN, disabled ? "cursor-not-allowed bg-transparent text-muted-foreground/50" : isSelected ? SEG_ACTIVE : SEG_IDLE)}
              >
                {o.value === "cloud" && autoCloud ? "سرور (خودکار)" : o.label}
              </button>
            );
          })}
        </div>
        {notes.engineNote && <VoiceNote text={notes.engineNote} />}
      </section>
      <PhononOfflineSection active={active} />

      <section className="space-y-1.5 border-t pt-2.5">
        <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Globe2 size={13} className="shrink-0 text-primary" aria-hidden />
          <span>لهجهٔ تلفظ</span>
        </p>
        <div role="group" aria-label="لهجهٔ تلفظ" className="grid grid-cols-2 gap-1 rounded-lg bg-muted/60 p-1">
          {VOICE_ACCENT_OPTIONS.map((o) => (
            <button
              key={o.value} type="button" aria-pressed={accent === o.value} onClick={() => setAccent(o.value)}
              className={cn(SEG_BTN, accent === o.value ? SEG_ACTIVE : SEG_IDLE)}
            >
              {o.label}
            </button>
          ))}
        </div>
        {notes.accentNote && <VoiceNote text={notes.accentNote} tone="amber" />}
      </section>

      <VoiceSpeedSlider speed={speed} onChange={setSpeed} />

      <div className="space-y-2 border-t pt-2.5">
        <button
          type="button"
          onClick={toggleTestVoice}
          aria-pressed={testing}
          className={cn(
            "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
            testing
              ? "border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/15"
              : "border-primary/35 bg-primary/10 text-primary hover:bg-primary/15",
          )}
        >
          {testing ? <Square size={14} aria-hidden /> : <Volume2 size={15} aria-hidden />}
          <span>{testing ? "توقف تست صدا" : "تست صدا با تنظیمات فعلی"}</span>
        </button>

        <div className="flex items-center justify-between gap-2 px-0.5 text-[11px] tabular-nums text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <HardDrive size={12} className="shrink-0 text-primary/80" aria-hidden />
            {cacheCount > 0 ? `${faNum(cacheCount)} تلفظ ذخیره برای آفلاین` : "تلفظی در کش آفلاین ذخیره نیست"}
          </span>
          {cacheCount > 0 && (
            <button
              type="button"
              disabled={clearingCache}
              onClick={() => void handleClearCache()}
              className="inline-flex min-h-7 items-center gap-1 rounded-md px-1.5 text-[11px] font-bold text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
            >
              <Trash2 size={11} aria-hidden />
              <span>پاک‌سازی</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
