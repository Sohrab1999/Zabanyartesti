"use client";

/**
 * spell-match-stage — زیرکامپوننت اتمیک مراحل حروف جابه‌جا/املا (type 1)
 * و جفت‌سازی کارت‌ها (type 2) در نقشه ماجراجویی، مجهز به تصویر سرنخ واژه.
 */

import { VocabIllustration } from "@/components/book/atlas/vocab-illustration";
import { cn } from "@/lib/utils";
import { faNum } from "../../shared";
import type { ChallengeState, MatchCard } from "../types";

export interface SpellMatchStageProps {
  challenge: ChallengeState;
  placeTile: (tileId: number) => void;
  pullTile: (slotIdx: number) => void;
  tapCard: (card: MatchCard) => void;
}

export function SpellMatchStage({
  challenge,
  placeTile,
  pullTile,
  tapCard,
}: SpellMatchStageProps) {
  if (challenge.type === 1) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-muted/40 p-5 text-center sm:flex-row sm:text-right">
          <div>
            <p className="text-[11px] text-muted-foreground">این واژه را با حروف پایین بساز:</p>
            <p className="mt-1.5 text-lg font-black leading-7">{challenge.meaning}</p>
          </div>
          <VocabIllustration
            word={challenge.word}
            meaningFa={challenge.meaning}
            size="md"
            enableZoom={false}
          />
        </div>

        <div dir="ltr" className="flex flex-wrap justify-center gap-1.5">
          {challenge.slots.map((tid, si) => {
            const letter =
              tid !== null
                ? challenge.tiles.find((t) => t.id === tid)?.letter ?? null
                : null;
            return (
              <button
                key={`slot-${si}`}
                type="button"
                disabled={tid === null || challenge.shake}
                onClick={() => pullTile(si)}
                aria-label={`خانهٔ ${faNum(si + 1)}${letter ? ` — حرف ${letter}` : " — خالی"}`}
                className={cn(
                  "flex h-11 w-10 items-center justify-center rounded-lg border-2 border-dashed font-en text-lg font-black transition-all",
                  letter
                    ? "border-primary/60 bg-primary/10 text-primary"
                    : "border-muted-foreground/25 text-muted-foreground/30",
                  challenge.shake && "match-shake border-destructive/60 bg-destructive/10",
                )}
              >
                {letter ?? "·"}
              </button>
            );
          })}
        </div>

        <div dir="ltr" className="flex flex-wrap justify-center gap-1.5">
          {challenge.tiles.map((t) => {
            const placed = challenge.slots.includes(t.id);
            return (
              <button
                key={`tile-${t.id}`}
                type="button"
                disabled={placed || challenge.shake}
                onClick={() => placeTile(t.id)}
                aria-label={`حرف ${t.letter}`}
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-en text-lg font-black transition-all",
                  placed
                    ? "border-transparent bg-muted/50 text-muted-foreground/25"
                    : "border-primary/40 bg-card text-foreground shadow-sm hover:border-primary hover:bg-primary/10 active:scale-95",
                )}
              >
                {t.letter}
              </button>
            );
          })}
        </div>

        <p className="text-center text-[10px] text-muted-foreground">
          حرف‌ها را به ترتیب بزن؛ برای پس گرفتن یک حرف، روی خانه‌اش بزن
        </p>
      </div>
    );
  }

  if (challenge.type === 2) {
    return (
      <div className="space-y-4">
        <p className="text-center text-[11px] text-muted-foreground">
          دو کارت را بزن — واژه و معنی‌اش باید جور شوند
        </p>
        <div className="grid grid-cols-2 gap-2">
          {challenge.cards.map((card) => {
            const isMatched = challenge.matchedIds.includes(card.id);
            const isSelected = challenge.sel === card.id;
            const isWrong = challenge.wrongIds.includes(card.id);
            const isHinted = !isMatched && (challenge.hintPairIds ?? []).includes(card.id);
            return (
              <button
                key={`card-${card.id}`}
                type="button"
                disabled={isMatched || challenge.wrongIds.length > 0}
                onClick={() => tapCard(card)}
                aria-pressed={isSelected}
                aria-label={
                  card.side === "en"
                    ? `کارت واژه ${card.word}${isHinted ? " — پیشنهاد قطب‌نما" : ""}`
                    : `کارت معنی ${card.meaning}${isHinted ? " — پیشنهاد قطب‌نما" : ""}`
                }
                className={cn(
                  "flex min-h-20 items-center justify-center gap-2 rounded-xl border-2 p-3 text-center transition-all",
                  isMatched && "match-pop border-emerald-500/60 bg-emerald-500/10 opacity-70",
                  !isMatched && isSelected && "border-primary bg-primary/10 ring-2 ring-primary/25",
                  !isMatched && !isSelected && isHinted && "border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/30",
                  isWrong && "match-shake border-destructive bg-destructive/10",
                  !isMatched && !isSelected && !isWrong && !isHinted && "border-border bg-card hover:border-primary/40",
                )}
              >
                {card.side === "en" ? (
                  <div className="flex items-center gap-2">
                    <VocabIllustration word={card.word} size="xs" enableZoom={false} />
                    <span dir="ltr" className="font-en text-sm font-black">
                      {card.word}
                    </span>
                  </div>
                ) : (
                  <span className="text-[13px] font-bold leading-6">{card.meaning}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
