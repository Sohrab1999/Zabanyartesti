"use client";

import { memo, useMemo } from "react";
import { Check } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import { MAX_ROWS } from "./constants";
import { VERDICT_FA, VERDICT_FACE, judgeVerdicts } from "./helpers";
import { useWordleReducedMotion } from "./reduced-motion";
import type { Verdict, WordLevel } from "./types";

interface WordleBoardProps {
  activeLen: WordLevel; activeCommitted: string[]; activeAnswer: string;
  input: string; shakeKey: number; revealRow: number; flipCols: number; compact: boolean;
}

interface WordleTileRowProps {
  r: number; activeLen: WordLevel; text: string; verdicts: Verdict[] | null;
  isJudged: boolean; isActiveRow: boolean; shakeKey: number;
  flippedCols: number; tileClass: string; reducedMotion: boolean;
}

const TILE_SIZE_BY_LEN: Record<WordLevel, { normal: string; compact: string }> = {
  4: { normal: "h-[clamp(44px,6.4dvh,56px)] w-[clamp(44px,6.4dvh,56px)] text-xl sm:text-2xl", compact: "h-[clamp(38px,5.4dvh,48px)] w-[clamp(38px,5.4dvh,48px)] text-lg sm:text-xl" },
  5: { normal: "h-[clamp(42px,6.2dvh,54px)] w-[clamp(42px,6.2dvh,54px)] text-xl sm:text-2xl", compact: "h-[clamp(38px,5.3dvh,48px)] w-[clamp(38px,5.3dvh,48px)] text-lg sm:text-xl" },
  6: { normal: "h-[clamp(40px,5.9dvh,52px)] w-[clamp(40px,5.9dvh,52px)] text-lg sm:text-xl", compact: "h-[clamp(36px,5.1dvh,46px)] w-[clamp(36px,5.1dvh,46px)] text-base sm:text-lg" },
};

function VerdictCue({ verdict }: { verdict: Verdict | null }) {
  if (verdict === "correct") {
    return (
      <span aria-hidden className="pointer-events-none absolute right-1 top-1 flex h-3 w-3 items-center justify-center rounded-full bg-white/25 text-white">
        <Check size={8} strokeWidth={3.25} />
      </span>
    );
  }
  if (verdict === "present") {
    return <span aria-hidden className="pointer-events-none absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-[1.75px] border-amber-950/80" />;
  }
  return null;
}

export const WordleTileRow = memo(function WordleTileRow({
  r, activeLen, text, verdicts, isJudged, isActiveRow, shakeKey, flippedCols, tileClass, reducedMotion,
}: WordleTileRowProps) {
  return (
    <div
      role="row"
      aria-rowindex={r + 1}
      className={cn("flex justify-center gap-1 sm:gap-1.5", !reducedMotion && isActiveRow && shakeKey > 0 && "match-shake")}
    >
      {Array.from({ length: activeLen }, (_, c) => {
        const letter = text[c] ?? "";
        const v = verdicts ? verdicts[c] ?? null : null;
        const flipped = isJudged && (reducedMotion || c < flippedCols);
        const label = isJudged && v
          ? `ردیف ${faNum(r + 1)} حرف ${faNum(c + 1)}: ${letter.toUpperCase()} — ${VERDICT_FA[v]}`
          : `ردیف ${faNum(r + 1)} حرف ${faNum(c + 1)}${letter ? `: ${letter.toUpperCase()}` : " — خالی"}`;

        if (reducedMotion) {
          return (
            <div
              key={c}
              role="gridcell"
              aria-colindex={c + 1}
              aria-label={label}
              data-reduced-motion="true"
              className={cn(
                "relative flex shrink-0 items-center justify-center rounded-lg border-2",
                tileClass,
                isJudged && v ? VERDICT_FACE[v] : letter ? "border-foreground/40 bg-card" : "border-muted-foreground/25 bg-card",
              )}
            >
              {isJudged && <VerdictCue verdict={v} />}
              {letter && <span className="font-en font-black uppercase leading-none">{letter.toUpperCase()}</span>}
            </div>
          );
        }

        return (
          <div key={c} role="gridcell" aria-colindex={c + 1} aria-label={label} className={cn("flip-scene shrink-0", tileClass)}>
            <div className={cn("flip-inner", flipped && "flipped")}>
              <div className={cn("flip-face flex h-full w-full items-center justify-center rounded-lg border-2", letter ? "border-foreground/40 bg-card" : "border-muted-foreground/25 bg-card")}>
                {letter && <span className="font-en font-black uppercase leading-none">{letter.toUpperCase()}</span>}
              </div>
              <div className={cn("flip-face flip-back relative flex h-full w-full items-center justify-center rounded-lg border-2", v ? VERDICT_FACE[v] : "border-muted bg-card")}>
                <VerdictCue verdict={v} />
                {letter && <span className="font-en font-black uppercase leading-none">{letter.toUpperCase()}</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

export const WordleBoard = memo(function WordleBoard({
  activeLen, activeCommitted, activeAnswer, input, shakeKey, revealRow, flipCols, compact,
}: WordleBoardProps) {
  const reducedMotion = useWordleReducedMotion();
  const rowVerdicts = useMemo(
    () => activeCommitted.map((guess) => judgeVerdicts(guess, activeAnswer, activeLen)),
    [activeCommitted, activeAnswer, activeLen],
  );
  const tileClass = compact ? TILE_SIZE_BY_LEN[activeLen].compact : TILE_SIZE_BY_LEN[activeLen].normal;

  return (
    <div
      dir="ltr"
      role="grid"
      aria-label="جدول حدس‌ها"
      aria-rowcount={MAX_ROWS}
      aria-colcount={activeLen}
      className="mx-auto flex w-fit flex-col gap-1 sm:gap-1.5"
    >
      {Array.from({ length: MAX_ROWS }, (_, r) => {
        const isJudged = r < activeCommitted.length;
        const isActiveRow = r === activeCommitted.length;
        const text = isJudged ? (activeCommitted[r] ?? "") : isActiveRow ? input : "";
        const verdicts = isJudged ? (rowVerdicts[r] ?? null) : null;
        const flippedCols = !isJudged ? 0 : r === revealRow ? flipCols : activeLen;
        return (
          <WordleTileRow
            key={isActiveRow && !reducedMotion ? `active-${r}-${shakeKey}` : r}
            r={r}
            activeLen={activeLen}
            text={text}
            verdicts={verdicts}
            isJudged={isJudged}
            isActiveRow={isActiveRow}
            shakeKey={isActiveRow ? shakeKey : 0}
            flippedCols={flippedCols}
            tileClass={tileClass}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </div>
  );
});
