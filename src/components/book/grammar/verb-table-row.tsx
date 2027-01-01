"use client";

import { AlertTriangle, CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { SpeakButton } from "../speak-button";
import type { VerbMaskMode, VerbMasteryStatus } from "./grammar-state-model";
import type { IrregularVerbWithPattern } from "./verb-drill-logic";

export const VERB_GRID_COLS =
  "grid-cols-[2.25rem_1.5fr_1fr_4.5rem] md:grid-cols-[2.5rem_1.15fr_1fr_1fr_1fr_5rem]";

interface VerbTableRowProps {
  verb: IrregularVerbWithPattern;
  rowIndex: number;
  startY: number;
  maskMode: VerbMaskMode;
  isRevealed: boolean;
  isExactHit: boolean;
  status: VerbMasteryStatus;
  onToggleReveal: () => void;
  onCycleStatus: () => void;
  measureRef: (el: HTMLDivElement | null) => void;
}

export function VerbTableRow({
  verb,
  rowIndex,
  startY,
  maskMode,
  isRevealed,
  isExactHit,
  status,
  onToggleReveal,
  onCycleStatus,
  measureRef,
}: VerbTableRowProps) {
  const isInteractiveMask = maskMode !== "none";
  const hidePast = !isRevealed && (maskMode === "past" || maskMode === "both");
  const hideParticiple = !isRevealed && (maskMode === "participle" || maskMode === "both");

  const statusLabel =
    status === "mastered"
      ? `تغییر وضعیت ${verb.base} از مسلط به فعل سخت`
      : status === "weak"
        ? `حذف ${verb.base} از افعال سخت`
        : `نشانه‌گذاری ${verb.base} به عنوان مسلط`;

  return (
    <div
      data-index={rowIndex}
      ref={measureRef}
      onClick={isInteractiveMask ? onToggleReveal : undefined}
      role={isInteractiveMask ? "button" : undefined}
      tabIndex={isInteractiveMask ? 0 : undefined}
      aria-expanded={isInteractiveMask ? isRevealed : undefined}
      onKeyDown={(e) => {
        if (isInteractiveMask && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onToggleReveal();
        }
      }}
      className={cn(
        `absolute top-0 start-0 grid w-full items-center border-b transition-colors hover:bg-muted/40 ${VERB_GRID_COLS}`,
        isInteractiveMask && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60",
        isExactHit && "bg-primary/10 ring-1 ring-inset ring-primary/40",
      )}
      style={{ transform: `translateY(${startY}px)` }}
    >
      <div className="p-2 text-center text-xs text-muted-foreground tabular-nums">
        {faNum(rowIndex + 1)}
      </div>

      <div className="min-w-0 space-y-1 p-2" dir="ltr">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-en text-[13px] font-black text-foreground">{verb.base}</span>
          <span className="font-en text-[11px] font-bold text-muted-foreground">· {verb.pattern}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-left text-[11.5px] md:hidden" dir="rtl">
          <span className={cn("inline-flex items-center gap-1 font-semibold text-foreground/85 transition-all", hidePast && "blur-[4px] select-none opacity-60")}>
            <span className="text-[11px] text-muted-foreground">گذشته:</span>
            <span dir="ltr" className="font-en">{verb.past}</span>
          </span>
          <span aria-hidden="true" className="text-muted-foreground">·</span>
          <span className={cn("inline-flex items-center gap-1 font-bold text-primary transition-all", hideParticiple && "blur-[4px] select-none opacity-60")}>
            <span className="text-[11px] text-muted-foreground">مفعول:</span>
            <span dir="ltr" className="font-en">{verb.participle}</span>
          </span>
        </div>
      </div>

      <div
        dir="ltr"
        className={cn(
          "font-en hidden p-2 text-left text-[13px] font-semibold transition-all md:block",
          hidePast && "blur-[4.5px] select-none opacity-60",
        )}
      >
        {verb.past}
      </div>

      <div
        dir="ltr"
        className={cn(
          "font-en hidden p-2 text-left text-[13px] font-semibold text-primary transition-all md:block",
          hideParticiple && "blur-[4.5px] select-none opacity-60",
        )}
      >
        {verb.participle}
      </div>

      <div className="min-w-0 p-2 text-right text-[13px]">{verb.meaning}</div>

      <div className="flex items-center justify-center gap-1 p-1.5" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onCycleStatus}
          title={statusLabel}
          aria-label={statusLabel}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
            status === "mastered" && "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
            status === "weak" && "bg-amber-500/15 text-amber-600 dark:text-amber-400",
            status === "neutral" && "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {status === "mastered" ? (
            <CheckCircle2 size={14} aria-hidden />
          ) : status === "weak" ? (
            <AlertTriangle size={14} aria-hidden />
          ) : (
            <Circle size={14} aria-hidden />
          )}
        </button>
        <SpeakButton text={`${verb.base}, ${verb.past}, ${verb.participle}`} />
      </div>
    </div>
  );
}
