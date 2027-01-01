"use client";

import { ArrowLeft, ChevronDown, ChevronUp, Eye, Mic, Play, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { Conversation } from "@/data/types";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import type { TextsFontScale, TranslationMode } from "./texts-prefs";

type DialogueLine = Conversation["lines"][number];

interface ConversationLineItemProps {
  index: number;
  line: DialogueLine;
  speakerAlignEven: boolean;
  translationMode: TranslationMode;
  highlightTargets: boolean;
  fontScale: TextsFontScale;
  isSpeakingLine: boolean;
  isWaitingHere: boolean;
  isMyRoleTurn: boolean;
  isRoleTextVisible: boolean;
  isFaRevealed: boolean;
  onToggleRoleReveal: () => void;
  onToggleFaReveal: () => void;
  onPlayFromHere: () => void;
  onAdvanceTurn: () => void;
  onAssistSpeak: () => void;
  lineRef: (el: HTMLDivElement | null) => void;
}

export function ConversationLineItem({
  index,
  line,
  speakerAlignEven,
  translationMode,
  highlightTargets,
  fontScale,
  isSpeakingLine,
  isWaitingHere,
  isMyRoleTurn,
  isRoleTextVisible,
  isFaRevealed,
  onToggleRoleReveal,
  onToggleFaReveal,
  onPlayFromHere,
  onAdvanceTurn,
  onAssistSpeak,
  lineRef,
}: ConversationLineItemProps) {
  const showFa = translationMode !== "hidden";

  return (
    <div ref={lineRef} className={cn("flex gap-2.5", speakerAlignEven ? "" : "flex-row-reverse")}>
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-black transition-transform",
          speakerAlignEven ? "bg-primary/15 text-primary" : "bg-accent/50 text-accent-foreground",
          (isSpeakingLine || isWaitingHere) && "scale-110 ring-2 ring-primary",
        )}
      >
        {line.speaker.replace("Ms. ", "").replace("Mr. ", "").slice(0, 2)}
      </span>

      <div
        className={cn(
          "max-w-[85%] rounded-2xl border p-3.5 transition-all lg:max-w-[75%]",
          speakerAlignEven ? "rounded-tr-sm bg-card" : "rounded-tl-sm bg-muted/40",
          isSpeakingLine && "border-primary bg-primary/5 ring-2 ring-primary/45 shadow-md",
          isWaitingHere && "border-amber-500 bg-amber-500/5 ring-2 ring-amber-500/45 shadow-md",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <p className="text-[11.5px] font-black text-primary lg:text-xs" dir="ltr">
              {line.speaker}
            </p>
            <SpeakButton text={line.en} showSlow />
            <button
              type="button"
              onClick={onPlayFromHere}
              title={`پخش پیوسته از خط ${faNum(index + 1)}`}
              aria-label={`پخش پیوسته از خط ${faNum(index + 1)}`}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-transparent px-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-border hover:bg-muted/70 hover:text-primary"
            >
              <Play size={11} /> از اینجا
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {isSpeakingLine && (
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-primary">
                <Volume2 size={12} /> در حال پخش
              </span>
            )}
            {isMyRoleTurn && (
              <button
                type="button"
                onClick={onToggleRoleReveal}
                className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold text-amber-700 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
              >
                <Mic size={11} /> {isRoleTextVisible ? "مخفی کردن نقش من" : "نمایش متن نقش من"}
              </button>
            )}
          </div>
        </div>

        {isWaitingHere && (
          <div
            role="status"
            className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2"
          >
            <span className="flex items-center gap-1.5 text-xs font-black text-amber-800 dark:text-amber-200">
              <Mic size={13} /> نوبت شماست — جمله را بلند بخوانید
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button" size="sm" variant="outline" onClick={onAssistSpeak}
                className="h-8 gap-1 rounded-lg px-2.5 text-[11px] font-bold"
              >
                <Volume2 size={12} /> پخش کمکی همین خط
              </Button>
              <Button
                type="button" size="sm" onClick={onAdvanceTurn}
                className="h-8 gap-1 rounded-lg bg-amber-600 px-3 text-[11px] font-black text-white hover:bg-amber-700"
              >
                گفتم، خط بعدی <ArrowLeft size={12} />
              </Button>
            </div>
          </div>
        )}

        <div className={cn("mt-1.5 transition-all", !isRoleTextVisible && "blur-[5px] select-none opacity-60")}>
          <ClickableEnText
            text={line.en}
            highlightTargets={highlightTargets}
            className={cn(
              "font-en block max-w-[65ch] font-semibold",
              fontScale === "large" ? "text-[15.5px] leading-7 lg:text-[16.5px] lg:leading-8" : "text-[14px] leading-6 lg:text-[15px] lg:leading-7",
            )}
          />
        </div>

        {showFa && (translationMode === "drawer" ? (
          <div className="mt-1.5 max-w-[65ch] border-t border-border/50 pt-1.5">
            <button
              type="button" onClick={onToggleFaReveal} aria-expanded={isFaRevealed}
              className="inline-flex min-h-7 items-center gap-1 rounded-md px-1 text-[11px] font-bold text-primary hover:bg-primary/5"
            >
              {isFaRevealed ? <ChevronUp size={12} aria-hidden /> : <ChevronDown size={12} aria-hidden />}
              {isFaRevealed ? "بستن ترجمه" : "نمایش ترجمه"}
            </button>
            <div className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-out", isFaRevealed ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <p className={cn("overflow-hidden text-muted-foreground", isFaRevealed && "pt-1", fontScale === "large" ? "text-[14px] leading-7" : "text-[12.5px] leading-6 lg:text-[13.5px] lg:leading-7")}>{line.fa}</p>
            </div>
          </div>
        ) : (
          <div
            onClick={translationMode === "blur" ? onToggleFaReveal : undefined}
            role={translationMode === "blur" ? "button" : undefined}
            tabIndex={translationMode === "blur" ? 0 : undefined}
            aria-expanded={translationMode === "blur" ? isFaRevealed : undefined}
            onKeyDown={(e) => { if (translationMode === "blur" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onToggleFaReveal(); } }}
            className={cn("mt-1 max-w-[65ch]", translationMode === "blur" && "cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50")}
          >
            <p className={cn("text-muted-foreground transition-all", fontScale === "large" ? "text-[14px] leading-7" : "text-[12.5px] leading-6 lg:text-[13.5px] lg:leading-7", !isFaRevealed && "blur-[4px] select-none opacity-65")}>{line.fa}</p>
            {translationMode === "blur" && !isFaRevealed && (
              <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                <Eye size={11} /> نمایش ترجمه
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
