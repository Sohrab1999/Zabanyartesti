"use client";

import { ArrowLeft, Check, Flag, Keyboard, Loader2, Mic, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { scoreLabel } from "@/lib/similarity";
import { ClickableEnText } from "@/components/book/word-lookup";
import { faNum } from "@/components/book/games/shared";
import { PronunciationFeedbackPanel } from "./pronunciation-feedback-panel";
import type { MicPhase } from "./use-speech-recognizer";
import type { ShadowingUnit } from "./shadowing-engine";

export interface ShadowingUnitCardProps {
  unit: ShadowingUnit;
  index: number;
  active: boolean;
  isLast: boolean;
  showFa: boolean;
  speaking: boolean;
  recState: MicPhase;
  elapsed: number;
  maxSeconds: number;
  audioBlobUrl: string | null;
  isFallback: boolean;
  fallbackMessage: string | null;
  asrError: string | null;
  score: number | undefined;
  heard: string | null;
  practiced: boolean;
  typingMode: boolean;
  typedInput: string;
  onRef: (el: HTMLDivElement | null) => void;
  onListen: () => void;
  onRecord: () => void;
  onToggleTyping: () => void;
  onTypedInputChange: (v: string) => void;
  onSubmitTyped: () => void;
  onRetry: () => void;
  onNext: () => void;
}

export function ShadowingUnitCard({
  unit, index, active, isLast, showFa, speaking, recState, elapsed, maxSeconds,
  audioBlobUrl, isFallback, fallbackMessage, asrError, score, heard, practiced,
  typingMode, typedInput, onRef, onListen, onRecord, onToggleTyping,
  onTypedInputChange, onSubmitTyped, onRetry, onNext,
}: ShadowingUnitCardProps) {
  const curMeta = score !== undefined ? scoreLabel(score) : null;

  return (
    <div
      ref={onRef}
      className={cn(
        "rounded-2xl border bg-card/60 p-4 transition-all",
        active ? "border-primary/40 ring-2 ring-primary" : "opacity-75",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span
          className={cn(
            "flex h-7 min-w-7 items-center justify-center rounded-full px-1 font-black tabular-nums",
            active ? "bg-primary text-primary-foreground" : practiced ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground",
          )}
        >
          {faNum(index + 1)}
        </span>
        {active && <span className="font-bold text-primary">واحد فعال — اینجا تمرین کن</span>}
        {!active && practiced && (
          <span className="font-bold text-emerald-700 dark:text-emerald-400">
            تمرین‌شده{score !== undefined ? ` · ${faNum(score)}٪` : ""}
          </span>
        )}
      </div>

      <ClickableEnText text={unit.en} className="font-en mt-2 block text-[13.5px] leading-7" />
      {showFa && <p className="mt-1.5 border-t pt-1.5 text-xs leading-6 text-muted-foreground">{unit.fa}</p>}

      {active && (
        <div className="mt-3 space-y-2.5 border-t pt-3">
          {speaking && (
            <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Volume2 size={12} className="animate-pulse" aria-hidden /> در حال پخش… خوب گوش کن
            </p>
          )}

          <div className="grid gap-2 sm:grid-cols-3">
            <Button variant="outline" className="min-h-11 justify-start gap-2 text-xs" onClick={onListen}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-black text-primary">۱</span>
              <Volume2 size={15} aria-hidden /> گوش بده
            </Button>
            <Button
              variant={recState === "idle" ? "outline" : "secondary"}
              className={cn("min-h-11 justify-start gap-2 text-xs tabular-nums", recState === "recording" && "animate-pulse")}
              onClick={onRecord}
              disabled={recState === "processing"}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-black text-primary">۲</span>
              {recState === "idle" && <><Mic size={15} aria-hidden /> تکرار کن</>}
              {recState === "recording" && <><Square size={14} aria-hidden /> توقف ({faNum(Math.min(elapsed, maxSeconds))}/{faNum(maxSeconds)}ث)</>}
              {recState === "processing" && <><Loader2 size={15} className="animate-spin" aria-hidden /> بررسی…</>}
            </Button>
            <Button className="min-h-11 justify-start gap-2 text-xs" onClick={onNext}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-foreground/20 text-[11px] font-black">۳</span>
              {isLast ? <><Flag size={15} aria-hidden /> پایان متن</> : <><ArrowLeft size={15} aria-hidden /> واحد بعد</>}
            </Button>
          </div>

          <button
            type="button"
            onClick={onToggleTyping}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
          >
            <Keyboard size={13} aria-hidden />
            {typingMode ? "بستن کادر تایپ" : "به‌جای گفتن، تایپ کن (محیط ساکت)"}
          </button>

          {typingMode && (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); onSubmitTyped(); }}>
              <Input
                dir="ltr" value={typedInput} onChange={(e) => onTypedInputChange(e.target.value)}
                placeholder="جملهٔ بالا را انگلیسی تایپ کن…" aria-label="تایپ جمله سایه‌خوانی"
                className="font-en min-h-11 flex-1 bg-card text-left"
              />
              <Button type="submit" className="min-h-11 gap-1.5 text-xs" disabled={!typedInput.trim()}>
                <Check size={15} aria-hidden /> بررسی
              </Button>
            </form>
          )}

          {asrError && (
            <div className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
              <p className="text-xs font-bold leading-5 text-amber-700 dark:text-amber-400">{asrError}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" className="min-h-10 gap-1.5 text-xs" onClick={onRecord}>
                  <Mic size={14} aria-hidden /> تلاش دوباره
                </Button>
                {!typingMode && (
                  <Button size="sm" variant="outline" className="min-h-10 gap-1.5 text-xs" onClick={onToggleTyping}>
                    <Keyboard size={14} aria-hidden /> تایپ می‌کنم
                  </Button>
                )}
              </div>
            </div>
          )}

          {score !== undefined && curMeta && (
            <PronunciationFeedbackPanel
              compact
              score={score}
              tone={curMeta.tone}
              label={curMeta.label}
              said={heard ?? ""}
              targetText={unit.en}
              audioBlobUrl={audioBlobUrl}
              isFallback={isFallback}
              fallbackMessage={fallbackMessage}
              onRetry={onRetry}
              retryLabel="دوباره بگو"
              onNext={onNext}
              nextLabel={isLast ? "پایان متن" : "واحد بعدی"}
            />
          )}
        </div>
      )}
    </div>
  );
}
