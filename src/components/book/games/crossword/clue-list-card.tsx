"use client";

import { memo } from "react";
import { ArrowDown, ArrowRight, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import { SpeakButton } from "../../speak-button";
import type { Direction, Placement } from "./generator";

interface ClueListCardProps {
  dirKey: Direction;
  label: string;
  list: Placement[];
  currentWordId: number | null;
  solved: Set<number>;
  selectClue: (p: Placement) => void;
}

export const ClueListCard = memo(function ClueListCard({
  dirKey,
  label,
  list,
  currentWordId,
  solved,
  selectClue,
}: ClueListCardProps) {
  if (list.length === 0) return null;
  return (
    <Card>
      <CardContent className="space-y-2 p-3.5">
        <div className="flex items-center gap-1.5 text-xs font-black text-primary">
          {dirKey === "across" ? <ArrowRight size={14} /> : <ArrowDown size={14} />}
          {label}
        </div>
        <div className="space-y-1.5">
          {list.map((p) => {
            const isActive = currentWordId === p.id;
            const isDone = solved.has(p.id);
            return (
              <div
                key={p.id}
                className={cn(
                  "flex items-center gap-1 rounded-xl border transition-all",
                  isDone
                    ? "border-emerald-500/30 bg-emerald-500/10 text-muted-foreground"
                    : isActive
                      ? "border-primary bg-primary/10 font-bold shadow-xs"
                      : "border-transparent bg-muted/40 hover:bg-muted",
                )}
              >
                <button
                  type="button"
                  onClick={() => selectClue(p)}
                  aria-current={isActive ? "true" : undefined}
                  title={p.meaning}
                  className={cn(
                    "flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-right text-xs",
                    isDone && "line-through",
                  )}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-background font-en text-xs font-black text-primary">
                    {p.num}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{p.meaning}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">({faNum(p.word.length)})</span>
                  {isDone && <CheckCircle2 size={14} className="shrink-0 text-emerald-500" aria-hidden />}
                </button>
                {isDone && (
                  <SpeakButton
                    text={p.raw}
                    size="md"
                    label={`تلفظ ${p.raw}`}
                    className="pl-1"
                  />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
});
