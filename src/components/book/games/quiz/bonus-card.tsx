"use client";

import { CheckCircle2, Loader2, Sparkles, Wand2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AI_FALLBACK_LABEL } from "../../ai/ai-pipeline";
import { LETTERS } from "./constants";
import type { SimilarBonus } from "./types";

export interface BonusCardProps {
  bonus: SimilarBonus;
  index: number;
  bonusSelected: number | null;
  bonusLoading: boolean;
  bonusRegen: number;
  setBonus: (b: SimilarBonus | null) => void;
  setBonusSelected: (i: number) => void;
  generateSimilar: (fromBonus: boolean) => void;
}

export function BonusCard({
  bonus, index, bonusSelected, bonusLoading, bonusRegen, setBonus, setBonusSelected, generateSimilar,
}: BonusCardProps) {
  return (
    <Card key={bonusRegen} className="border-amber-500/40 rise-in">
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-bold">
            <span className="inline-flex items-center gap-1 font-black text-amber-700 dark:text-amber-300">
              <Wand2 size={13} aria-hidden />
              سؤال مشابه
            </span>
            <span aria-hidden className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">تمرین بی‌پایان</span>
            {bonus.fallback && (
              <>
                <span aria-hidden className="text-muted-foreground">·</span>
                <span className="text-muted-foreground">{AI_FALLBACK_LABEL}</span>
              </>
            )}
          </div>
          <span className="text-[11px] font-bold tabular-nums text-muted-foreground">
            ساخته‌شده از سؤال {(index + 1).toLocaleString("fa-IR")}
          </span>
        </div>

        <p dir="ltr" className="font-en rounded-xl bg-amber-500/5 p-4 text-[15px] font-semibold leading-8">
          {bonus.text}
        </p>

        <div className="space-y-2">
          {bonus.options.map((opt, i) => {
            const bonusAnswered = bonusSelected !== null;
            const isCorrect = i === bonus.answer;
            const isChosen = i === bonusSelected;
            return (
              <button
                key={i}
                type="button"
                aria-pressed={isChosen}
                disabled={bonusAnswered || bonusLoading}
                onClick={() => setBonusSelected(i)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-xl border p-3 transition-all",
                  !bonusAnswered && "hover:border-primary/50 hover:bg-primary/5",
                  bonusAnswered && isCorrect && "border-primary bg-primary/10 shadow-sm",
                  bonusAnswered && isChosen && !isCorrect && "border-destructive bg-destructive/10",
                  bonusAnswered && !isChosen && !isCorrect && "opacity-55",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-en text-[11px] font-black transition-colors",
                    bonusAnswered && isCorrect
                      ? "bg-primary text-primary-foreground"
                      : bonusAnswered && isChosen && !isCorrect
                        ? "bg-destructive text-destructive-foreground"
                        : "bg-primary/10 text-primary",
                  )}
                >
                  {LETTERS[i]}
                </span>
                <span
                  dir="ltr"
                  className={cn(
                    "font-en flex-1 text-left text-[14px] leading-6",
                    bonusAnswered && isCorrect && "font-bold text-primary",
                    bonusAnswered && isChosen && !isCorrect && "text-destructive",
                  )}
                >
                  {opt}
                </span>
                {bonusAnswered && isCorrect && <CheckCircle2 size={17} className="shrink-0 text-primary" aria-hidden />}
                {bonusAnswered && isChosen && !isCorrect && <XCircle size={17} className="shrink-0 text-destructive" aria-hidden />}
              </button>
            );
          })}
        </div>

        {bonusSelected !== null && bonus.note && (
          <div className="rounded-xl border border-accent/50 bg-accent/25 p-3 text-[12.5px] leading-7">
            <p className="mb-1 flex items-center gap-1.5 text-[11.5px] font-black text-accent-foreground">
              <Sparkles size={12} className="text-amber-500" aria-hidden />
              نکتهٔ این تست
            </p>
            {bonus.note}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => generateSimilar(true)} disabled={bonusLoading} className="min-h-10 gap-1.5 text-[12px]">
            {bonusLoading ? <Loader2 size={13} className="animate-spin" /> : <Wand2 size={13} className="text-amber-500" />}
            سؤال مشابه بعدی
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setBonus(null)} disabled={bonusLoading} className="min-h-10 text-[12px]">
            بستن
          </Button>
          {bonusSelected !== null && (
            <span className="mr-auto flex items-center gap-1 text-[11.5px] font-black">
              {bonusSelected === bonus.answer ? (
                <>
                  <CheckCircle2 size={13} className="text-primary" aria-hidden />
                  <span className="text-primary">درست بود!</span>
                </>
              ) : (
                <>
                  <XCircle size={13} className="text-destructive" aria-hidden />
                  <span className="text-destructive">اشتباه بود — نکته را بخوان</span>
                </>
              )}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
