"use client";

import { CheckCircle2, Target, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum, fmtTime } from "../shared";
import type { MatchGameController } from "./use-match-game";

export function MatchPlayView({ g }: { g: MatchGameController }) {
  const pct = Math.round((g.matched.size / Math.max(g.deck.length, 1)) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-4 rise-in">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="gap-1 text-[11px]">
          <Timer size={11} />
          {fmtTime(g.secs)}
        </Badge>
        <Badge variant="secondary" className="gap-1 text-[11px]">
          <CheckCircle2 size={11} className="text-primary" />
          {faNum(g.matched.size)} / {faNum(g.deck.length)}
        </Badge>
        <Badge variant="secondary" className="gap-1 text-[11px]">
          <Target size={11} className="text-amber-500" />
          {faNum(g.attempts)} تلاش
        </Badge>
        <div className="mr-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => g.setPhase("setup")}
            className="text-[11px] text-muted-foreground"
          >
            انصراف
          </Button>
        </div>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-gradient-to-l from-primary to-emerald-400 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {g.liveMsg}
      </p>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className="space-y-2 sm:space-y-3">
          <p className="text-center text-[11px] font-bold text-muted-foreground">معنی فارسی</p>
          {g.faCol.map((w) => {
            const isMatched = g.matched.has(w.word);
            const isSelected = g.selected?.side === "fa" && g.selected.word === w.word;
            const isWrong = g.wrongPair?.fa === w.word;
            return (
              <button
                key={`fa-${w.word}`}
                type="button"
                onClick={() => g.clickTile("fa", w.word)}
                aria-label={`معنی فارسی: ${w.meaning}`}
                aria-pressed={isSelected}
                aria-disabled={isMatched}
                className={cn(
                  "min-h-14 w-full rounded-xl border p-2.5 text-[13px] font-bold leading-6 transition-all",
                  isMatched
                    ? "match-pop border-primary/50 bg-primary/10 text-primary opacity-55"
                    : isWrong
                      ? "match-shake border-destructive/60 bg-destructive/10 text-destructive"
                      : isSelected
                        ? "border-amber-500/70 bg-amber-500/12 shadow-md shadow-amber-500/15"
                        : "border-border bg-card hover:border-primary/40 hover:shadow-md hover:shadow-primary/5",
                )}
              >
                {w.meaning}
              </button>
            );
          })}
        </div>

        <div className="space-y-2 sm:space-y-3">
          <p className="text-center text-[11px] font-bold text-muted-foreground">واژه انگلیسی</p>
          {g.enCol.map((w) => {
            const isMatched = g.matched.has(w.word);
            const isSelected = g.selected?.side === "en" && g.selected.word === w.word;
            const isWrong = g.wrongPair?.en === w.word;
            return (
              <button
                key={`en-${w.word}`}
                type="button"
                onClick={() => g.clickTile("en", w.word)}
                aria-label={`واژه انگلیسی: ${w.word}`}
                aria-pressed={isSelected}
                aria-disabled={isMatched}
                className={cn(
                  "min-h-14 w-full rounded-xl border p-2.5 text-center transition-all",
                  isMatched
                    ? "match-pop border-primary/50 bg-primary/10 opacity-55"
                    : isWrong
                      ? "match-shake border-destructive/60 bg-destructive/10"
                      : isSelected
                        ? "border-amber-500/70 bg-amber-500/12 shadow-md shadow-amber-500/15"
                        : "border-border bg-card hover:border-primary/40 hover:shadow-md hover:shadow-primary/5",
                )}
              >
                <span dir="ltr" className="font-en text-[14px] font-black">
                  {w.word}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
